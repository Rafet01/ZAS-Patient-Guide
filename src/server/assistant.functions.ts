import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

const InputSchema = z.object({
  text: z.string().min(1).max(1000),
  lang: z.enum(["en", "nl", "sw", "de"]),
  route: z.string().default("/"),
  accessToken: z.string().optional().default(""),
});

const LANG_NAME = {
  en: "English",
  nl: "Dutch",
  sw: "Swahili",
  de: "German",
} as const;

const FALLBACK_REPLY = {
  en: "I am here to help you step by step. Please try again in a moment.",
  nl: "Ik help u stap voor stap. Probeer het zo nog eens.",
  sw: "Niko hapa kukusaidia hatua kwa hatua. Tafadhali jaribu tena baadaye.",
  de: "Ich helfe Ihnen Schritt für Schritt. Bitte versuchen Sie es gleich erneut.",
} as const;

function nextRouteFromState(text: string, draft: Record<string, unknown>, checklist: Record<string, unknown>) {
  const lower = text.toLowerCase();
  if (lower.includes("book") || lower.includes("appointment") || lower.includes("afspraak") || lower.includes("termin")) {
    if (!draft.department) return "/book/department";
    if (!draft.date) return "/book/date";
    if (!draft.time) return "/book/time";
    return "/book/confirm";
  }
  if (lower.includes("what") || lower.includes("next") || lower.includes("volgende") || lower.includes("nächst") || lower.includes("ijayo")) {
    if (draft.department && !draft.date) return "/book/date";
    if (draft.date && !draft.time) return "/book/time";
    if (draft.time) return "/book/confirm";
    const doneCount = Object.values(checklist).filter(Boolean).length;
    if (doneCount < 3) return "/preparation";
    return "/appointment-day";
  }
  if (lower.includes("message") || lower.includes("notification") || lower.includes("bericht") || lower.includes("ujumbe")) return "/notifications";
  if (lower.includes("help") || lower.includes("support") || lower.includes("hulp") || lower.includes("msaada") || lower.includes("hilfe")) return "/help";
  return undefined;
}

export const askPortalAssistant = createServerFn({ method: "POST" })
  .inputValidator((data) => InputSchema.parse(data))
  .handler(async ({ data }) => {
    const fallback = FALLBACK_REPLY[data.lang] ?? FALLBACK_REPLY.en;
    try {
      const SUPABASE_URL = process.env.SUPABASE_URL;
      const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
      if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !data.accessToken) {
        return { reply: fallback, nextRoute: undefined as string | undefined };
      }

      const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        global: { headers: { Authorization: `Bearer ${data.accessToken}` } },
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const { data: userData, error: userErr } = await supabase.auth.getUser(data.accessToken);
      if (userErr || !userData?.user) {
        return { reply: fallback, nextRoute: undefined };
      }
      const userId = userData.user.id;

      const [{ data: state }, { data: appointments }, { data: history }] = await Promise.all([
        supabase
          .from("user_portal_state")
          .select("booking_draft, checklist_done, understood_notifications, last_route, last_action, preferences")
          .eq("user_id", userId)
          .maybeSingle(),
        supabase
          .from("appointments")
          .select("department_label, appointment_date, appointment_time, doctor, location, preparation_needed, status")
          .eq("user_id", userId)
          .order("appointment_date", { ascending: true })
          .limit(3),
        supabase
          .from("assistant_messages")
          .select("role, content")
          .eq("user_id", userId)
          .order("created_at", { ascending: true })
          .limit(30),
      ]);

      const bookingDraft = (state?.booking_draft && typeof state.booking_draft === "object" && !Array.isArray(state.booking_draft) ? state.booking_draft : {}) as Record<string, unknown>;
      const checklistDone = (state?.checklist_done && typeof state.checklist_done === "object" && !Array.isArray(state.checklist_done) ? state.checklist_done : {}) as Record<string, unknown>;
      const nextRoute = nextRouteFromState(data.text, bookingDraft, checklistDone);

      await supabase.from("assistant_messages").insert({ user_id: userId, role: "user", content: data.text });

      const system = `You are the ZAS Patient Portal assistant for elderly patients with low digital literacy. Respond only in ${LANG_NAME[data.lang]}. Keep the answer warm, short, and practical. Do not invent medical facts. Use the patient's real context. If the user asks what is next, reason from last activity, booking draft, checklist progress, notifications, and upcoming appointments. Context: current route=${data.route}; last route=${state?.last_route ?? "/"}; last action=${state?.last_action ?? "none"}; booking draft=${JSON.stringify(bookingDraft)}; checklist done=${JSON.stringify(checklistDone)}; understood notifications=${JSON.stringify(state?.understood_notifications ?? {})}; appointments=${JSON.stringify(appointments ?? [])}; suggested route=${nextRoute ?? "none"}.`;

      const messages = [
        { role: "system", content: system },
        ...((history ?? []) as { role: "user" | "assistant"; content: string }[]),
        { role: "user" as const, content: data.text },
      ];

      const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
      if (!LOVABLE_API_KEY) return { reply: fallback, nextRoute };

      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "google/gemini-2.5-flash", messages, temperature: 0.3 }),
      });

      if (!response.ok) {
        if (response.status === 429) return { reply: "The assistant is busy. Please try again in a minute.", nextRoute };
        if (response.status === 402) return { reply: "AI credits are unavailable right now. Please try again later.", nextRoute };
        return { reply: fallback, nextRoute };
      }

      const result = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
      const reply = result.choices?.[0]?.message?.content?.trim() || fallback;
      await supabase.from("assistant_messages").insert({ user_id: userId, role: "assistant", content: reply });
      if (nextRoute) {
        await supabase.from("user_portal_state").upsert(
          { user_id: userId, last_route: data.route, last_action: `Assistant suggested ${nextRoute}` },
          { onConflict: "user_id" },
        );
      }
      return { reply, nextRoute };
    } catch (err) {
      console.error("askPortalAssistant error", err);
      return { reply: fallback, nextRoute: undefined as string | undefined };
    }
  });

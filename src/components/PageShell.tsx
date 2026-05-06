import { type ReactNode, useEffect, useRef } from "react";
import { useLocation } from "@tanstack/react-router";
import { TopBar } from "./TopBar";
import { VoiceAssistant } from "./VoiceAssistant";
import { usePreferences } from "@/lib/preferences";
import { usePortalState } from "@/lib/portal-state";
import { useT } from "@/lib/i18n";

const ROUTE_LABELS: Record<string, string> = {
  "/": "Welcome",
  "/dashboard": "Home",
  "/login": "Sign in",
  "/help": "Help",
  "/preparation": "Preparation",
  "/notifications": "Messages",
  "/appointment-day": "Your appointment",
  "/book/department": "Choose type of care",
  "/book/date": "Choose a date",
  "/book/time": "Choose a time",
  "/book/confirm": "Confirm appointment",
  "/book/success": "Appointment confirmed",
  "/settings": "Settings",
};

export function PageShell({ children, readAloud }: { children: ReactNode; readAloud?: string }) {
  const { voiceAutoRead, speak, stopSpeaking, lang } = usePreferences();
  const { recordActivity } = usePortalState();
  const location = useLocation();
  const t = useT(lang);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    recordActivity(location.pathname, `Opened ${location.pathname}`);
  }, [location.pathname, recordActivity]);

  // Announce step changes when read-aloud is on
  useEffect(() => {
    if (!voiceAutoRead) { lastPath.current = location.pathname; return; }
    if (lastPath.current && lastPath.current !== location.pathname) {
      const label = ROUTE_LABELS[location.pathname] ?? location.pathname.replace(/\//g, " ").trim();
      stopSpeaking();
      speak(t.goingToStep(label));
    }
    lastPath.current = location.pathname;
  }, [location.pathname, voiceAutoRead, speak, stopSpeaking, t]);

  // Click-to-read: when "Read pages aloud" is on, read the text of whatever the user clicks/taps.
  useEffect(() => {
    if (!voiceAutoRead) return;
    function handler(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("[data-voice-assistant]")) return;
      const el = target.closest<HTMLElement>(
        "button, a, [role='button'], label, h1, h2, h3, p, li, [data-readable]"
      );
      if (!el) return;
      const text = (el.getAttribute("aria-label") || el.innerText || "").trim();
      if (!text) return;
      stopSpeaking();
      speak(text.slice(0, 600));
    }
    document.addEventListener("click", handler, true);
    return () => document.removeEventListener("click", handler, true);
  }, [voiceAutoRead, speak, stopSpeaking]);

  // Optional initial narration hint
  useEffect(() => {
    if (voiceAutoRead && readAloud) speak(readAloud);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readAloud]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <TopBar />
      <main className="mx-auto max-w-6xl px-4 py-6 pb-44 sm:px-6 sm:py-10 sm:pb-32">{children}</main>
      <VoiceAssistant />
    </div>
  );
}

export function StepIndicator({ current, total, labels }: { current: number; total: number; labels?: string[] }) {
  return (
    <div className="mb-6 rounded-2xl bg-primary-soft p-4">
      <p className="text-sm font-semibold text-primary">Step {current} of {total}</p>
      <div className="mt-2 flex gap-2">
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} className={`h-2 flex-1 rounded-full transition ${i < current ? "bg-primary" : "bg-primary/20"}`} />
        ))}
      </div>
      {labels && <p className="mt-2 text-base text-foreground">{labels[current - 1]}</p>}
    </div>
  );
}

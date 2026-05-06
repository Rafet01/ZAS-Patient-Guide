import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { CalendarDays, ClipboardCheck, Bell, Phone, UserPlus, ChevronRight } from "lucide-react";
import { requireAuth } from "@/lib/auth-guards";
import { usePreferences } from "@/lib/preferences";
import { useT } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { usePortalState } from "@/lib/portal-state";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: requireAuth,
  head: () => ({
    meta: [
      { title: "Your home — ZAS Patient Portal" },
      { name: "description", content: "See your appointments, preparation steps, and messages on one calm screen." },
    ],
  }),
  component: Dashboard,
});

interface Appt { appointment_date: string; appointment_time: string; department_label: string; doctor: string }

function Dashboard() {
  const { lang } = usePreferences();
  const t = useT(lang);
  const { displayName } = useAuth();
  const { user } = useAuth();
  const { checklistDone, understoodNotifications } = usePortalState();
  const [next, setNext] = useState<Appt | null>(null);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const today = new Date().toISOString().slice(0, 10);
      const { data } = await supabase
        .from("appointments")
        .select("appointment_date, appointment_time, department_label, doctor")
        .eq("user_id", user.id)
        .gte("appointment_date", today)
        .order("appointment_date", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (data) setNext(data as Appt);
    })();
  }, [user]);

  const total = 3;
  const done = Object.values(checklistDone).filter(Boolean).length;
  const newMsgs = 3 - Object.values(understoodNotifications).filter(Boolean).length;
  const dateStr = next ? new Date(next.appointment_date).toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" }) : "";

  return (
    <PageShell readAloud={`${t.helloName(displayName || "")}. ${t.doingGreat}`}>
      <header className="mb-8">
        <p className="text-base text-muted-foreground">{t.welcomeBack}</p>
        <h1 className="text-4xl font-extrabold sm:text-5xl">{t.helloName(displayName || "Marcel")}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{t.doingGreat}</p>
      </header>

      <div className="grid gap-5 md:grid-cols-3">
        <DashCard
          to={next ? "/appointment-day" : "/book/department"}
          color="primary"
          icon={<CalendarDays className="h-7 w-7" aria-hidden />}
          title={t.upcomingAppointment}
          line1={next ? `${dateStr}` : t.noUpcoming}
          line2={next ? `${next.appointment_time} — ${next.department_label}` : t.bookOne}
          openLabel={t.open}
        />
        <DashCard
          to="/preparation"
          color="warning"
          icon={<ClipboardCheck className="h-7 w-7" aria-hidden />}
          title={t.prepChecklist}
          line1={t.stepsDone(done, total)}
          line2={t.tapContinue}
          openLabel={t.open}
        />
        <DashCard
          to="/notifications"
          color="accent"
          icon={<Bell className="h-7 w-7" aria-hidden />}
          title={t.messages}
          line1={t.newMessages(Math.max(0, newMsgs))}
          line2={t.friendlyReminder}
          openLabel={t.open}
        />
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <a href="tel:+3234433000" className="flex items-center gap-4 rounded-3xl bg-destructive p-6 text-destructive-foreground shadow-card">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive-foreground/15">
            <Phone className="h-7 w-7" aria-hidden />
          </span>
          <span className="flex-1">
            <span className="block text-xl font-bold">{t.callSupport}</span>
            <span className="block text-base opacity-90">{t.callSupportSub}</span>
          </span>
        </a>

        <Link to="/help" className="flex items-center gap-4 rounded-3xl border-2 border-primary bg-card p-6 shadow-soft hover:bg-primary-soft">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <UserPlus className="h-7 w-7" aria-hidden />
          </span>
          <span className="flex-1">
            <span className="block text-xl font-bold">{t.addHelper}</span>
            <span className="block text-base text-muted-foreground">{t.addHelperSub}</span>
          </span>
        </Link>
      </div>

      <div className="mt-10">
        <Button asChild size="lg" className="h-16 rounded-2xl px-8 text-lg">
          <Link to="/book/department">
            {t.bookNew}
            <ChevronRight className="ml-1 h-5 w-5" aria-hidden />
          </Link>
        </Button>
      </div>
    </PageShell>
  );
}

function DashCard({
  to, icon, title, line1, line2, color, openLabel,
}: { to: string; icon: React.ReactNode; title: string; line1: string; line2: string; color: "primary" | "warning" | "accent"; openLabel: string }) {
  const ring = color === "primary" ? "border-primary/30" : color === "warning" ? "border-warning/40" : "border-accent";
  const dot = color === "primary" ? "bg-primary text-primary-foreground" : color === "warning" ? "bg-warning text-warning-foreground" : "bg-accent text-accent-foreground";
  return (
    <Link to={to as any} className={`flex flex-col gap-3 rounded-3xl border-2 ${ring} bg-card p-6 shadow-card transition hover:scale-[1.01]`}>
      <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${dot}`}>{icon}</span>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-lg font-semibold text-foreground">{line1}</p>
      <p className="text-base text-muted-foreground">{line2}</p>
      <span className="mt-auto inline-flex items-center gap-1 text-base font-semibold text-primary">
        {openLabel} <ChevronRight className="h-4 w-4" aria-hidden />
      </span>
    </Link>
  );
}

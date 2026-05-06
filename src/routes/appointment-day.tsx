import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, IdCard, ClipboardList, ChevronLeft } from "lucide-react";
import { requireAuth } from "@/lib/auth-guards";
import { usePreferences } from "@/lib/preferences";
import { useT } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/appointment-day")({
  beforeLoad: requireAuth,
  head: () => ({ meta: [{ title: "Today is your appointment — ZAS Patient Portal" }] }),
  component: AppointmentDay,
});

interface Appt { appointment_date: string; appointment_time: string; department_label: string; doctor: string; location: string }

function AppointmentDay() {
  const { lang } = usePreferences();
  const t = useT(lang);
  const { user, displayName } = useAuth();
  const [appt, setAppt] = useState<Appt | null>(null);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const today = new Date().toISOString().slice(0, 10);
      const { data } = await supabase
        .from("appointments")
        .select("appointment_date, appointment_time, department_label, doctor, location")
        .eq("user_id", user.id)
        .gte("appointment_date", today)
        .order("appointment_date", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (data) setAppt(data as Appt);
    })();
  }, [user]);

  const dateLabel = appt ? new Date(appt.appointment_date).toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" }) : "";

  return (
    <PageShell readAloud={t.todayApp}>
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-base font-semibold text-primary"><ChevronLeft className="h-5 w-5" aria-hidden /> {t.backHome}</Link>

      <div className="mt-4 rounded-3xl bg-primary p-8 text-center text-primary-foreground shadow-card">
        <p className="text-lg font-semibold opacity-90">{appt ? `${dateLabel} · ${appt.appointment_time}` : "—"}</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">{t.todayApp}</h1>
        <p className="mt-3 text-lg opacity-90">{appt ? `${appt.department_label} · ${appt.doctor} · ${appt.location}` : t.noUpcoming}</p>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border-2 border-border bg-card p-6 text-center shadow-card">
          <h2 className="text-xl font-bold">{t.checkInCode}</h2>
          <p className="mt-1 text-base text-muted-foreground">{t.checkInSub}</p>
          <div className="mx-auto mt-4 grid h-56 w-56 grid-cols-8 grid-rows-8 gap-[2px] rounded-2xl bg-foreground p-3" aria-label="Check-in QR code">
            {Array.from({ length: 64 }).map((_, i) => {
              const on = (i * 13 + (i % 5) * 7) % 3 !== 0;
              return <span key={i} className={on ? "rounded-[2px] bg-background" : "bg-foreground"} />;
            })}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Code: ZAS-{(displayName || "PATIENT").toUpperCase().split(" ")[0]}</p>
        </div>

        <div className="rounded-3xl border-2 border-border bg-card p-6 shadow-card">
          <h2 className="flex items-center gap-2 text-xl font-bold"><MapPin className="h-6 w-6 text-primary" aria-hidden /> {t.howToFind}</h2>
          <div className="mt-4 flex h-44 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <span className="text-base font-semibold">ZAS Cadix</span>
          </div>
          <Button size="lg" className="mt-4 h-14 w-full gap-2 rounded-2xl">
            <Navigation className="h-5 w-5" aria-hidden /> {t.getDirections}
          </Button>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border-2 border-border bg-card p-6 shadow-card">
        <h2 className="flex items-center gap-2 text-xl font-bold"><ClipboardList className="h-6 w-6 text-primary" aria-hidden /> {t.whatToBring}</h2>
        <ul className="mt-3 space-y-3 text-lg">
          {[t.prepId, t.prepFast, t.prepWater].map((b, i) => (
            <li key={i} className="flex items-center gap-3 rounded-2xl bg-primary-soft/40 p-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-card text-primary shadow-soft"><IdCard className="h-6 w-6" aria-hidden /></span>
              {b}
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  );
}

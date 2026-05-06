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
          <div className="mx-auto mt-5 rounded-3xl bg-primary-soft px-6 py-8">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">Your code</p>
            <p className="mt-3 break-all font-mono text-5xl font-extrabold text-primary sm:text-6xl" aria-label={`Check-in code ZAS ${(displayName || "PATIENT").toUpperCase().split(" ")[0]}`}>
              ZAS-{(displayName || "PATIENT").toUpperCase().split(" ")[0]}
            </p>
            <p className="mt-3 text-base text-muted-foreground">Show this at the welcome desk</p>
          </div>
        </div>

        <div className="rounded-3xl border-2 border-border bg-card p-6 shadow-card">
          <h2 className="flex items-center gap-2 text-xl font-bold"><MapPin className="h-6 w-6 text-primary" aria-hidden /> {t.howToFind}</h2>
          <div className="mt-4 overflow-hidden rounded-2xl border border-border">
            <iframe
              title="Map to ZAS Cadix hospital"
              src="https://www.openstreetmap.org/export/embed.html?bbox=4.4180%2C51.2310%2C4.4310%2C51.2400&layer=mapnik&marker=51.2355%2C4.4245"
              className="h-56 w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">ZAS Cadix · Kempenstraat 100, 2030 Antwerpen</p>
          <Button asChild size="lg" className="mt-4 h-14 w-full gap-2 rounded-2xl">
            <a href="https://www.google.com/maps/dir/?api=1&destination=ZAS+Cadix+Antwerpen" target="_blank" rel="noopener noreferrer">
              <Navigation className="h-5 w-5" aria-hidden /> {t.getDirections}
            </a>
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

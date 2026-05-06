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
  head: () => ({ meta: [{ title: "Your appointment — ZAS Patient Portal" }] }),
  component: AppointmentDay,
});

interface Appt { appointment_date: string; appointment_time: string; department_label: string; doctor: string; location: string }

function daysUntil(dateStr: string) {
  const today = new Date(); today.setHours(0,0,0,0);
  const target = new Date(dateStr); target.setHours(0,0,0,0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function AppointmentDay() {
  const { lang } = usePreferences();
  const t = useT(lang);
  const { user } = useAuth();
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

  const days = appt ? daysUntil(appt.appointment_date) : null;
  const isToday = days === 0;
  const dateLabel = appt ? new Date(appt.appointment_date).toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" }) : "";
  const heading = isToday ? t.todayApp : t.upcomingTitle;

  return (
    <PageShell readAloud={heading}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link to="/dashboard" className="inline-flex h-12 items-center gap-2 rounded-xl border-2 border-border bg-card px-4 text-base font-semibold text-foreground hover:bg-accent">
          <ChevronLeft className="h-5 w-5" aria-hidden /> {t.backHome}
        </Link>
        <Link to="/preparation" className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-4 text-base font-semibold text-primary-foreground shadow-card">
          <ClipboardList className="h-5 w-5" aria-hidden /> {t.prepChecklist}
        </Link>
      </div>

      <div className="rounded-3xl bg-primary p-8 text-center text-primary-foreground shadow-card">
        <p className="text-lg font-semibold opacity-90">{appt ? `${days !== null ? t.inDays(days) + " · " : ""}${dateLabel} · ${appt.appointment_time}` : "—"}</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">{heading}</h1>
        <p className="mt-3 text-lg opacity-90">{appt ? `${appt.department_label} · ${appt.doctor} · ${appt.location}` : t.noUpcoming}</p>
      </div>

      <div className="mt-6 rounded-3xl border-2 border-border bg-card p-6 shadow-card">
        <h2 className="flex items-center gap-2 text-2xl font-bold"><MapPin className="h-7 w-7 text-primary" aria-hidden /> {t.howToFind}</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-border">
          <iframe
            title="Map to ZAS Cadix hospital, Antwerp, Belgium"
            src="https://www.openstreetmap.org/export/embed.html?bbox=4.4180%2C51.2310%2C4.4310%2C51.2400&layer=mapnik&marker=51.2355%2C4.4245"
            className="h-72 w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <p className="mt-3 text-base text-muted-foreground">ZAS Cadix · Kempenstraat 100, 2030 Antwerpen, Belgium</p>
        <Button asChild size="lg" className="mt-4 h-14 w-full gap-2 rounded-2xl text-lg">
          <a href="https://www.google.com/maps/dir/?api=1&destination=ZAS+Cadix+Antwerpen" target="_blank" rel="noopener noreferrer">
            <Navigation className="h-5 w-5" aria-hidden /> {t.getDirections}
          </a>
        </Button>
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

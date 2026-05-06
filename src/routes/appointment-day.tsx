import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, IdCard, ClipboardList, ChevronLeft } from "lucide-react";
import { requireAuth } from "@/lib/auth-guards";

export const Route = createFileRoute("/appointment-day")({
  beforeLoad: requireAuth,
  head: () => ({
    meta: [
      { title: "Today is your appointment — ZAS Patient Portal" },
      { name: "description", content: "Your check-in QR code, what to bring, and directions." },
    ],
  }),
  component: AppointmentDay,
});

function AppointmentDay() {
  // Tiny inline SVG QR-like graphic
  return (
    <PageShell readAloud="Today is your appointment. Show this code at the welcome desk for fast check-in.">
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-base font-semibold text-primary"><ChevronLeft className="h-5 w-5" aria-hidden /> Back to home</Link>

      <div className="mt-4 rounded-3xl bg-primary p-8 text-center text-primary-foreground shadow-card">
        <p className="text-lg font-semibold opacity-90">Wednesday, 14 May · 10:30</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">Today is your appointment</h1>
        <p className="mt-3 text-lg opacity-90">Cardiology · Dr. Janssens · ZAS Cadix, Floor 3</p>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border-2 border-border bg-card p-6 text-center shadow-card">
          <h2 className="text-xl font-bold">Check-in code</h2>
          <p className="mt-1 text-base text-muted-foreground">Show this at the welcome desk.</p>
          <div className="mx-auto mt-4 grid h-56 w-56 grid-cols-8 grid-rows-8 gap-[2px] rounded-2xl bg-foreground p-3" aria-label="Check-in QR code">
            {Array.from({ length: 64 }).map((_, i) => {
              const on = (i * 13 + (i % 5) * 7) % 3 !== 0;
              return <span key={i} className={on ? "rounded-[2px] bg-background" : "bg-foreground"} />;
            })}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Code: ZAS-2026-MARCEL</p>
        </div>

        <div className="rounded-3xl border-2 border-border bg-card p-6 shadow-card">
          <h2 className="flex items-center gap-2 text-xl font-bold"><MapPin className="h-6 w-6 text-primary" aria-hidden /> How to find us</h2>
          <p className="mt-2 text-base text-muted-foreground">Enter through the main door, then take elevator B to Floor 3, Room 312.</p>
          <div className="mt-4 flex h-44 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <span className="text-base font-semibold">Hospital map preview</span>
          </div>
          <Button size="lg" className="mt-4 h-14 w-full gap-2 rounded-2xl">
            <Navigation className="h-5 w-5" aria-hidden /> Get directions
          </Button>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border-2 border-border bg-card p-6 shadow-card">
        <h2 className="flex items-center gap-2 text-xl font-bold"><ClipboardList className="h-6 w-6 text-primary" aria-hidden /> What to bring</h2>
        <ul className="mt-3 space-y-3 text-lg">
          {[
            { icon: <IdCard className="h-6 w-6" aria-hidden />, text: "Your ID card and insurance card" },
            { icon: <ClipboardList className="h-6 w-6" aria-hidden />, text: "List of medicines you take" },
            { icon: <MapPin className="h-6 w-6" aria-hidden />, text: "This appointment confirmation (on phone or paper)" },
          ].map((b, i) => (
            <li key={i} className="flex items-center gap-3 rounded-2xl bg-primary-soft/40 p-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-card text-primary shadow-soft">{b.icon}</span>
              {b.text}
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  );
}

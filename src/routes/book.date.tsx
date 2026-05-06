import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageShell, StepIndicator } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { useBooking } from "@/lib/booking";
import { usePortalState } from "@/lib/portal-state";
import { requireAuth } from "@/lib/auth-guards";
import { usePreferences } from "@/lib/preferences";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/book/date")({
  beforeLoad: requireAuth,
  head: () => ({
    meta: [
      { title: "Choose date & time — Book appointment" },
      { name: "description", content: "Pick a day and a time on one simple screen." },
    ],
  }),
  component: ChooseDate,
});

const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:15", "13:30", "14:00", "15:15", "16:00"];

function buildDays(count = 14): Date[] {
  const out: Date[] = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (out.length < count) {
    const day = d.getDay();
    if (day !== 0 && day !== 6) out.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

function ChooseDate() {
  const { draft, set } = useBooking();
  const { recordActivity } = usePortalState();
  const { lang } = usePreferences();
  const t = useT(lang);
  const navigate = useNavigate();
  const days = useMemo(() => buildDays(14), []);
  const [selected, setSelected] = useState<Date | null>(draft.date ? new Date(draft.date) : null);
  const [time, setTime] = useState<string | null>(draft.time ?? null);

  function pickDay(d: Date) {
    setSelected(d);
    setTime(null);
    const iso = new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString();
    set({ date: iso, time: undefined });
    recordActivity("/book/date", `Selected ${iso.slice(0, 10)}`);
  }

  function pickTime(s: string) {
    setTime(s);
    set({ time: s, doctor: "Dr. Janssens", location: "ZAS Cadix, Floor 3, Room 312", preparationNeeded: true });
  }

  return (
    <PageShell readAloud={`${t.step(2, 4)}. ${t.pickDay}`}>
      <StepIndicator current={2} total={4} labels={t.stepLabels} />
      <h1 className="text-3xl font-extrabold sm:text-4xl">{t.pickDay}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{t.pickDaySub}</p>

      {/* Compact horizontal date strip */}
      <div className="mt-6 -mx-2 flex gap-3 overflow-x-auto px-2 pb-3">
        {days.map((d) => {
          const isSel = selected?.toDateString() === d.toDateString();
          const weekday = d.toLocaleDateString(lang, { weekday: "short" });
          const month = d.toLocaleDateString(lang, { month: "short" });
          return (
            <button
              key={d.toISOString()}
              onClick={() => pickDay(d)}
              className={`flex min-w-[88px] flex-col items-center gap-1 rounded-2xl border-2 px-4 py-3 transition ${
                isSel ? "border-primary bg-primary text-primary-foreground shadow-card" : "border-border bg-card hover:border-primary hover:bg-primary-soft"
              }`}
            >
              <span className="text-sm font-semibold uppercase opacity-80">{weekday}</span>
              <span className="text-3xl font-extrabold leading-none">{d.getDate()}</span>
              <span className="text-xs font-semibold opacity-80">{month}</span>
            </button>
          );
        })}
      </div>

      {/* Inline time slots once a day is picked */}
      {selected && (
        <div className="mt-8">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Clock className="h-6 w-6 text-primary" aria-hidden /> {t.pickTime}
          </h2>
          <p className="mt-1 text-base text-muted-foreground">{t.pickTimeSub}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {SLOTS.map((s) => (
              <button
                key={s}
                onClick={() => pickTime(s)}
                className={`flex h-16 items-center justify-center rounded-2xl border-2 text-xl font-bold transition ${
                  time === s ? "border-primary bg-primary text-primary-foreground shadow-card" : "border-border bg-card hover:border-primary hover:bg-primary-soft"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10 flex justify-between gap-3">
        <Button asChild variant="outline" size="lg" className="h-14 rounded-2xl px-6 text-base">
          <Link to="/book/department"><ChevronLeft className="mr-1 h-5 w-5" aria-hidden /> {t.back}</Link>
        </Button>
        <Button disabled={!selected || !time} onClick={() => navigate({ to: "/book/confirm" })} size="lg" className="h-14 rounded-2xl px-6 text-base">
          {t.next} <ChevronRight className="ml-1 h-5 w-5" aria-hidden />
        </Button>
      </div>
    </PageShell>
  );
}

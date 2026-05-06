import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageShell, StepIndicator } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useBooking } from "@/lib/booking";
import { usePortalState } from "@/lib/portal-state";
import { requireAuth } from "@/lib/auth-guards";

export const Route = createFileRoute("/book/date")({
  beforeLoad: requireAuth,
  head: () => ({
    meta: [
      { title: "Choose a date — Book appointment" },
      { name: "description", content: "Step 2 of 4. Pick a day that works for you." },
    ],
  }),
  component: ChooseDate,
});

function isAvailable(date: Date) {
  const day = date.getDay();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today && day !== 0 && day !== 6 && date.getDate() % 4 !== 0;
}

function ChooseDate() {
  const { draft, set } = useBooking();
  const { recordActivity, preferences } = usePortalState();
  const navigate = useNavigate();
  const initial = draft.date ? new Date(draft.date) : new Date();
  const [monthDate, setMonthDate] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1));
  const [selected, setSelected] = useState<Date | null>(draft.date ? new Date(draft.date) : null);

  const cells = useMemo(() => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const days = new Date(year, month + 1, 0).getDate();
    return [...Array(firstDay).fill(null), ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1))] as Array<Date | null>;
  }, [monthDate]);

  function pick(date: Date) {
    if (!isAvailable(date)) return;
    setSelected(date);
    const iso = new Date(date.getFullYear(), date.getMonth(), date.getDate()).toISOString();
    set({ date: iso });
    recordActivity("/book/date", `Selected appointment date ${iso.slice(0, 10)}`);
  }

  const monthName = monthDate.toLocaleDateString(preferences.lang, { month: "long", year: "numeric" });
  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <PageShell readAloud="Step 2 of 4. Pick a day that works for you. Available days are highlighted in green.">
      <StepIndicator current={2} total={4} labels={["Type of care", "Choose a date", "Choose a time", "Confirm"]} />
      <h1 className="text-3xl font-extrabold sm:text-4xl">Pick a day that works for you</h1>
      <p className="mt-2 text-lg text-muted-foreground">Use the arrows to move between months. Green days are available.</p>

      <div className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-card">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Button variant="outline" className="h-12 rounded-xl" onClick={() => setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, 1))}>Previous</Button>
          <div className="text-center text-xl font-bold capitalize">{monthName}</div>
          <Button variant="outline" className="h-12 rounded-xl" onClick={() => setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1))}>Next</Button>
        </div>
        <div className="grid grid-cols-7 gap-2 text-center text-sm font-semibold text-muted-foreground">
          {dayLabels.map((d) => <div key={d}>{d}</div>)}
        </div>
        <div className="mt-2 grid grid-cols-7 gap-2">
          {cells.map((date, i) => {
            if (!date) return <div key={`e${i}`} />;
            const available = isAvailable(date);
            const isSelected = selected?.toDateString() === date.toDateString();
            return (
              <button
                key={date.toISOString()}
                onClick={() => pick(date)}
                disabled={!available}
                className={`aspect-square rounded-2xl text-lg font-semibold transition ${isSelected ? "bg-primary text-primary-foreground shadow-card" : available ? "bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground" : "text-muted-foreground/40"}`}
                aria-label={`${date.toLocaleDateString(preferences.lang)}${available ? ", available" : ", not available"}`}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 flex justify-between gap-3">
        <Button asChild variant="outline" size="lg" className="h-14 rounded-2xl px-6 text-base"><Link to="/book/department"><ChevronLeft className="mr-1 h-5 w-5" aria-hidden /> Back</Link></Button>
        <Button disabled={!selected} onClick={() => navigate({ to: "/book/time" })} size="lg" className="h-14 rounded-2xl px-6 text-base">Next <ChevronRight className="ml-1 h-5 w-5" aria-hidden /></Button>
      </div>
    </PageShell>
  );
}

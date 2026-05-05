import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell, StepIndicator } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useBooking } from "@/lib/booking";

export const Route = createFileRoute("/book/date")({
  head: () => ({
    meta: [
      { title: "Choose a date — Book appointment" },
      { name: "description", content: "Step 2 of 4. Pick a day that works for you." },
    ],
  }),
  component: ChooseDate,
});

function ChooseDate() {
  const { draft, set } = useBooking();
  const navigate = useNavigate();
  const today = new Date();
  const month = today.getMonth();
  const year = today.getFullYear();
  const firstDay = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const monthName = today.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const [selected, setSelected] = useState<number | null>(draft.date ? new Date(draft.date).getDate() : null);

  const availableDays = new Set([3, 5, 8, 12, 14, 17, 19, 22, 24, 26, 28].map((d) => d).filter((d) => d >= today.getDate()));

  function pick(d: number) {
    if (!availableDays.has(d)) return;
    setSelected(d);
    const iso = new Date(year, month, d).toISOString();
    set({ date: iso });
  }

  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <PageShell readAloud="Step 2 of 4. Pick a day that works for you. Available days are highlighted in green.">
      <StepIndicator current={2} total={4} labels={["Type of care", "Choose a date", "Choose a time", "Confirm"]} />
      <h1 className="text-3xl font-extrabold sm:text-4xl">Pick a day that works for you</h1>
      <p className="mt-2 text-lg text-muted-foreground">Days in green are available. Don't worry, you can change this later.</p>

      <div className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-card">
        <div className="mb-4 text-center text-xl font-bold">{monthName}</div>
        <div className="grid grid-cols-7 gap-2 text-center text-sm font-semibold text-muted-foreground">
          {dayLabels.map((d) => <div key={d}>{d}</div>)}
        </div>
        <div className="mt-2 grid grid-cols-7 gap-2">
          {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: days }).map((_, i) => {
            const d = i + 1;
            const isAvail = availableDays.has(d);
            const isSel = selected === d;
            return (
              <button
                key={d}
                onClick={() => pick(d)}
                disabled={!isAvail}
                className={`aspect-square rounded-2xl text-lg font-semibold transition ${
                  isSel
                    ? "bg-primary text-primary-foreground shadow-card"
                    : isAvail
                      ? "bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground"
                      : "text-muted-foreground/40"
                }`}
                aria-label={`${monthName} ${d}${isAvail ? ", available" : ", not available"}`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 flex justify-between gap-3">
        <Button asChild variant="outline" size="lg" className="h-14 rounded-2xl px-6 text-base">
          <Link to="/book/department"><ChevronLeft className="mr-1 h-5 w-5" aria-hidden /> Back</Link>
        </Button>
        <Button
          disabled={!selected}
          onClick={() => navigate({ to: "/book/time" })}
          size="lg"
          className="h-14 rounded-2xl px-6 text-base"
        >
          Next <ChevronRight className="ml-1 h-5 w-5" aria-hidden />
        </Button>
      </div>
    </PageShell>
  );
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell, StepIndicator } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { useBooking } from "@/lib/booking";
import { requireAuth } from "@/lib/auth-guards";

const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:15", "13:30", "14:00", "15:15", "16:00"];

export const Route = createFileRoute("/book/time")({
  beforeLoad: requireAuth,
  head: () => ({
    meta: [
      { title: "Choose a time — Book appointment" },
      { name: "description", content: "Step 3 of 4. Pick a time slot." },
    ],
  }),
  component: ChooseTime,
});

function ChooseTime() {
  const { draft, set } = useBooking();
  const navigate = useNavigate();
  const [picked, setPicked] = useState<string | null>(draft.time ?? null);

  return (
    <PageShell readAloud="Step 3 of 4. Pick a time that suits you.">
      <StepIndicator current={3} total={4} labels={["Type of care", "Choose a date", "Choose a time", "Confirm"]} />
      <h1 className="text-3xl font-extrabold sm:text-4xl">Pick a time</h1>
      <p className="mt-2 text-lg text-muted-foreground">Tap any of the time buttons below.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {SLOTS.map((s) => (
          <button
            key={s}
            onClick={() => { setPicked(s); set({ time: s, doctor: "Dr. Janssens", location: "ZAS Cadix, Floor 3, Room 312", preparationNeeded: true }); }}
            className={`flex h-20 items-center justify-center gap-3 rounded-2xl border-2 text-2xl font-bold transition ${
              picked === s
                ? "border-primary bg-primary text-primary-foreground shadow-card"
                : "border-border bg-card hover:border-primary hover:bg-primary-soft"
            }`}
          >
            <Clock className="h-6 w-6" aria-hidden />
            {s}
          </button>
        ))}
      </div>

      <div className="mt-10 flex justify-between gap-3">
        <Button asChild variant="outline" size="lg" className="h-14 rounded-2xl px-6 text-base">
          <Link to="/book/date"><ChevronLeft className="mr-1 h-5 w-5" aria-hidden /> Back</Link>
        </Button>
        <Button
          disabled={!picked}
          onClick={() => navigate({ to: "/book/confirm" })}
          size="lg"
          className="h-14 rounded-2xl px-6 text-base"
        >
          Next <ChevronRight className="ml-1 h-5 w-5" aria-hidden />
        </Button>
      </div>
    </PageShell>
  );
}

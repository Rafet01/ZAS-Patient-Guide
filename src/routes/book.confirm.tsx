import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell, StepIndicator } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin, Stethoscope, ClipboardCheck, ChevronLeft, CheckCircle2 } from "lucide-react";
import { useBooking } from "@/lib/booking";

export const Route = createFileRoute("/book/confirm")({
  head: () => ({
    meta: [
      { title: "Confirm appointment — Book appointment" },
      { name: "description", content: "Step 4 of 4. Review and confirm your appointment." },
    ],
  }),
  component: Confirm,
});

function Confirm() {
  const { draft } = useBooking();
  const navigate = useNavigate();
  const dateStr = draft.date ? new Date(draft.date).toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "—";

  return (
    <PageShell readAloud="Step 4 of 4. Please check your appointment details and confirm.">
      <StepIndicator current={4} total={4} labels={["Type of care", "Choose a date", "Choose a time", "Confirm"]} />
      <h1 className="text-3xl font-extrabold sm:text-4xl">Almost done. Please check this.</h1>
      <p className="mt-2 text-lg text-muted-foreground">If everything looks right, tap the green button.</p>

      <div className="mt-6 space-y-3 rounded-3xl border-2 border-primary/30 bg-card p-6 shadow-card">
        <Row icon={<Stethoscope className="h-6 w-6" aria-hidden />} label="Type of care" value={draft.department?.label ?? "—"} />
        <Row icon={<Calendar className="h-6 w-6" aria-hidden />} label="Date" value={dateStr} />
        <Row icon={<Clock className="h-6 w-6" aria-hidden />} label="Time" value={draft.time ?? "—"} />
        <Row icon={<MapPin className="h-6 w-6" aria-hidden />} label="Where" value={draft.location ?? "ZAS Cadix"} />
        <Row icon={<Stethoscope className="h-6 w-6" aria-hidden />} label="Doctor" value={draft.doctor ?? "To be assigned"} />
        <Row
          icon={<ClipboardCheck className="h-6 w-6" aria-hidden />}
          label="Preparation needed?"
          value={draft.preparationNeeded ? "Yes — we'll guide you step by step" : "No"}
        />
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button asChild variant="outline" size="lg" className="h-16 rounded-2xl px-6 text-base">
          <Link to="/book/time"><ChevronLeft className="mr-1 h-5 w-5" aria-hidden /> Back</Link>
        </Button>
        <Button
          onClick={() => navigate({ to: "/book/success" })}
          size="lg"
          className="h-16 rounded-2xl px-8 text-lg"
        >
          <CheckCircle2 className="mr-2 h-6 w-6" aria-hidden /> Confirm my appointment
        </Button>
      </div>
    </PageShell>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl bg-primary-soft/40 p-4">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-primary shadow-soft">{icon}</span>
      <div>
        <div className="text-sm font-semibold text-muted-foreground">{label}</div>
        <div className="text-xl font-bold">{value}</div>
      </div>
    </div>
  );
}

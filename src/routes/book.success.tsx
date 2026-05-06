import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { requireAuth } from "@/lib/auth-guards";
import { CalendarPlus, MessageSquare, Printer, CheckCircle2, ClipboardCheck } from "lucide-react";

export const Route = createFileRoute("/book/success")({
  beforeLoad: requireAuth,
  head: () => ({
    meta: [
      { title: "Appointment confirmed — ZAS Patient Portal" },
      { name: "description", content: "Your appointment is confirmed. Add to calendar, send by SMS, or print." },
    ],
  }),
  component: Success,
});

function Success() {
  return (
    <PageShell readAloud="Wonderful. Your appointment is confirmed. You did great.">
      <div className="mx-auto max-w-2xl text-center">
        <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-success text-success-foreground shadow-card">
          <CheckCircle2 className="h-12 w-12" aria-hidden />
        </span>
        <h1 className="mt-6 text-4xl font-extrabold">Your appointment is confirmed!</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Wonderful, Marcel. We saved everything for you. We'll send a friendly reminder closer to the day.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <ActionButton icon={<CalendarPlus className="h-6 w-6" aria-hidden />} label="Add to calendar" />
          <ActionButton icon={<MessageSquare className="h-6 w-6" aria-hidden />} label="Send to my phone (SMS)" />
          <ActionButton icon={<Printer className="h-6 w-6" aria-hidden />} label="Print details" />
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild size="lg" className="h-16 rounded-2xl px-8 text-lg">
            <Link to="/preparation">
              <ClipboardCheck className="mr-2 h-6 w-6" aria-hidden /> See preparation steps
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-16 rounded-2xl px-8 text-lg">
            <Link to="/dashboard">Back to home</Link>
          </Button>
        </div>
      </div>
    </PageShell>
  );
}

function ActionButton({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button className="flex h-20 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-border bg-card p-3 text-base font-semibold shadow-soft transition hover:border-primary hover:bg-primary-soft">
      <span className="text-primary">{icon}</span>
      {label}
    </button>
  );
}

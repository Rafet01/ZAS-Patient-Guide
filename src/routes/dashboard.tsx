import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { CalendarDays, ClipboardCheck, Bell, Phone, UserPlus, ChevronRight } from "lucide-react";
import { requireAuth } from "@/lib/auth-guards";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: requireAuth,
  head: () => ({
    meta: [
      { title: "Your home — ZAS Patient Portal" },
      { name: "description", content: "See your appointments, preparation steps, and messages on one calm screen." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  return (
    <PageShell readAloud="Hello Marcel. You have one upcoming appointment, two preparation steps left, and one new message.">
      <header className="mb-8">
        <p className="text-base text-muted-foreground">Welcome back</p>
        <h1 className="text-4xl font-extrabold sm:text-5xl">Hello, Marcel</h1>
        <p className="mt-2 text-lg text-muted-foreground">You're doing great. Here is what's important today.</p>
      </header>

      <div className="grid gap-5 md:grid-cols-3">
        <DashCard
          to="/appointment-day"
          color="primary"
          icon={<CalendarDays className="h-7 w-7" aria-hidden />}
          title="Upcoming appointment"
          line1="Wednesday, 14 May"
          line2="10:30 — Cardiology, Dr. Janssens"
        />
        <DashCard
          to="/preparation"
          color="warning"
          icon={<ClipboardCheck className="h-7 w-7" aria-hidden />}
          title="Preparation checklist"
          line1="1 of 3 steps done"
          line2="Tap to continue calmly"
        />
        <DashCard
          to="/notifications"
          color="accent"
          icon={<Bell className="h-7 w-7" aria-hidden />}
          title="Messages"
          line1="1 new message"
          line2="A friendly reminder for tomorrow"
        />
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <a
          href="tel:+3234433000"
          className="flex items-center gap-4 rounded-3xl bg-destructive p-6 text-destructive-foreground shadow-card"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive-foreground/15">
            <Phone className="h-7 w-7" aria-hidden />
          </span>
          <span className="flex-1">
            <span className="block text-xl font-bold">Call hospital support</span>
            <span className="block text-base opacity-90">Open 24 hours · 03 443 30 00</span>
          </span>
        </a>

        <Link
          to="/help"
          className="flex items-center gap-4 rounded-3xl border-2 border-primary bg-card p-6 shadow-soft hover:bg-primary-soft"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <UserPlus className="h-7 w-7" aria-hidden />
          </span>
          <span className="flex-1">
            <span className="block text-xl font-bold">Add a family member helper</span>
            <span className="block text-base text-muted-foreground">Let your daughter or son help you</span>
          </span>
        </Link>
      </div>

      <div className="mt-10">
        <Button asChild size="lg" className="h-16 rounded-2xl px-8 text-lg">
          <Link to="/book/department">
            Book a new appointment
            <ChevronRight className="ml-1 h-5 w-5" aria-hidden />
          </Link>
        </Button>
      </div>
    </PageShell>
  );
}

function DashCard({
  to, icon, title, line1, line2, color,
}: { to: string; icon: React.ReactNode; title: string; line1: string; line2: string; color: "primary" | "warning" | "accent" }) {
  const ring = color === "primary" ? "border-primary/30" : color === "warning" ? "border-warning/40" : "border-accent";
  const dot = color === "primary" ? "bg-primary text-primary-foreground" : color === "warning" ? "bg-warning text-warning-foreground" : "bg-accent text-accent-foreground";
  return (
    <Link
      to={to as any}
      className={`flex flex-col gap-3 rounded-3xl border-2 ${ring} bg-card p-6 shadow-card transition hover:scale-[1.01]`}
    >
      <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${dot}`}>{icon}</span>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-lg font-semibold text-foreground">{line1}</p>
      <p className="text-base text-muted-foreground">{line2}</p>
      <span className="mt-auto inline-flex items-center gap-1 text-base font-semibold text-primary">
        Open <ChevronRight className="h-4 w-4" aria-hidden />
      </span>
    </Link>
  );
}

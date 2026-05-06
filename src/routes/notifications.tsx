import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Bell, Phone, Volume2, Check, ChevronLeft } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
import { usePortalState } from "@/lib/portal-state";
import { requireAuth } from "@/lib/auth-guards";

interface Note { id: string; from: string; time: string; title: string; meaning: string; action: string; to?: string }

const NOTES: Note[] = [
  {
    id: "n1",
    from: "ZAS Hospital",
    time: "Today, 09:12",
    title: "Reminder: stop eating after 12:00 tonight",
    meaning: "An empty stomach helps the doctor look inside more clearly. Water is fine.",
    action: "Show me the steps",
    to: "/preparation",
  },
  {
    id: "n2",
    from: "Dr. Janssens",
    time: "Yesterday",
    title: "Your blood test results are ready",
    meaning: "Everything looks normal. No need to worry. We will talk about it next time.",
    action: "Open message",
  },
  {
    id: "n3",
    from: "ZAS Hospital",
    time: "2 days ago",
    title: "Don't forget your ID card on the day",
    meaning: "Put your ID card and insurance card in your bag the night before.",
    action: "Got it",
  },
];

export const Route = createFileRoute("/notifications")({
  beforeLoad: requireAuth,
  head: () => ({
    meta: [
      { title: "Messages — ZAS Patient Portal" },
      { name: "description", content: "Friendly notifications written in plain language." },
    ],
  }),
  component: Notifications,
});

function Notifications() {
  const { speak } = usePreferences();
  const { understoodNotifications: understood, setUnderstoodNotifications, recordActivity } = usePortalState();

  return (
    <PageShell readAloud="Your messages. Each one is written in simple language.">
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-base font-semibold text-primary"><ChevronLeft className="h-5 w-5" aria-hidden /> Back to home</Link>
      <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Messages for you</h1>
      <p className="mt-2 text-lg text-muted-foreground">No medical words. We explain everything in a simple way.</p>

      <ul className="mt-6 space-y-4">
        {NOTES.map((n) => (
          <li key={n.id} className="rounded-3xl border-2 border-border bg-card p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Bell className="h-6 w-6" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-base font-semibold text-primary">{n.from}</span>
                  <span className="text-sm text-muted-foreground">{n.time}</span>
                </div>
                <h2 className="mt-1 text-xl font-bold">{n.title}</h2>
              </div>
            </div>

            <div className="mt-3 rounded-2xl bg-primary-soft/60 p-4">
              <p className="text-base text-foreground">{n.meaning}</p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {n.to ? (
                <Button asChild size="lg" className="h-12 rounded-xl"><Link to={n.to as any}>{n.action}</Link></Button>
              ) : (
                <Button size="lg" className="h-12 rounded-xl">{n.action}</Button>
              )}
              <Button
                variant="outline"
                size="lg"
                className="h-12 gap-2 rounded-xl"
                onClick={() => speak(`${n.title}. ${n.meaning}`)}
              >
                <Volume2 className="h-5 w-5" aria-hidden /> Listen
              </Button>
              <Button
                variant={understood[n.id] ? "default" : "outline"}
                size="lg"
                className="h-12 gap-2 rounded-xl"
                onClick={() => { setUnderstoodNotifications({ [n.id]: !understood[n.id] }); recordActivity("/notifications", `${understood[n.id] ? "Unmarked" : "Understood"} notification ${n.id}`); }}
              >
                <Check className="h-5 w-5" aria-hidden /> {understood[n.id] ? "Marked understood" : "I understand"}
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 gap-2 rounded-xl">
                <a href="tel:+3234433000"><Phone className="h-5 w-5" aria-hidden /> Call hospital</a>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 rounded-xl">
                <Link to="/help">Ask assistant</Link>
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}

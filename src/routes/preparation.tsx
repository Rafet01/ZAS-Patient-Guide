import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Volume2, Coffee, Droplet, IdCard, ChevronLeft, AlertTriangle, Check } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
import { usePortalState } from "@/lib/portal-state";
import { requireAuth } from "@/lib/auth-guards";

interface Item { id: string; title: string; explain: string; icon: React.ReactNode }

const ITEMS: Item[] = [
  { id: "fast", title: "Do not eat 6 hours before your appointment", explain: "An empty stomach helps the doctor see clearly. Water is okay.", icon: <Coffee className="h-7 w-7" aria-hidden /> },
  { id: "water", title: "Drink a glass of water in the morning", explain: "This keeps you comfortable. Just one small glass.", icon: <Droplet className="h-7 w-7" aria-hidden /> },
  { id: "id", title: "Bring your ID card and insurance card", explain: "We need these at the welcome desk. Put them in your bag tonight.", icon: <IdCard className="h-7 w-7" aria-hidden /> },
];

export const Route = createFileRoute("/preparation")({
  beforeLoad: requireAuth,
  head: () => ({
    meta: [
      { title: "Preparation steps — ZAS Patient Portal" },
      { name: "description", content: "Easy preparation checklist with voice explanations." },
    ],
  }),
  component: Preparation,
});

function Preparation() {
  const { speak } = usePreferences();
  const { checklistDone: done, setChecklistDone, recordActivity } = usePortalState();
  const total = ITEMS.length;
  const completed = Object.values(done).filter(Boolean).length;
  const remaining = total - completed;
  const pct = (completed / total) * 100;

  function toggle(id: string) {
    setChecklistDone({ [id]: !done[id] });
    recordActivity("/preparation", `${done[id] ? "Unchecked" : "Completed"} preparation step ${id}`);
  }

  return (
    <PageShell readAloud="Your preparation checklist. Take your time.">
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-base font-semibold text-primary"><ChevronLeft className="h-5 w-5" aria-hidden /> Back to home</Link>

      <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Get ready for your appointment</h1>
      <p className="mt-2 text-lg text-muted-foreground">Just three small things. You're doing great.</p>

      <div className="mt-6 rounded-2xl bg-primary-soft p-4">
        <div className="flex items-center justify-between text-base font-semibold text-primary">
          <span>Preparation completed: {completed}/{total}</span>
          <span>{Math.round(pct)}%</span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-card">
          <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <ul className="mt-6 space-y-4">
        {ITEMS.map((it) => {
          const isDone = !!done[it.id];
          return (
            <li
              key={it.id}
              className={`flex items-start gap-4 rounded-3xl border-2 bg-card p-5 shadow-soft transition ${
                isDone ? "border-success/50 bg-success/5" : "border-border"
              }`}
            >
              <button
                onClick={() => toggle(it.id)}
                aria-pressed={isDone}
                aria-label={`Mark ${it.title} as ${isDone ? "not done" : "done"}`}
                className={`mt-1 flex h-12 w-12 flex-none items-center justify-center rounded-2xl border-2 transition ${
                  isDone ? "border-success bg-success text-success-foreground" : "border-input bg-background"
                }`}
              >
                {isDone && <Check className="h-6 w-6" aria-hidden />}
              </button>
              <div className="flex-1">
                <div className="flex items-start gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">{it.icon}</span>
                  <div>
                    <h2 className="text-xl font-bold">{it.title}</h2>
                    <p className="mt-1 text-base text-muted-foreground">{it.explain}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 gap-2 rounded-xl"
                    onClick={() => speak(`${it.title}. ${it.explain}`)}
                  >
                    <Volume2 className="h-5 w-5" aria-hidden /> Listen
                  </Button>
                  <Button
                    size="lg"
                    className="h-12 gap-2 rounded-xl"
                    onClick={() => toggle(it.id)}
                  >
                    {isDone ? "Mark as not done" : "Mark as completed"}
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {remaining > 0 && (
        <div role="alert" className="mt-6 flex items-start gap-3 rounded-2xl border-2 border-warning/40 bg-warning/10 p-5">
          <AlertTriangle className="h-7 w-7 flex-none text-warning" aria-hidden />
          <div>
            <p className="text-lg font-bold">You still have {remaining} step{remaining > 1 ? "s" : ""} left.</p>
            <p className="text-base text-muted-foreground">Do you want help? Press the green microphone, or call us.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button asChild size="lg" className="h-12 rounded-xl"><Link to="/help">Get help</Link></Button>
              <Button asChild variant="outline" size="lg" className="h-12 rounded-xl"><a href="tel:+3234433000">Call hospital</a></Button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}

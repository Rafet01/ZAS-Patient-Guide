import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Volume2, Coffee, Droplet, IdCard, ChevronLeft, AlertTriangle, Check } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
import { usePortalState } from "@/lib/portal-state";
import { requireAuth } from "@/lib/auth-guards";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/preparation")({
  beforeLoad: requireAuth,
  head: () => ({ meta: [{ title: "Preparation steps — ZAS Patient Portal" }] }),
  component: Preparation,
});

function Preparation() {
  const { speak, lang } = usePreferences();
  const t = useT(lang);
  const { checklistDone: done, setChecklistDone, recordActivity } = usePortalState();

  const items = [
    { id: "fast", title: t.prepFast, explain: t.prepFastE, icon: <Coffee className="h-7 w-7" aria-hidden /> },
    { id: "water", title: t.prepWater, explain: t.prepWaterE, icon: <Droplet className="h-7 w-7" aria-hidden /> },
    { id: "id", title: t.prepId, explain: t.prepIdE, icon: <IdCard className="h-7 w-7" aria-hidden /> },
  ];
  const total = items.length;
  const completed = Object.values(done).filter(Boolean).length;
  const remaining = total - completed;
  const pct = (completed / total) * 100;

  function toggle(id: string) {
    setChecklistDone({ [id]: !done[id] });
    recordActivity("/preparation", `${done[id] ? "Unchecked" : "Completed"} preparation step ${id}`);
  }

  return (
    <PageShell readAloud={t.prepTitle}>
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-base font-semibold text-primary"><ChevronLeft className="h-5 w-5" aria-hidden /> {t.backHome}</Link>

      <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{t.prepTitle}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{t.prepSub}</p>

      <div className="mt-6 rounded-2xl bg-primary-soft p-4">
        <div className="flex items-center justify-between text-base font-semibold text-primary">
          <span>{t.prepProgress}: {completed}/{total}</span>
          <span>{Math.round(pct)}%</span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-card">
          <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <ul className="mt-6 space-y-4">
        {items.map((it) => {
          const isDone = !!done[it.id];
          return (
            <li key={it.id} className={`flex items-start gap-4 rounded-3xl border-2 bg-card p-5 shadow-soft transition ${isDone ? "border-success/50 bg-success/5" : "border-border"}`}>
              <button onClick={() => toggle(it.id)} aria-pressed={isDone} className={`mt-1 flex h-12 w-12 flex-none items-center justify-center rounded-2xl border-2 transition ${isDone ? "border-success bg-success text-success-foreground" : "border-input bg-background"}`}>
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
                  <Button variant="outline" size="lg" className="h-12 gap-2 rounded-xl" onClick={() => speak(`${it.title}. ${it.explain}`)}>
                    <Volume2 className="h-5 w-5" aria-hidden /> {t.listen}
                  </Button>
                  <Button size="lg" className="h-12 gap-2 rounded-xl" onClick={() => toggle(it.id)}>
                    {isDone ? t.markNotDone : t.markDone}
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
            <p className="text-lg font-bold">{t.stepsLeft(remaining)}</p>
            <p className="text-base text-muted-foreground">{t.wantHelp}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button asChild size="lg" className="h-12 rounded-xl"><Link to="/help">{t.getHelp}</Link></Button>
              <Button asChild variant="outline" size="lg" className="h-12 rounded-xl"><a href="tel:+3234433000">{t.callHospital}</a></Button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Volume2, Coffee, Droplet, IdCard, ChevronLeft, AlertTriangle, Check, Sparkles, ArrowRight, PartyPopper } from "lucide-react";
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
  const [explainOpen, setExplainOpen] = useState<string | null>(null);

  const items = useMemo(() => [
    { id: "fast", title: t.prepFast, explain: t.prepFastE, simple: lang === "nl" ? "Niet eten in de 6 uren voor uw afspraak. Water mag." : lang === "sw" ? "Usile kwa masaa 6 kabla ya miadi. Maji ni sawa." : lang === "de" ? "Essen Sie 6 Stunden vor dem Termin nichts. Wasser ist okay." : "Do not eat for 6 hours before. Water is fine.", icon: <Coffee className="h-7 w-7" aria-hidden /> },
    { id: "water", title: t.prepWater, explain: t.prepWaterE, simple: lang === "nl" ? "Drink één klein glas water in de ochtend." : lang === "sw" ? "Kunywa glasi moja ndogo ya maji asubuhi." : lang === "de" ? "Trinken Sie morgens ein kleines Glas Wasser." : "Drink one small glass of water in the morning.", icon: <Droplet className="h-7 w-7" aria-hidden /> },
    { id: "id", title: t.prepId, explain: t.prepIdE, simple: lang === "nl" ? "Stop uw identiteitskaart en verzekeringskaart vanavond in uw tas." : lang === "sw" ? "Weka kitambulisho na kadi ya bima kwenye mfuko wako usiku huu." : lang === "de" ? "Legen Sie Ausweis und Versicherungskarte heute Abend in Ihre Tasche." : "Put your ID card and insurance card in your bag tonight.", icon: <IdCard className="h-7 w-7" aria-hidden /> },
  ], [t, lang]);

  const total = items.length;
  const completed = Object.values(done).filter(Boolean).length;
  const remaining = total - completed;
  const pct = (completed / total) * 100;
  const allDone = completed === total;
  const nextStepId = items.find((it) => !done[it.id])?.id;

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

      {allDone && (
        <div role="status" className="mt-6 flex items-start gap-4 rounded-3xl border-2 border-success/50 bg-success/10 p-6 shadow-card">
          <span className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-success text-success-foreground">
            <PartyPopper className="h-7 w-7" aria-hidden />
          </span>
          <div className="flex-1">
            <h2 className="text-2xl font-extrabold">{t.congratsTitle}</h2>
            <p className="mt-1 text-base text-muted-foreground">{t.congratsBody}</p>
            <Button asChild size="lg" className="mt-4 h-14 rounded-2xl text-lg">
              <Link to="/dashboard">{t.goHome} <ArrowRight className="ml-2 h-5 w-5" aria-hidden /></Link>
            </Button>
          </div>
        </div>
      )}

      <ul className="mt-6 space-y-4">
        {items.map((it) => {
          const isDone = !!done[it.id];
          const isNext = it.id === nextStepId;
          return (
            <li
              key={it.id}
              className={`relative flex items-start gap-4 rounded-3xl border-2 bg-card p-5 shadow-soft transition ${
                isDone ? "border-success/50 bg-success/5" : isNext ? "border-primary ring-4 ring-primary/20" : "border-border"
              }`}
            >
              {isNext && !allDone && (
                <span className="pointer-events-none absolute -left-3 -top-3 flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground shadow-card animate-bounce">
                  <ArrowRight className="h-4 w-4" aria-hidden /> {t.nextStepHere}
                </span>
              )}
              <button onClick={() => toggle(it.id)} aria-pressed={isDone} aria-label={t.markDone} className={`mt-1 flex h-12 w-12 flex-none items-center justify-center rounded-2xl border-2 transition ${isDone ? "border-success bg-success text-success-foreground" : "border-input bg-background"}`}>
                {isDone && <Check className="h-6 w-6" aria-hidden />}
              </button>
              <div className="flex-1">
                <div className="flex items-start gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">{it.icon}</span>
                  <div>
                    <h2 className="text-xl font-bold">{it.title}</h2>
                    <p className="mt-1 text-base text-muted-foreground">{it.explain}</p>
                    {explainOpen === it.id && (
                      <div className="mt-3 rounded-2xl bg-primary-soft p-4 text-base text-foreground">
                        <Sparkles className="mr-2 inline h-5 w-5 text-primary" aria-hidden />
                        {it.simple}
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="outline" size="lg" className="h-12 gap-2 rounded-xl" onClick={() => speak(`${it.title}. ${it.explain}`)}>
                    <Volume2 className="h-5 w-5" aria-hidden /> {t.listen}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 gap-2 rounded-xl"
                    onClick={() => {
                      const opening = explainOpen === it.id ? null : it.id;
                      setExplainOpen(opening);
                      if (opening) speak(it.simple);
                    }}
                  >
                    <Sparkles className="h-5 w-5" aria-hidden /> {t.explainSimply}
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

      {remaining > 0 && !allDone && (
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

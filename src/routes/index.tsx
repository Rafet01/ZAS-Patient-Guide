import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, LifeBuoy, ShieldCheck, HeartPulse } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { usePreferences } from "@/lib/preferences";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Welcome — ZAS Patient Portal" },
      { name: "description", content: "Welcome to ZAS Patient Portal. Book appointments and get help in plain language." },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const { lang } = usePreferences();
  const t = useT(lang);
  return (
    <PageShell readAloud={t.welcomeBody}>
      <section className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-2 text-sm font-semibold text-primary">
          <ShieldCheck className="h-4 w-4" aria-hidden /> {t.safeTag}
        </span>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">{t.welcome}</h1>
        <p className="mt-4 text-xl text-muted-foreground">{t.welcomeBody}</p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          <Link to="/login" className="group flex h-auto flex-col items-center gap-3 rounded-3xl bg-primary p-8 text-primary-foreground shadow-card transition hover:scale-[1.02]">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-foreground/15">
              <Calendar className="h-9 w-9" aria-hidden />
            </span>
            <span className="text-2xl font-bold">{t.bookView}</span>
            <span className="text-base text-primary-foreground/85">{t.bookViewSub}</span>
          </Link>

          <Link to="/help" className="group flex h-auto flex-col items-center gap-3 rounded-3xl border-2 border-primary bg-card p-8 text-foreground shadow-card transition hover:bg-primary-soft">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <LifeBuoy className="h-9 w-9" aria-hidden />
            </span>
            <span className="text-2xl font-bold">{t.needHelp}</span>
            <span className="text-base text-muted-foreground">{t.needHelpSub}</span>
          </Link>
        </div>

        <div className="mt-10 inline-flex items-center gap-2 text-sm text-muted-foreground">
          <HeartPulse className="h-4 w-4 text-primary" aria-hidden /> {t.tipMic}
        </div>
      </section>
    </PageShell>
  );
}

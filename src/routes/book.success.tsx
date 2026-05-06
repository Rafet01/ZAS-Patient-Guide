import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { requireAuth } from "@/lib/auth-guards";
import { CheckCircle2, ClipboardCheck } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/book/success")({
  beforeLoad: requireAuth,
  head: () => ({ meta: [{ title: "Appointment confirmed — ZAS Patient Portal" }] }),
  component: Success,
});

function Success() {
  const { lang } = usePreferences();
  const t = useT(lang);
  return (
    <PageShell readAloud={t.successBody}>
      <div className="mx-auto max-w-2xl text-center">
        <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-success text-success-foreground shadow-card">
          <CheckCircle2 className="h-12 w-12" aria-hidden />
        </span>
        <h1 className="mt-6 text-4xl font-extrabold">{t.successTitle}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{t.successBody}</p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild size="lg" className="h-16 rounded-2xl px-8 text-lg">
            <Link to="/preparation"><ClipboardCheck className="mr-2 h-6 w-6" aria-hidden /> {t.seePrep}</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-16 rounded-2xl px-8 text-lg">
            <Link to="/dashboard">{t.backHome}</Link>
          </Button>
        </div>
      </div>
    </PageShell>
  );
}

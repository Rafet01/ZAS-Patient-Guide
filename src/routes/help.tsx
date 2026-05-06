import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Phone, MessageCircle, Users, ChevronLeft, Mail, Send } from "lucide-react";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { requireAuth } from "@/lib/auth-guards";
import { usePreferences } from "@/lib/preferences";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/help")({
  beforeLoad: requireAuth,
  head: () => ({ meta: [{ title: "Help & support — ZAS Patient Portal" }] }),
  component: HelpPage,
});

function HelpPage() {
  const [helper, setHelper] = useState("");
  const { lang } = usePreferences();
  const t = useT(lang);

  return (
    <PageShell readAloud={t.helpTitle}>
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-base font-semibold text-primary"><ChevronLeft className="h-5 w-5" aria-hidden /> {t.backHome}</Link>
      <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{t.helpTitle}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{t.helpSub}</p>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        <a href="tel:+3234433000" className="flex flex-col items-center gap-3 rounded-3xl bg-destructive p-6 text-center text-destructive-foreground shadow-card">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive-foreground/15"><Phone className="h-8 w-8" aria-hidden /></span>
          <span className="text-xl font-bold">{t.helpCall}</span>
          <span className="text-base opacity-90">03 443 30 00 · 24/7</span>
        </a>
        <Link to="/dashboard" className="flex flex-col items-center gap-3 rounded-3xl border-2 border-primary bg-card p-6 text-center shadow-soft hover:bg-primary-soft">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary"><MessageCircle className="h-8 w-8" aria-hidden /></span>
          <span className="text-xl font-bold">{t.helpChat}</span>
          <span className="text-base text-muted-foreground">{t.helpChatSub}</span>
        </Link>
        <a href="#helper" className="flex flex-col items-center gap-3 rounded-3xl border-2 border-border bg-card p-6 text-center shadow-soft hover:bg-primary-soft">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary"><Users className="h-8 w-8" aria-hidden /></span>
          <span className="text-xl font-bold">{t.helpFamily}</span>
          <span className="text-base text-muted-foreground">{t.helpFamilySub}</span>
        </a>
      </div>

      <section id="helper" className="mt-10 rounded-3xl border-2 border-border bg-card p-6 shadow-card">
        <h2 className="text-2xl font-bold">{t.addTrusted}</h2>
        <p className="mt-1 text-base text-muted-foreground">{t.addTrustedSub}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
          <div>
            <Label htmlFor="helper" className="text-base">{t.helperContact}</Label>
            <div className="relative mt-1">
              <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input
                id="helper"
                value={helper}
                onChange={(e) => setHelper(e.target.value)}
                placeholder="anna@example.com"
                className="h-14 w-full rounded-xl border border-input bg-background pl-12 pr-4 text-lg outline-none focus-visible:border-primary"
              />
            </div>
          </div>
          <Button size="lg" className="h-14 self-end rounded-xl px-6 text-base" onClick={() => { if (helper.trim()) { toast.success(t.inviteSent); setHelper(""); } }}>
            <Send className="mr-1 h-5 w-5" aria-hidden /> {t.sendInvite}
          </Button>
        </div>
      </section>
    </PageShell>
  );
}

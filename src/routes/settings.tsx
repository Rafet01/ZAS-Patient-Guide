import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { ChevronLeft } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { usePreferences, type Lang } from "@/lib/preferences";
import { useT, LANG_LABEL } from "@/lib/i18n";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings & accessibility — ZAS Patient Portal" }] }),
  component: Settings,
});

function Settings() {
  const p = usePreferences();
  const t = useT(p.lang);
  return (
    <PageShell readAloud={t.settings}>
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-base font-semibold text-primary"><ChevronLeft className="h-5 w-5" aria-hidden /> {t.backHome}</Link>
      <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{t.settings}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{t.settingsSub}</p>

      <div className="mt-6 space-y-3 rounded-3xl border-2 border-border bg-card p-3 shadow-card">
        <Row label={t.largerText} desc="" checked={p.largeText} onChange={(v) => p.set("largeText", v)} />
        <Row label={t.highContrast} desc="" checked={p.highContrast} onChange={(v) => p.set("highContrast", v)} />
        <Row label={t.readPages} desc="" checked={p.voiceAutoRead} onChange={(v) => p.set("voiceAutoRead", v)} />
        <Row label={t.simpleMode} desc="" checked={p.simpleMode} onChange={(v) => p.set("simpleMode", v)} />
      </div>

      <div className="mt-6 rounded-3xl border-2 border-border bg-card p-6 shadow-card">
        <h2 className="text-xl font-bold">{t.language}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(Object.keys(LANG_LABEL) as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => p.set("lang", l)}
              className={`h-16 rounded-2xl border-2 text-lg font-semibold transition ${p.lang === l ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-primary-soft"}`}
            >
              {LANG_LABEL[l]}
            </button>
          ))}
        </div>
      </div>
    </PageShell>
  );
}

function Row({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = label.replace(/\s/g, "");
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl p-4 hover:bg-primary-soft/40">
      <div>
        <Label htmlFor={id} className="cursor-pointer text-lg font-bold">{label}</Label>
        {desc && <p className="text-base text-muted-foreground">{desc}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} className="mt-2 scale-125" />
    </div>
  );
}

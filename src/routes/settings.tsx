import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { ChevronLeft } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { usePreferences, type Lang } from "@/lib/preferences";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings & accessibility — ZAS Patient Portal" },
      { name: "description", content: "Adjust text size, contrast, voice and language." },
    ],
  }),
  component: Settings,
});

function Settings() {
  const p = usePreferences();
  return (
    <PageShell readAloud="Settings. Adjust the page so it feels right for you.">
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-base font-semibold text-primary"><ChevronLeft className="h-5 w-5" aria-hidden /> Back to home</Link>
      <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Settings</h1>
      <p className="mt-2 text-lg text-muted-foreground">Make the portal feel right for you. We save it automatically.</p>

      <div className="mt-6 space-y-3 rounded-3xl border-2 border-border bg-card p-3 shadow-card">
        <Row label="Larger text" desc="Make all words bigger and easier to read." checked={p.largeText} onChange={(v) => p.set("largeText", v)} />
        <Row label="High contrast" desc="Use stronger colors so text stands out." checked={p.highContrast} onChange={(v) => p.set("highContrast", v)} />
        <Row label="Read pages out loud" desc="The assistant reads each page when it opens." checked={p.voiceAutoRead} onChange={(v) => p.set("voiceAutoRead", v)} />
        <Row label="Simple mode" desc="Hide advanced features. Show only what's essential." checked={p.simpleMode} onChange={(v) => p.set("simpleMode", v)} />
      </div>

      <div className="mt-6 rounded-3xl border-2 border-border bg-card p-6 shadow-card">
        <h2 className="text-xl font-bold">Language</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {(["en", "nl", "sw", "de"] as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => p.set("lang", l)}
              className={`h-16 rounded-2xl border-2 text-lg font-semibold transition ${
                p.lang === l ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-primary-soft"
              }`}
            >
              {l === "en" ? "English" : l === "nl" ? "Nederlands" : l === "sw" ? "Kiswahili" : "Deutsch"}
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
        <p className="text-base text-muted-foreground">{desc}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} className="mt-2 scale-125" />
    </div>
  );
}

import { Link, useNavigate } from "@tanstack/react-router";
import { Accessibility, Globe, HeartPulse, LogOut } from "lucide-react";
import { usePreferences, type Lang } from "@/lib/preferences";
import { LANG_LABEL, useT } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export function TopBar() {
  const p = usePreferences();
  const t = useT(p.lang);
  const auth = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2 text-primary">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-card">
            <HeartPulse className="h-6 w-6" aria-hidden />
          </span>
          <span className="truncate text-xl font-bold tracking-tight text-foreground">{t.portal}</span>
        </Link>

        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="lg" className="h-12 gap-2 rounded-xl text-base">
                <Globe className="h-5 w-5" aria-hidden />
                <span className="hidden sm:inline">{LANG_LABEL[p.lang]}</span>
                <span className="sm:hidden">{p.lang.toUpperCase()}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-56 p-2">
              {(Object.keys(LANG_LABEL) as Lang[]).map((l) => (
                <button
                  key={l}
                  onClick={() => p.set("lang", l)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-base hover:bg-accent ${
                    p.lang === l ? "font-bold text-primary" : ""
                  }`}
                >
                  {LANG_LABEL[l]}
                </button>
              ))}
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="lg" className="h-12 gap-2 rounded-xl text-base">
                <Accessibility className="h-5 w-5" aria-hidden />
                <span className="hidden sm:inline">{t.accessibility}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-72 space-y-4 p-4">
              <p className="text-sm font-semibold text-muted-foreground">{t.accessibility}</p>
              <ToggleRow id="lt" label={t.largerText} checked={p.largeText} onChange={(v) => p.set("largeText", v)} />
              <ToggleRow id="hc" label={t.highContrast} checked={p.highContrast} onChange={(v) => p.set("highContrast", v)} />
              <ToggleRow id="vr" label={t.readPages} checked={p.voiceAutoRead} onChange={(v) => p.set("voiceAutoRead", v)} />
              <ToggleRow id="sm" label={t.simpleMode} checked={p.simpleMode} onChange={(v) => p.set("simpleMode", v)} />
            </PopoverContent>
          </Popover>

          {auth.user ? (
            <Button variant="outline" size="lg" className="hidden h-12 gap-2 rounded-xl text-base md:inline-flex" onClick={async () => { await auth.signOut(); navigate({ to: "/" }); }}>
              <LogOut className="h-5 w-5" aria-hidden /> {t.signOut}
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}

function ToggleRow({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Label htmlFor={id} className="cursor-pointer text-base">{label}</Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

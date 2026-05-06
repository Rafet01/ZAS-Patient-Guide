import { Link, useNavigate } from "@tanstack/react-router";
import { Globe, HeartPulse, LogOut, Type, Contrast, Volume2, Gauge } from "lucide-react";
import { usePreferences, type Lang } from "@/lib/preferences";
import { LANG_LABEL, useT } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

export function TopBar() {
  const p = usePreferences();
  const t = useT(p.lang);
  const auth = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2 text-primary">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-card">
            <HeartPulse className="h-6 w-6" aria-hidden />
          </span>
          <span className="truncate text-xl font-bold tracking-tight text-foreground">{t.portal}</span>
        </Link>

        {/* Inline, always-visible accessibility toggles */}
        <div className="order-3 flex w-full flex-wrap items-center gap-2 sm:order-none sm:w-auto">
          <AccToggle active={p.largeText} onClick={() => p.set("largeText", !p.largeText)} icon={<Type className="h-5 w-5" aria-hidden />} label={t.largerText} />
          <AccToggle active={p.highContrast} onClick={() => p.set("highContrast", !p.highContrast)} icon={<Contrast className="h-5 w-5" aria-hidden />} label={t.highContrast} />
          <AccToggle active={p.voiceAutoRead} onClick={() => p.set("voiceAutoRead", !p.voiceAutoRead)} icon={<Volume2 className="h-5 w-5" aria-hidden />} label={t.readPages} />
          <AccToggle active={p.slowSpeech} onClick={() => p.set("slowSpeech", !p.slowSpeech)} icon={<Gauge className="h-5 w-5" aria-hidden />} label={t.slowSpeech} />
        </div>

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

function AccToggle({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-11 items-center gap-2 rounded-xl border-2 px-3 text-sm font-semibold transition ${
        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}


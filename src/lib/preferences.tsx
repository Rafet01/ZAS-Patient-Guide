import { createContext, useCallback, useContext, useEffect, type ReactNode } from "react";
import { usePortalState, type Lang, type Prefs } from "@/lib/portal-state";

interface Ctx extends Prefs {
  set: <K extends keyof Prefs>(k: K, v: Prefs[K]) => void;
  speak: (text: string) => void;
  stopSpeaking: () => void;
}

const PreferencesContext = createContext<Ctx | null>(null);

const VOICE_LANG: Record<Lang, string> = {
  en: "en-US",
  nl: "nl-NL",
  sw: "sw-KE",
  de: "de-DE",
};

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { preferences, setPreferences } = usePortalState();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("hc", preferences.highContrast);
    root.classList.toggle("lt", preferences.largeText);
    root.lang = preferences.lang;
  }, [preferences]);

  const set = useCallback(<K extends keyof Prefs>(k: K, v: Prefs[K]) => {
    setPreferences({ [k]: v } as Partial<Prefs>);
  }, [setPreferences]);

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = preferences.slowSpeech ? 0.7 : 0.95;
    u.pitch = 1;
    u.lang = VOICE_LANG[preferences.lang];
    window.speechSynthesis.speak(u);
  }, [preferences.lang, preferences.slowSpeech]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  return (
    <PreferencesContext.Provider value={{ ...preferences, set, speak, stopSpeaking }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences must be inside PreferencesProvider");
  return ctx;
}

export type { Lang };

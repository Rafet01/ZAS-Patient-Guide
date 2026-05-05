import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";

export type Lang = "en" | "nl" | "fr";

interface Prefs {
  lang: Lang;
  largeText: boolean;
  highContrast: boolean;
  voiceAutoRead: boolean;
  simpleMode: boolean;
}

interface Ctx extends Prefs {
  set: <K extends keyof Prefs>(k: K, v: Prefs[K]) => void;
  speak: (text: string) => void;
  stopSpeaking: () => void;
}

const defaultPrefs: Prefs = {
  lang: "en",
  largeText: false,
  highContrast: false,
  voiceAutoRead: false,
  simpleMode: false,
};

const PreferencesContext = createContext<Ctx | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(defaultPrefs);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("zas-prefs");
      if (raw) setPrefs({ ...defaultPrefs, ...JSON.parse(raw) });
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("zas-prefs", JSON.stringify(prefs));
    } catch {}
    const root = document.documentElement;
    root.classList.toggle("hc", prefs.highContrast);
    root.classList.toggle("lt", prefs.largeText);
    root.lang = prefs.lang;
  }, [prefs]);

  const set = useCallback(<K extends keyof Prefs>(k: K, v: Prefs[K]) => {
    setPrefs((p) => ({ ...p, [k]: v }));
  }, []);

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95;
    u.pitch = 1;
    u.lang = prefs.lang === "nl" ? "nl-NL" : prefs.lang === "fr" ? "fr-FR" : "en-US";
    window.speechSynthesis.speak(u);
  }, [prefs.lang]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  return (
    <PreferencesContext.Provider value={{ ...prefs, set, speak, stopSpeaking }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences must be inside PreferencesProvider");
  return ctx;
}

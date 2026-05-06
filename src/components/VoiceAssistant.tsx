import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Mic, Volume2, X, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { usePreferences } from "@/lib/preferences";
import { usePortalState } from "@/lib/portal-state";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { askPortalAssistant } from "@/server/assistant.functions";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

interface Turn { who: "you" | "assistant"; text: string }

const SPEECH_LANG = { en: "en-US", nl: "nl-NL", sw: "sw-KE", de: "de-DE" } as const;

export function VoiceAssistant() {
  const { speak, stopSpeaking, lang } = usePreferences();
  const { lastRoute, lastAction } = usePortalState();
  const auth = useAuth();
  const t = useT(lang);
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([
    { who: "assistant", text: "Hello, I'm your ZAS assistant. How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const recogRef = useRef<any>(null);

  useEffect(() => () => stopSpeaking(), [stopSpeaking]);

  async function respond(userText: string) {
    setTurns((current) => [...current, { who: "you", text: userText }]);

    if (!auth.user) {
      const reply = lang === "nl" ? "Log eerst in, dan kan ik uw gegevens veilig bekijken." : lang === "sw" ? "Tafadhali ingia kwanza, kisha nitaweza kuona taarifa zako kwa usalama." : lang === "de" ? "Bitte melden Sie sich zuerst an, dann kann ich Ihre Daten sicher prüfen." : "Please sign in first, then I can safely check your information.";
      setTurns((current) => [...current, { who: "assistant", text: reply }]);
      speak(reply);
      navigate({ to: "/login" });
      return;
    }

    setLoading(true);
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token ?? "";
      const result = await askPortalAssistant({ data: { text: userText, lang, route: `${location.pathname}. Last activity: ${lastAction} at ${lastRoute}`, accessToken } });
      setTurns((current) => [...current, { who: "assistant", text: result.reply }]);
      speak(result.reply);
      if (result.nextRoute) setTimeout(() => navigate({ to: result.nextRoute as any }), 900);
    } catch (error) {
      let message = "I could not reach the assistant right now. Please try again.";
      if (error instanceof Response) {
        try { const j = await error.json(); message = j?.error || j?.message || message; } catch { try { message = await error.text() || message; } catch {} }
      } else if (error instanceof Error) {
        message = error.message;
      }
      setTurns((current) => [...current, { who: "assistant", text: message }]);
      toast.error(message);
      speak(message);
    } finally {
      setLoading(false);
    }
  }

  function startListening() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      void respond("Voice input is not supported on this browser.");
      return;
    }
    const r = new SR();
    r.lang = SPEECH_LANG[lang];
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e: any) => void respond(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recogRef.current = r;
    setListening(true);
    r.start();
  }

  function send() {
    if (!input.trim() || loading) return;
    void respond(input.trim());
    setInput("");
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          data-voice-assistant
          aria-label="Open voice assistant. Listen or speak."
          className="fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-primary-foreground shadow-card transition hover:scale-105 focus-visible:scale-105 sm:bottom-5 sm:right-5 sm:px-5 sm:py-4"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/15 sm:h-10 sm:w-10">
            <Mic className="h-5 w-5" aria-hidden />
          </span>
          <span className="hidden text-base font-semibold sm:inline">{t.listenSpeak}</span>
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85vh] rounded-t-3xl">
        <SheetHeader className="text-left">
          <SheetTitle className="flex items-center gap-2 text-2xl">
            <Volume2 className="h-6 w-6 text-primary" aria-hidden /> {t.assistantTitle}
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-3 overflow-y-auto rounded-2xl bg-muted/40 p-4" style={{ maxHeight: "40vh" }}>
          {turns.map((turn, i) => (
            <div key={i} className={`flex ${turn.who === "you" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-base leading-snug ${turn.who === "you" ? "bg-primary text-primary-foreground" : "bg-card text-foreground shadow-soft"}`}>
                <span className="block text-xs font-semibold opacity-70">{turn.who === "you" ? "You" : "Assistant"}</span>
                {turn.who === "assistant" ? <ReactMarkdown>{turn.text}</ReactMarkdown> : turn.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-base text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Thinking…
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {t.suggestions.map((suggestion) => (
            <button key={suggestion} onClick={() => void respond(suggestion)} disabled={loading} className="rounded-full border border-border bg-card px-4 py-2 text-sm hover:bg-accent disabled:opacity-60">
              {suggestion}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Button type="button" size="lg" variant={listening ? "destructive" : "default"} className="h-14 gap-2 rounded-xl px-5" onClick={startListening} disabled={loading}>
            <Mic className="h-5 w-5" aria-hidden />
            {listening ? t.listening : t.speak}
          </Button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder={t.typeQuestion}
            className="h-14 min-w-0 flex-1 rounded-xl border border-input bg-card px-4 text-base outline-none focus-visible:border-primary"
            aria-label="Type your question"
          />
          <Button size="lg" className="h-14 gap-2 rounded-xl" onClick={send} disabled={loading}>
            <Send className="h-5 w-5" aria-hidden />
            <span className="sr-only">{t.send}</span>
          </Button>
        </div>

        <button onClick={() => setOpen(false)} className="sr-only">
          <X /> Close
        </button>
      </SheetContent>
    </Sheet>
  );
}

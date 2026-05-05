import { useEffect, useRef, useState } from "react";
import { Mic, Volume2, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { usePreferences } from "@/lib/preferences";
import { useNavigate } from "@tanstack/react-router";

interface Turn { who: "you" | "assistant"; text: string }

const SUGGESTIONS = [
  "Book appointment",
  "What should I do next?",
  "Explain this message",
  "Call the hospital",
];

export function VoiceAssistant() {
  const { speak, stopSpeaking } = usePreferences();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([
    { who: "assistant", text: "Hello, I'm your ZAS assistant. How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const recogRef = useRef<any>(null);

  useEffect(() => {
    return () => stopSpeaking();
  }, [stopSpeaking]);

  function respond(userText: string) {
    const lower = userText.toLowerCase();
    let reply = "I'm here to help. You can say: book appointment, what to do next, or call the hospital.";
    if (lower.includes("book") || lower.includes("appointment")) {
      reply = "Sure. Let's book your appointment. I'm taking you there now.";
      setTimeout(() => navigate({ to: "/book/department" }), 800);
    } else if (lower.includes("next") || lower.includes("do")) {
      reply = "Your next step is the preparation checklist. Open it from your dashboard.";
    } else if (lower.includes("call") || lower.includes("hospital")) {
      reply = "I will connect you to hospital support. The number is 03 443 30 00.";
    } else if (lower.includes("explain")) {
      reply = "This message asks you to stop eating after midnight, so your stomach is empty for tomorrow.";
    }
    setTurns((t) => [...t, { who: "you", text: userText }, { who: "assistant", text: reply }]);
    speak(reply);
  }

  function startListening() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      respond("Voice input is not supported on this browser.");
      return;
    }
    const r = new SR();
    r.lang = "en-US";
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e: any) => respond(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recogRef.current = r;
    setListening(true);
    r.start();
  }

  function send() {
    if (!input.trim()) return;
    respond(input.trim());
    setInput("");
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          aria-label="Open voice assistant. Listen or speak."
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-primary px-5 py-4 text-primary-foreground shadow-card transition hover:scale-105 focus-visible:scale-105"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-foreground/15">
            <Mic className="h-5 w-5" aria-hidden />
          </span>
          <span className="hidden text-base font-semibold sm:inline">Listen / Speak</span>
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85vh] rounded-t-3xl">
        <SheetHeader className="text-left">
          <SheetTitle className="flex items-center gap-2 text-2xl">
            <Volume2 className="h-6 w-6 text-primary" aria-hidden /> Your assistant
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-3 overflow-y-auto rounded-2xl bg-muted/40 p-4" style={{ maxHeight: "40vh" }}>
          {turns.map((t, i) => (
            <div key={i} className={`flex ${t.who === "you" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-base leading-snug ${
                  t.who === "you" ? "bg-primary text-primary-foreground" : "bg-card text-foreground shadow-soft"
                }`}
              >
                <span className="block text-xs font-semibold opacity-70">{t.who === "you" ? "You" : "Assistant"}</span>
                {t.text}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => respond(s)}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm hover:bg-accent"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Button
            type="button"
            size="lg"
            variant={listening ? "destructive" : "default"}
            className="h-14 gap-2 rounded-xl px-5"
            onClick={startListening}
          >
            <Mic className="h-5 w-5" aria-hidden />
            {listening ? "Listening…" : "Speak"}
          </Button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Or type your question…"
            className="h-14 flex-1 rounded-xl border border-input bg-card px-4 text-base outline-none focus-visible:border-primary"
            aria-label="Type your question"
          />
          <Button size="lg" className="h-14 gap-2 rounded-xl" onClick={send}>
            <Send className="h-5 w-5" aria-hidden />
            <span className="sr-only">Send</span>
          </Button>
        </div>

        <button onClick={() => setOpen(false)} className="sr-only">
          <X /> Close
        </button>
      </SheetContent>
    </Sheet>
  );
}

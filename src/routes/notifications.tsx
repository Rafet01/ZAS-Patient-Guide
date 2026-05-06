import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Bell, Phone, Volume2, Check, ChevronLeft } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
import { usePortalState } from "@/lib/portal-state";
import { requireAuth } from "@/lib/auth-guards";
import { useT } from "@/lib/i18n";

const NOTE_KEYS = ["n1", "n2", "n3"] as const;

export const Route = createFileRoute("/notifications")({
  beforeLoad: requireAuth,
  head: () => ({ meta: [{ title: "Messages — ZAS Patient Portal" }] }),
  component: Notifications,
});

function Notifications() {
  const { speak, lang } = usePreferences();
  const t = useT(lang);
  const { understoodNotifications: understood, setUnderstoodNotifications, recordActivity } = usePortalState();

  const NOTES_BY_LANG: Record<string, Array<{ id: string; from: string; time: string; title: string; meaning: string }>> = {
    en: [
      { id: "n1", from: "ZAS Hospital", time: "Today, 09:12", title: "Reminder: stop eating after 12:00 tonight", meaning: "An empty stomach helps the doctor look inside more clearly. Water is fine." },
      { id: "n2", from: "Dr. Janssens", time: "Yesterday", title: "Your blood test results are ready", meaning: "Everything looks normal. No need to worry." },
      { id: "n3", from: "ZAS Hospital", time: "2 days ago", title: "Don't forget your ID card on the day", meaning: "Put your ID card and insurance card in your bag the night before." },
    ],
    nl: [
      { id: "n1", from: "ZAS Ziekenhuis", time: "Vandaag, 09:12", title: "Herinnering: niet meer eten na 12:00 vanavond", meaning: "Een lege maag helpt de dokter om duidelijk te kijken. Water mag." },
      { id: "n2", from: "Dr. Janssens", time: "Gisteren", title: "Uw bloedtest resultaten zijn klaar", meaning: "Alles ziet er normaal uit. Geen reden tot zorg." },
      { id: "n3", from: "ZAS Ziekenhuis", time: "2 dagen geleden", title: "Vergeet uw identiteitskaart niet", meaning: "Leg uw identiteitskaart en verzekeringskaart de avond ervoor in uw tas." },
    ],
    sw: [
      { id: "n1", from: "Hospitali ya ZAS", time: "Leo, 09:12", title: "Ukumbusho: usile baada ya saa 6 jioni", meaning: "Tumbo tupu humsaidia daktari kuona vizuri. Maji ni sawa." },
      { id: "n2", from: "Dk. Janssens", time: "Jana", title: "Matokeo yako ya damu yako tayari", meaning: "Kila kitu kinaonekana kawaida. Hakuna haja ya wasiwasi." },
      { id: "n3", from: "Hospitali ya ZAS", time: "Siku 2 zilizopita", title: "Usisahau kitambulisho chako siku hiyo", meaning: "Weka kitambulisho na kadi ya bima kwenye mfuko wako usiku kabla." },
    ],
    de: [
      { id: "n1", from: "ZAS Krankenhaus", time: "Heute, 09:12", title: "Erinnerung: nach 12:00 Uhr heute Abend nichts essen", meaning: "Ein leerer Magen hilft dem Arzt, klar zu sehen. Wasser ist okay." },
      { id: "n2", from: "Dr. Janssens", time: "Gestern", title: "Ihre Blutwerte sind bereit", meaning: "Alles sieht normal aus. Kein Grund zur Sorge." },
      { id: "n3", from: "ZAS Krankenhaus", time: "Vor 2 Tagen", title: "Vergessen Sie Ihren Ausweis nicht", meaning: "Legen Sie Ausweis und Versicherungskarte am Abend zuvor in Ihre Tasche." },
    ],
  };
  const notes = NOTES_BY_LANG[lang] ?? NOTES_BY_LANG.en;

  return (
    <PageShell readAloud={t.msgsTitle}>
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-base font-semibold text-primary"><ChevronLeft className="h-5 w-5" aria-hidden /> {t.backHome}</Link>
      <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{t.msgsTitle}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{t.msgsSub}</p>

      <ul className="mt-6 space-y-4">
        {notes.map((n) => (
          <li key={n.id} className="rounded-3xl border-2 border-border bg-card p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Bell className="h-6 w-6" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-base font-semibold text-primary">{n.from}</span>
                  <span className="text-sm text-muted-foreground">{n.time}</span>
                </div>
                <h2 className="mt-1 text-xl font-bold">{n.title}</h2>
              </div>
            </div>

            <div className="mt-3 rounded-2xl bg-primary-soft/60 p-4">
              <p className="text-base text-foreground">{n.meaning}</p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" size="lg" className="h-12 gap-2 rounded-xl" onClick={() => speak(`${n.title}. ${n.meaning}`)}>
                <Volume2 className="h-5 w-5" aria-hidden /> {t.listen}
              </Button>
              <Button
                variant={understood[n.id] ? "default" : "outline"}
                size="lg"
                className="h-12 gap-2 rounded-xl"
                onClick={() => { setUnderstoodNotifications({ [n.id]: !understood[n.id] }); recordActivity("/notifications", `Marked notification ${n.id}`); }}
              >
                <Check className="h-5 w-5" aria-hidden /> {understood[n.id] ? t.marked : t.iUnderstand}
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 gap-2 rounded-xl">
                <a href="tel:+3234433000"><Phone className="h-5 w-5" aria-hidden /> {t.callHospital}</a>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 rounded-xl">
                <Link to="/help">{t.askAssistant}</Link>
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <p className="sr-only">{NOTE_KEYS.join(",")}</p>
    </PageShell>
  );
}

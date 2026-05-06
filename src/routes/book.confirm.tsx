import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell, StepIndicator } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin, Stethoscope, ClipboardCheck, ChevronLeft, CheckCircle2 } from "lucide-react";
import { useBooking } from "@/lib/booking";
import { useAuth } from "@/lib/auth";
import { usePortalState } from "@/lib/portal-state";
import { supabase } from "@/integrations/supabase/client";
import { requireAuth } from "@/lib/auth-guards";
import { usePreferences } from "@/lib/preferences";
import { useT } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/book/confirm")({
  beforeLoad: requireAuth,
  head: () => ({ meta: [{ title: "Confirm appointment — Book appointment" }] }),
  component: Confirm,
});

function Confirm() {
  const { draft, reset } = useBooking();
  const { user } = useAuth();
  const { recordActivity } = usePortalState();
  const { lang } = usePreferences();
  const t = useT(lang);
  const navigate = useNavigate();
  const dateStr = draft.date ? new Date(draft.date).toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "—";

  return (
    <PageShell readAloud={`${t.step(4, 4)}. ${t.confirmTitle}`}>
      <StepIndicator current={4} total={4} labels={t.stepLabels} />
      <h1 className="text-3xl font-extrabold sm:text-4xl">{t.confirmTitle}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{t.confirmSub}</p>

      <div className="mt-6 space-y-3 rounded-3xl border-2 border-primary/30 bg-card p-6 shadow-card">
        <Row icon={<Stethoscope className="h-6 w-6" aria-hidden />} label={t.typeOfCare} value={draft.department?.label ?? "—"} />
        <Row icon={<Calendar className="h-6 w-6" aria-hidden />} label={t.date} value={dateStr} />
        <Row icon={<Clock className="h-6 w-6" aria-hidden />} label={t.time} value={draft.time ?? "—"} />
        <Row icon={<MapPin className="h-6 w-6" aria-hidden />} label={t.where} value={draft.location ?? "ZAS Cadix"} />
        <Row icon={<Stethoscope className="h-6 w-6" aria-hidden />} label={t.doctor} value={draft.doctor ?? "—"} />
        <Row icon={<ClipboardCheck className="h-6 w-6" aria-hidden />} label={t.prepNeeded} value={draft.preparationNeeded ? t.yesGuide : t.no} />
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button asChild variant="outline" size="lg" className="h-16 rounded-2xl px-6 text-base">
          <Link to="/book/time"><ChevronLeft className="mr-1 h-5 w-5" aria-hidden /> {t.back}</Link>
        </Button>
        <Button
          onClick={async () => {
            if (!user || !draft.department || !draft.date || !draft.time) {
              toast.error(t.confirmTitle);
              return;
            }
            const { error } = await supabase.from("appointments").insert({
              user_id: user.id,
              department_id: draft.department.id,
              department_label: draft.department.label,
              appointment_date: draft.date.slice(0, 10),
              appointment_time: draft.time,
              doctor: draft.doctor ?? "Dr. Janssens",
              location: draft.location ?? "ZAS Cadix, Floor 3, Room 312",
              preparation_needed: draft.preparationNeeded ?? true,
            });
            if (error) { toast.error(error.message); return; }
            recordActivity("/book/confirm", "Confirmed appointment");
            reset();
            navigate({ to: "/book/success" });
          }}
          size="lg"
          className="h-16 rounded-2xl px-8 text-lg"
        >
          <CheckCircle2 className="mr-2 h-6 w-6" aria-hidden /> {t.confirmBtn}
        </Button>
      </div>
    </PageShell>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl bg-primary-soft/40 p-4">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-primary shadow-soft">{icon}</span>
      <div>
        <div className="text-sm font-semibold text-muted-foreground">{label}</div>
        <div className="text-xl font-bold">{value}</div>
      </div>
    </div>
  );
}

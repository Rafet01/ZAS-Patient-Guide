import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell, StepIndicator } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Heart, Bone, Eye, Ear, Brain, Stethoscope, Baby, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useBooking } from "@/lib/booking";
import { requireAuth } from "@/lib/auth-guards";
import { usePreferences } from "@/lib/preferences";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/book/department")({
  beforeLoad: requireAuth,
  head: () => ({
    meta: [
      { title: "Choose a department — Book appointment" },
      { name: "description", content: "Step 1 of 4. Pick the type of care you need, with friendly icons." },
    ],
  }),
  component: ChooseDepartment,
});

function ChooseDepartment() {
  const { set } = useBooking();
  const navigate = useNavigate();
  const { lang } = usePreferences();
  const t = useT(lang);
  const [q, setQ] = useState("");

  const departments = [
    { id: "cardio", label: t.deptCardio, icon: Heart },
    { id: "ortho", label: t.deptOrtho, icon: Bone },
    { id: "eye", label: t.deptEye, icon: Eye },
    { id: "ent", label: t.deptEnt, icon: Ear },
    { id: "neuro", label: t.deptNeuro, icon: Brain },
    { id: "gp", label: t.deptGp, icon: Stethoscope },
    { id: "ped", label: t.deptPed, icon: Baby },
  ];
  const filtered = departments.filter((d) => d.label.toLowerCase().includes(q.toLowerCase()));

  return (
    <PageShell readAloud={`${t.step(1, 4)}. ${t.chooseCare}`}>
      <StepIndicator current={1} total={4} labels={t.stepLabels} />
      <h1 className="text-3xl font-extrabold sm:text-4xl">{t.chooseCare}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{t.chooseCareSub}</p>

      <div className="relative mt-6">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.searchDept}
          className="h-14 w-full rounded-2xl border border-input bg-card pl-12 pr-4 text-lg outline-none focus-visible:border-primary"
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((d) => {
          const Icon = d.icon;
          return (
            <button
              key={d.id}
              onClick={() => {
                set({ department: { id: d.id, label: d.label, icon: d.id } });
                navigate({ to: "/book/date" });
              }}
              className="flex items-center gap-4 rounded-3xl border-2 border-border bg-card p-5 text-left shadow-soft transition hover:border-primary hover:bg-primary-soft"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <Icon className="h-7 w-7" aria-hidden />
              </span>
              <span className="text-xl font-semibold">{d.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-10 flex justify-between gap-3">
        <Button asChild variant="outline" size="lg" className="h-14 rounded-2xl px-6 text-base">
          <Link to="/dashboard"><ChevronLeft className="mr-1 h-5 w-5" aria-hidden /> {t.back}</Link>
        </Button>
        <Button disabled size="lg" className="h-14 rounded-2xl px-6 text-base">
          {t.next} <ChevronRight className="ml-1 h-5 w-5" aria-hidden />
        </Button>
      </div>
    </PageShell>
  );
}

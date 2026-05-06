import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell, StepIndicator } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Heart, Bone, Eye, Ear, Brain, Stethoscope, Baby, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useBooking } from "@/lib/booking";
import { requireAuth } from "@/lib/auth-guards";

const DEPARTMENTS = [
  { id: "cardio", label: "Heart (Cardiology)", icon: Heart },
  { id: "ortho", label: "Bones & joints", icon: Bone },
  { id: "eye", label: "Eyes", icon: Eye },
  { id: "ent", label: "Ear, nose & throat", icon: Ear },
  { id: "neuro", label: "Brain & nerves", icon: Brain },
  { id: "gp", label: "General doctor", icon: Stethoscope },
  { id: "ped", label: "Children", icon: Baby },
];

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
  const [q, setQ] = useState("");
  const filtered = DEPARTMENTS.filter((d) => d.label.toLowerCase().includes(q.toLowerCase()));

  return (
    <PageShell readAloud="Step 1 of 4. Choose the type of care you need.">
      <StepIndicator current={1} total={4} labels={["Type of care", "Choose a date", "Choose a time", "Confirm"]} />
      <h1 className="text-3xl font-extrabold sm:text-4xl">What kind of care do you need?</h1>
      <p className="mt-2 text-lg text-muted-foreground">Pick the picture that matches. You can always change this later.</p>

      <div className="relative mt-6">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search, for example: heart"
          className="h-14 w-full rounded-2xl border border-input bg-card pl-12 pr-4 text-lg outline-none focus-visible:border-primary"
          aria-label="Search department"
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
          <Link to="/dashboard"><ChevronLeft className="mr-1 h-5 w-5" aria-hidden /> Back</Link>
        </Button>
        <Button disabled size="lg" className="h-14 rounded-2xl px-6 text-base">
          Next <ChevronRight className="ml-1 h-5 w-5" aria-hidden />
        </Button>
      </div>
    </PageShell>
  );
}

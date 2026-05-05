import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Activity, AlertCircle, MessageSquare, Send, Users, ChevronLeft, XCircle } from "lucide-react";
import { toast } from "sonner";

const PATIENTS = [
  { name: "Marcel D.", appt: "14 May · Cardiology", prep: "1 / 3", status: "Behind" },
  { name: "Annie V.", appt: "14 May · Ophthalmology", prep: "3 / 3", status: "Ready" },
  { name: "Robert L.", appt: "15 May · Orthopedics", prep: "0 / 4", status: "Behind" },
  { name: "Greta P.", appt: "15 May · Cardiology", prep: "2 / 3", status: "Behind" },
];

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Staff dashboard — ZAS" },
      { name: "description", content: "Operational overview for hospital staff." },
    ],
  }),
  component: Admin,
});

function Admin() {
  return (
    <PageShell>
      <Link to="/" className="inline-flex items-center gap-1 text-base font-semibold text-primary"><ChevronLeft className="h-5 w-5" aria-hidden /> Patient portal</Link>
      <h1 className="mt-3 text-3xl font-extrabold">Staff dashboard</h1>
      <p className="mt-1 text-base text-muted-foreground">Operational view of preparation, usage and support.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={<AlertCircle className="h-6 w-6" aria-hidden />} label="Incomplete preparation" value="23" tone="warning" />
        <Kpi icon={<Activity className="h-6 w-6" aria-hidden />} label="Active patients today" value="412" tone="primary" />
        <Kpi icon={<MessageSquare className="h-6 w-6" aria-hidden />} label="Open support requests" value="7" tone="primary" />
        <Kpi icon={<XCircle className="h-6 w-6" aria-hidden />} label="Abandoned bookings (24h)" value="11" tone="destructive" />
      </div>

      <section className="mt-8 rounded-3xl border border-border bg-card p-6 shadow-card">
        <header className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Patients with incomplete preparation</h2>
          <Button size="lg" className="h-12 gap-2 rounded-xl" onClick={() => toast.success("Reminder SMS sent to 23 patients.")}>
            <Send className="h-5 w-5" aria-hidden /> Send reminder SMS to all
          </Button>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead className="text-sm uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-3">Patient</th>
                <th className="px-3 py-3">Appointment</th>
                <th className="px-3 py-3">Preparation</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {PATIENTS.map((p, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="px-3 py-4 font-semibold">{p.name}</td>
                  <td className="px-3 py-4">{p.appt}</td>
                  <td className="px-3 py-4">{p.prep}</td>
                  <td className="px-3 py-4">
                    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${
                      p.status === "Ready" ? "bg-success/15 text-success" : "bg-warning/20 text-warning-foreground"
                    }`}>{p.status}</span>
                  </td>
                  <td className="px-3 py-4 text-right">
                    <Button size="sm" variant="outline" onClick={() => toast.success(`Reminder sent to ${p.name}.`)}>Send SMS</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-card">
          <h2 className="flex items-center gap-2 text-xl font-bold"><Activity className="h-6 w-6 text-primary" aria-hidden /> Portal usage (7 days)</h2>
          <div className="mt-4 flex h-40 items-end gap-2">
            {[42, 55, 48, 60, 70, 65, 78].map((v, i) => (
              <div key={i} className="flex-1 rounded-t-xl bg-primary/80" style={{ height: `${v}%` }} title={`${v}%`} />
            ))}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Daily logins, last 7 days</p>
        </div>
        <div className="rounded-3xl border border-border bg-card p-6 shadow-card">
          <h2 className="flex items-center gap-2 text-xl font-bold"><Users className="h-6 w-6 text-primary" aria-hidden /> Support requests</h2>
          <ul className="mt-3 space-y-2 text-base">
            <li className="rounded-xl bg-primary-soft/40 p-3">Marcel D. — "I don't understand the prep steps" · 12 min ago</li>
            <li className="rounded-xl bg-primary-soft/40 p-3">Annie V. — "Need to reschedule" · 1 h ago</li>
            <li className="rounded-xl bg-primary-soft/40 p-3">Greta P. — "How do I add my daughter?" · 3 h ago</li>
          </ul>
        </div>
      </section>
    </PageShell>
  );
}

function Kpi({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: "primary" | "warning" | "destructive" }) {
  const cls = tone === "warning" ? "bg-warning/15 text-warning-foreground" : tone === "destructive" ? "bg-destructive/10 text-destructive" : "bg-primary-soft text-primary";
  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
      <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${cls}`}>{icon}</div>
      <div className="mt-3 text-3xl font-extrabold">{value}</div>
      <div className="text-sm font-semibold text-muted-foreground">{label}</div>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Phone, MessageCircle, Users, ChevronLeft, Mail, Send } from "lucide-react";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { requireAuth } from "@/lib/auth-guards";

export const Route = createFileRoute("/help")({
  beforeLoad: requireAuth,
  head: () => ({
    meta: [
      { title: "Help & support — ZAS Patient Portal" },
      { name: "description", content: "Three easy ways to get help: call us, chat with the assistant, or invite a family member." },
    ],
  }),
  component: HelpPage,
});

function HelpPage() {
  const [helper, setHelper] = useState("");
  return (
    <PageShell readAloud="Help and support. You can call us, chat with your assistant, or invite a family member.">
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-base font-semibold text-primary"><ChevronLeft className="h-5 w-5" aria-hidden /> Back to home</Link>
      <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">How can we help, Marcel?</h1>
      <p className="mt-2 text-lg text-muted-foreground">Pick what feels easiest. There is no wrong choice.</p>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        <a href="tel:+3234433000" className="flex flex-col items-center gap-3 rounded-3xl bg-destructive p-6 text-center text-destructive-foreground shadow-card">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive-foreground/15"><Phone className="h-8 w-8" aria-hidden /></span>
          <span className="text-xl font-bold">Call support</span>
          <span className="text-base opacity-90">03 443 30 00 · 24/7</span>
        </a>
        <Link to="/dashboard" className="flex flex-col items-center gap-3 rounded-3xl border-2 border-primary bg-card p-6 text-center shadow-soft hover:bg-primary-soft">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary"><MessageCircle className="h-8 w-8" aria-hidden /></span>
          <span className="text-xl font-bold">Chat with assistant</span>
          <span className="text-base text-muted-foreground">Press the green button to speak or type</span>
        </Link>
        <a href="#helper" className="flex flex-col items-center gap-3 rounded-3xl border-2 border-border bg-card p-6 text-center shadow-soft hover:bg-primary-soft">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary"><Users className="h-8 w-8" aria-hidden /></span>
          <span className="text-xl font-bold">Ask a family member</span>
          <span className="text-base text-muted-foreground">Invite someone you trust</span>
        </a>
      </div>

      <section id="helper" className="mt-10 rounded-3xl border-2 border-border bg-card p-6 shadow-card">
        <h2 className="text-2xl font-bold">Add a trusted helper</h2>
        <p className="mt-1 text-base text-muted-foreground">Your daughter, son or a friend can help manage your appointments and preparation. They will only see what you allow.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
          <div>
            <Label htmlFor="helper" className="text-base">Their phone number or email</Label>
            <div className="relative mt-1">
              <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input
                id="helper"
                value={helper}
                onChange={(e) => setHelper(e.target.value)}
                placeholder="anna@example.com or +32 …"
                className="h-14 w-full rounded-xl border border-input bg-background pl-12 pr-4 text-lg outline-none focus-visible:border-primary"
              />
            </div>
          </div>
          <Button
            size="lg"
            className="h-14 self-end rounded-xl px-6 text-base"
            onClick={() => { if (helper.trim()) { toast.success("Invitation sent. They will receive a friendly message."); setHelper(""); } }}
          >
            <Send className="mr-1 h-5 w-5" aria-hidden /> Send invite
          </Button>
        </div>
      </section>
    </PageShell>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Reset password — ZAS Patient Portal" }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8 || !/\d/.test(password)) {
      setError("Use at least 8 characters and one number.");
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    toast.success("Password changed. You are signed in.");
    navigate({ to: "/dashboard" });
  }

  return (
    <PageShell readAloud="Choose a new password.">
      <form onSubmit={submit} className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-6 shadow-card">
        <h1 className="text-3xl font-extrabold">Choose a new password</h1>
        <p className="mt-2 text-lg text-muted-foreground">Make it safe, but something you can remember.</p>
        <div className="mt-6">
          <Label htmlFor="password" className="text-base">New password</Label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 h-14 w-full rounded-xl border border-input bg-background px-4 text-lg outline-none focus-visible:border-primary" />
        </div>
        {error && <p role="alert" className="mt-4 rounded-lg bg-destructive/10 p-3 text-base text-destructive">{error}</p>}
        <Button type="submit" disabled={busy} size="lg" className="mt-6 h-14 w-full rounded-2xl text-lg">Save new password</Button>
      </form>
    </PageShell>
  );
}

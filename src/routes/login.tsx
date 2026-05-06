import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Mail, HelpCircle, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — ZAS Patient Portal" },
      { name: "description", content: "Sign in safely with email and password or Google." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [showPwd, setShowPwd] = useState(false);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [pwd, setPwd] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submitEmail(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (pwd.length < 8 || !/\d/.test(pwd)) {
      setError("Use at least 8 characters and one number. Example: Marcel2026");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signin") {
        await auth.signInWithEmail(email, pwd);
        navigate({ to: "/dashboard" });
      } else {
        const msg = await auth.signUpWithEmail(email, pwd, displayName || "Patient");
        setMessage(msg);
        toast.success(msg);
        if (msg.startsWith("You are")) navigate({ to: "/dashboard" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function forgotPassword() {
    if (!email) {
      setError("Please type your email first, then press Forgot password.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await auth.resetPassword(email);
      setMessage("Check your email for a safe password reset link.");
      toast.success("Password reset email sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send reset email.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageShell readAloud="Sign in with your email and password, or use Google sign in.">
      <div className="mx-auto max-w-xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Sign in safely</h1>
        <p className="mt-2 text-lg text-muted-foreground">Your information is protected. Choose the option that feels easiest.</p>

        <Tabs value={mode} onValueChange={(v) => setMode(v as "signin" | "signup")} className="mt-8">
          <TabsList className="grid h-auto w-full grid-cols-2 gap-2 rounded-2xl bg-muted p-2">
            <TabsTrigger value="signin" className="h-14 rounded-xl text-base data-[state=active]:bg-card data-[state=active]:shadow-soft">Sign in</TabsTrigger>
            <TabsTrigger value="signup" className="h-14 rounded-xl text-base data-[state=active]:bg-card data-[state=active]:shadow-soft">Create account</TabsTrigger>
          </TabsList>

          <TabsContent value={mode} className="mt-6 space-y-4 rounded-3xl border border-border bg-card p-6 shadow-card">
            <Button size="lg" variant="outline" className="h-14 w-full gap-2 rounded-2xl text-lg" disabled={busy} onClick={() => void auth.signInWithGoogle()}>
              <ShieldCheck className="h-5 w-5" aria-hidden /> Continue with Google
            </Button>

            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span className="h-px flex-1 bg-border" /> or use email <span className="h-px flex-1 bg-border" />
            </div>

            <form onSubmit={submitEmail} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <Label htmlFor="name" className="text-base">Your name</Label>
                  <input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Marcel" className="mt-1 h-14 w-full rounded-xl border border-input bg-background px-4 text-lg outline-none focus-visible:border-primary" />
                </div>
              )}
              <div>
                <Label htmlFor="email" className="text-base">Your email</Label>
                <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" required placeholder="marcel@example.com" className="mt-1 h-14 w-full rounded-xl border border-input bg-background px-4 text-lg outline-none focus-visible:border-primary" />
              </div>
              <div>
                <Label htmlFor="pwd" className="text-base">Password</Label>
                <div className="relative mt-1">
                  <input id="pwd" value={pwd} onChange={(e) => { setPwd(e.target.value); setError(null); }} type={showPwd ? "text" : "password"} required className="h-14 w-full rounded-xl border border-input bg-background px-4 pr-28 text-lg outline-none focus-visible:border-primary" />
                  <button type="button" onClick={() => setShowPwd((s) => !s)} className="absolute right-2 top-1/2 flex h-10 -translate-y-1/2 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary-soft">
                    {showPwd ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
                    {showPwd ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              {error && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-base text-destructive">{error}</p>}
              {message && <p role="status" className="rounded-lg bg-success/10 p-3 text-base text-success">{message}</p>}
              {mode === "signin" && <button type="button" onClick={forgotPassword} className="font-semibold text-primary underline-offset-4 hover:underline">Forgot password</button>}
              <Button type="submit" size="lg" disabled={busy} className="h-14 w-full gap-2 rounded-2xl text-lg">
                <Mail className="h-5 w-5" aria-hidden /> {mode === "signin" ? "Sign in" : "Create account"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <Link to="/help" className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-border bg-card p-4 text-base font-semibold text-primary shadow-soft hover:bg-primary-soft">
          <HelpCircle className="h-5 w-5" aria-hidden /> Need help logging in?
        </Link>
      </div>
    </PageShell>
  );
}

import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, HelpCircle, ShieldCheck, User as UserIcon, CalendarDays, Lock, Mail } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { usePreferences } from "@/lib/preferences";
import { useT } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — ZAS Patient Portal" },
      { name: "description", content: "Simple sign in for older adults — full name, birthday, and password." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const { lang } = usePreferences();
  const t = useT(lang);

  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [showPwd, setShowPwd] = useState(false);
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [pwd, setPwd] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !dob || pwd.length < 6) {
      setError(t.passwordHint);
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        await auth.signUpSimple({ fullName: fullName.trim(), dateOfBirth: dob, password: pwd, email: email.trim() || undefined });
        toast.success(t.successTitle);
      } else {
        await auth.signInSimple({ fullName: fullName.trim(), dateOfBirth: dob, password: pwd });
      }
      navigate({ to: "/dashboard" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not continue. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageShell readAloud={t.loginIntro}>
      <div className="mx-auto max-w-xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-2 text-sm font-semibold text-primary">
          <ShieldCheck className="h-4 w-4" aria-hidden /> {t.safeTag}
        </div>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{t.loginTitle}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{t.loginIntro}</p>

        <Tabs value={mode} onValueChange={(v) => setMode(v as "signin" | "signup")} className="mt-8">
          <TabsList className="grid h-auto w-full grid-cols-2 gap-2 rounded-2xl bg-muted p-2">
            <TabsTrigger value="signup" className="h-14 rounded-xl text-base data-[state=active]:bg-card data-[state=active]:shadow-soft">
              {t.switchToSignup}
            </TabsTrigger>
            <TabsTrigger value="signin" className="h-14 rounded-xl text-base data-[state=active]:bg-card data-[state=active]:shadow-soft">
              {t.switchToSignin}
            </TabsTrigger>
          </TabsList>

          <TabsContent value={mode} className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-card">
            <form onSubmit={submit} className="space-y-5">
              <div>
                <Label htmlFor="name" className="text-base font-semibold">{t.fullName}</Label>
                <p className="text-sm text-muted-foreground">{t.fullNameHint}</p>
                <div className="relative mt-2">
                  <UserIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
                  <input
                    id="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoComplete="name"
                    required
                    className="h-14 w-full rounded-xl border border-input bg-background pl-12 pr-4 text-lg outline-none focus-visible:border-primary"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="dob" className="text-base font-semibold">{t.dob}</Label>
                <div className="relative mt-2">
                  <CalendarDays className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
                  <input
                    id="dob"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    type="date"
                    required
                    max={new Date().toISOString().slice(0, 10)}
                    className="h-14 w-full rounded-xl border border-input bg-background pl-12 pr-4 text-lg outline-none focus-visible:border-primary"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="pwd" className="text-base font-semibold">{t.password}</Label>
                <p className="text-sm text-muted-foreground">{t.passwordHint}</p>
                <div className="relative mt-2">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
                  <input
                    id="pwd"
                    value={pwd}
                    onChange={(e) => setPwd(e.target.value)}
                    type={showPwd ? "text" : "password"}
                    required
                    minLength={6}
                    className="h-14 w-full rounded-xl border border-input bg-background pl-12 pr-28 text-lg outline-none focus-visible:border-primary"
                  />
                  <button type="button" onClick={() => setShowPwd((s) => !s)} className="absolute right-2 top-1/2 flex h-10 -translate-y-1/2 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary-soft">
                    {showPwd ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
                    {showPwd ? t.hidePwd : t.showPwd}
                  </button>
                </div>
              </div>

              {mode === "signup" && (
                <div>
                  <Label htmlFor="email" className="text-base font-semibold">{t.emailOptional}</Label>
                  <p className="text-sm text-muted-foreground">{t.emailOptionalHint}</p>
                  <div className="relative mt-2">
                    <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
                    <input
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      type="email"
                      autoComplete="email"
                      className="h-14 w-full rounded-xl border border-input bg-background pl-12 pr-4 text-lg outline-none focus-visible:border-primary"
                    />
                  </div>
                </div>
              )}

              {error && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-base text-destructive">{error}</p>}

              <Button type="submit" size="lg" disabled={busy} className="h-16 w-full gap-2 rounded-2xl text-lg">
                <ShieldCheck className="h-5 w-5" aria-hidden /> {mode === "signup" ? t.createAccount : t.signInButton}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <Link to="/help" className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-border bg-card p-4 text-base font-semibold text-primary shadow-soft hover:bg-primary-soft">
          <HelpCircle className="h-5 w-5" aria-hidden /> {t.helpLogin}
        </Link>
      </div>
    </PageShell>
  );
}

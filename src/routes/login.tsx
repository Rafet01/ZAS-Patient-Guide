import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, IdCard, Mail, MessageSquare, HelpCircle } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — ZAS Patient Portal" },
      { name: "description", content: "Sign in safely with eID, an SMS code, or your email and password." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [pwd, setPwd] = useState("");
  const [pwdError, setPwdError] = useState<string | null>(null);

  function submitEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!/\d/.test(pwd)) {
      setPwdError("Your password must include at least one number. Example: Marcel2026");
      return;
    }
    navigate({ to: "/dashboard" });
  }

  return (
    <PageShell readAloud="Sign in. Choose one of three easy ways: with your eID card, with a code by text message, or with your email and password.">
      <div className="mx-auto max-w-xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Sign in</h1>
        <p className="mt-2 text-lg text-muted-foreground">Choose the way that feels easiest for you.</p>

        <Tabs defaultValue="eid" className="mt-8">
          <TabsList className="grid h-auto w-full grid-cols-3 gap-2 rounded-2xl bg-muted p-2">
            <TabsTrigger value="eid" className="h-14 gap-2 rounded-xl text-base data-[state=active]:bg-card data-[state=active]:shadow-soft">
              <IdCard className="h-5 w-5" aria-hidden />
              <span className="hidden sm:inline">eID</span>
            </TabsTrigger>
            <TabsTrigger value="sms" className="h-14 gap-2 rounded-xl text-base data-[state=active]:bg-card data-[state=active]:shadow-soft">
              <MessageSquare className="h-5 w-5" aria-hidden />
              <span className="hidden sm:inline">SMS code</span>
            </TabsTrigger>
            <TabsTrigger value="email" className="h-14 gap-2 rounded-xl text-base data-[state=active]:bg-card data-[state=active]:shadow-soft">
              <Mail className="h-5 w-5" aria-hidden />
              <span className="hidden sm:inline">Email</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="eid" className="mt-6 space-y-4 rounded-3xl border border-border bg-card p-6 shadow-card">
            <h2 className="text-xl font-bold">Sign in with your eID</h2>
            <p className="text-base text-muted-foreground">Insert your eID card into the reader. We will do the rest.</p>
            <Button size="lg" className="h-14 w-full rounded-2xl text-lg" onClick={() => navigate({ to: "/dashboard" })}>
              Connect my eID
            </Button>
          </TabsContent>

          <TabsContent value="sms" className="mt-6 space-y-4 rounded-3xl border border-border bg-card p-6 shadow-card">
            <h2 className="text-xl font-bold">Get a code by text message</h2>
            <Label htmlFor="phone" className="text-base">Your phone number</Label>
            <input id="phone" type="tel" placeholder="+32 470 12 34 56" className="h-14 w-full rounded-xl border border-input bg-background px-4 text-lg outline-none focus-visible:border-primary" />
            <Button size="lg" className="h-14 w-full rounded-2xl text-lg" onClick={() => navigate({ to: "/dashboard" })}>
              Send me a code
            </Button>
          </TabsContent>

          <TabsContent value="email" className="mt-6 space-y-4 rounded-3xl border border-border bg-card p-6 shadow-card">
            <form onSubmit={submitEmail} className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-base">Your email</Label>
                <input id="email" type="email" autoComplete="email" placeholder="marcel@example.com" className="mt-1 h-14 w-full rounded-xl border border-input bg-background px-4 text-lg outline-none focus-visible:border-primary" />
              </div>
              <div>
                <Label htmlFor="pwd" className="text-base">Password</Label>
                <div className="relative mt-1">
                  <input
                    id="pwd"
                    value={pwd}
                    onChange={(e) => { setPwd(e.target.value); setPwdError(null); }}
                    type={showPwd ? "text" : "password"}
                    className="h-14 w-full rounded-xl border border-input bg-background px-4 pr-32 text-lg outline-none focus-visible:border-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => !s)}
                    className="absolute right-2 top-1/2 flex h-10 -translate-y-1/2 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary-soft"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
                    {showPwd ? "Hide" : "Show"} password
                  </button>
                </div>
                {pwdError && (
                  <p role="alert" className="mt-2 rounded-lg bg-destructive/10 p-3 text-base text-destructive">
                    {pwdError}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-base">
                <button type="button" className="font-semibold text-primary underline-offset-4 hover:underline">Forgot password</button>
              </div>
              <Button type="submit" size="lg" className="h-14 w-full rounded-2xl text-lg">Sign in</Button>
            </form>
          </TabsContent>
        </Tabs>

        <Link
          to="/help"
          className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-border bg-card p-4 text-base font-semibold text-primary shadow-soft hover:bg-primary-soft"
        >
          <HelpCircle className="h-5 w-5" aria-hidden />
          Need help logging in?
        </Link>
      </div>
    </PageShell>
  );
}

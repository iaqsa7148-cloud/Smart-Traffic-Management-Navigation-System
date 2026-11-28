import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Eye, EyeOff, Loader2, ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import authVisual from "@/assets/auth-visual.jpg";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

type Mode = "signin" | "signup";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: Mode | undefined; redirect?: string | undefined } => ({
    mode: s["mode"] === "signup" ? "signup" : s["mode"] === "signin" ? "signin" : undefined,
    redirect: typeof s["redirect"] === "string" ? s["redirect"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in or Create Account — Smart Traffic Management & Navigation System" },
      {
        name: "description",
        content: "Access the traffic control center: sign in, create an account, or continue as a guest.",
      },
      { property: "og:title", content: "Sign in — Smart Traffic Management & Navigation System" },
      { property: "og:description", content: "Sign in, create an account or explore as a guest." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(255),
  password: z.string().min(1, "Enter your password"),
});

const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
    email: z.string().trim().email("Enter a valid email address").max(255),
    password: z.string().min(8, "Password must be at least 8 characters").max(72),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match", path: ["confirm"] });

function safeRedirect(r?: string) {
  return r && r.startsWith("/") && !r.startsWith("//") && !r.startsWith("/auth") ? r : "/dashboard";
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>(search.mode ?? "signin");
  const [busy, setBusy] = useState<null | "form" | "guest" | "google">(null);
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [values, setValues] = useState({ name: "", email: "", password: "", confirm: "" });
  const target = safeRedirect(search.redirect);

  useEffect(() => {
    if (search.mode) setMode(search.mode);
  }, [search.mode]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: target, replace: true });
    });
  }, [navigate, target]);

  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [k]: e.target.value }));

  function switchMode(m: Mode) {
    setMode(m);
    setErrors({});
    setFormError(null);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setFormError(null);
    const parsed = mode === "signin" ? signInSchema.safeParse(values) : signUpSchema.safeParse(values);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) errs[String(issue.path[0])] ??= issue.message;
      setErrors(errs);
      return;
    }
    setBusy("form");
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: values.email.trim(),
          password: values.password,
        });
        if (error) {
          if (/invalid login credentials/i.test(error.message)) {
            setFormError(
              "No account matches this email and password. If you're new here, please create an account first.",
            );
          } else if (/email not confirmed/i.test(error.message)) {
            setFormError("Please confirm your email address before signing in.");
          } else {
            setFormError(error.message);
          }
          return;
        }
        toast.success("Welcome back! Control center unlocked.");
        navigate({ to: target, replace: true });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: values.email.trim(),
          password: values.password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth`,
            data: { display_name: values.name.trim() },
          },
        });
        if (error) {
          setFormError(
            /already registered|already exists/i.test(error.message)
              ? "An account with this email already exists. Please sign in instead."
              : error.message,
          );
          return;
        }
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          setFormError("An account with this email already exists. Please sign in instead.");
          return;
        }
        if (data.session) {
          toast.success(`Account created. Welcome, ${values.name.trim()}!`);
          navigate({ to: target, replace: true });
        } else {
          toast.success("Account created! Check your email to confirm, then sign in.");
          switchMode("signin");
        }
      }
    } finally {
      setBusy(null);
    }
  }

  async function guest() {
    setBusy("guest");
    setFormError(null);
    const { error } = await supabase.auth.signInAnonymously();
    setBusy(null);
    if (error) {
      setFormError(`Guest access is unavailable right now: ${error.message}`);
      return;
    }
    toast.success("You're exploring as a guest.");
    navigate({ to: target, replace: true });
  }

  async function google() {
    setBusy("google");
    setFormError(null);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) {
      setBusy(null);
      setFormError("Google sign-in didn't complete. Please try again.");
      return;
    }
    if (result.redirected) return;
    setBusy(null);
    navigate({ to: target, replace: true });
  }

  const fieldError = (k: string) =>
    errors[k] ? <p className="mt-1.5 text-xs text-destructive">{errors[k]}</p> : null;

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_1fr]">
      {/* Visual side */}
      <div className="relative hidden overflow-hidden lg:block">
        <img src={authVisual} alt="Traffic control room with holographic city map" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute inset-x-0 top-0 h-40 animate-scan bg-gradient-to-b from-transparent via-primary/10 to-transparent" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Logo />
          <div className="max-w-md animate-fade-up">
            <p className="eyebrow">Secure operator access</p>
            <h2 className="mt-3 font-display text-4xl font-bold leading-tight text-foreground">
              Every route. Every signal. <span className="text-gradient">One control center.</span>
            </h2>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                ["19", "Intersections"],
                ["36", "Road links"],
                ["3", "Path algorithms"],
              ].map(([v, l]) => (
                <div key={l} className="panel p-3">
                  <p className="font-display text-2xl font-bold text-foreground">{v}</p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="grid-bg flex flex-col">
        <div className="flex items-center justify-between p-5 sm:p-8">
          <div className="lg:hidden"><Logo /></div>
          <Link to="/" className="ml-auto inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-md animate-fade-up">
            <div className="mb-6 flex rounded-xl border border-border bg-surface/70 p-1">
              {(["signin", "signup"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => switchMode(m)}
                  className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-all ${
                    mode === m ? "bg-gradient-primary text-primary-foreground glow" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m === "signin" ? "Sign in" : "Create account"}
                </button>
              ))}
            </div>

            <h1 className="font-display text-3xl font-bold text-foreground">
              {mode === "signin" ? "Welcome back, operator" : "Create your account"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {mode === "signin"
                ? "Sign in with the email and password you registered with."
                : "Join the network to save routes and personalise your control center."}
            </p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
              {mode === "signup" && (
                <div>
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" autoComplete="name" value={values.name} onChange={set("name")} placeholder="Ayesha Khan" className="mt-1.5 h-11 bg-surface/70" />
                  {fieldError("name")}
                </div>
              )}
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" value={values.email} onChange={set("email")} placeholder="you@example.com" className="mt-1.5 h-11 bg-surface/70" />
                {fieldError("email")}
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="password"
                    type={showPw ? "text" : "password"}
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    value={values.password}
                    onChange={set("password")}
                    placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
                    className="h-11 bg-surface/70 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
                    aria-label={showPw ? "Hide password" : "Show password"}
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldError("password")}
              </div>
              {mode === "signup" && (
                <div>
                  <Label htmlFor="confirm">Confirm password</Label>
                  <Input id="confirm" type={showPw ? "text" : "password"} autoComplete="new-password" value={values.confirm} onChange={set("confirm")} placeholder="Repeat password" className="mt-1.5 h-11 bg-surface/70" />
                  {fieldError("confirm")}
                </div>
              )}

              {formError && (
                <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                  {formError}
                  {mode === "signin" && /create an account/.test(formError) && (
                    <button type="button" onClick={() => switchMode("signup")} className="ml-1 font-semibold underline underline-offset-2">
                      Sign up now
                    </button>
                  )}
                </div>
              )}

              <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy !== null}>
                {busy === "form" && <Loader2 className="animate-spin" />}
                {mode === "signin" ? "Sign in" : "Create account"}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
            </div>

            <div className="grid gap-3">
              <Button type="button" variant="google" size="xl" className="w-full" onClick={google} disabled={busy !== null}>
                {busy === "google" ? <Loader2 className="animate-spin" /> : <GoogleIcon />}
                Continue with Google
              </Button>
              <Button type="button" variant="glass" size="xl" className="w-full" onClick={guest} disabled={busy !== null}>
                {busy === "guest" ? <Loader2 className="animate-spin" /> : <UserRound />}
                Continue as Guest
              </Button>
            </div>

            <p className="mt-6 flex items-start gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-signal-green" />
              Guest sessions can explore every module. Create an account to keep your name and saved routes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

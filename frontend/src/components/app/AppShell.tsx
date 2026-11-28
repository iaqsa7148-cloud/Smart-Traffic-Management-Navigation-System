import { Link, useNavigate, useRouteContext } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  BarChart3,
  Binary,
  LayoutDashboard,
  LogOut,
  Navigation,
  TrafficCone,
  UserRound,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/use-profile";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/navigation", label: "Route Planner", icon: Navigation },
  { to: "/signals", label: "Signal Control", icon: TrafficCone },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/algorithms", label: "DSA Explorer", icon: Binary },
  { to: "/profile", label: "Profile", icon: UserRound },
] as const;

function Clock() {
  const [time, setTime] = useState<string>("");
  useEffect(() => {
    const tick = () =>
      setTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="font-mono text-xs tabular-nums text-muted-foreground">{time}</span>;
}

export function useCurrentUser() {
  const { user } = useRouteContext({ from: "/_authenticated" });
  const { data: profile } = useProfile(user.id);
  const isGuest = user.is_anonymous ?? profile?.is_guest ?? false;
  const name = profile?.display_name ?? (isGuest ? "Guest" : user.email?.split("@")[0] ?? "Commuter");
  return { user, profile, isGuest, name };
}

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { name, isGuest } = useCurrentUser();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { mode: "signin" }, replace: true });
  }

  return (
    <div className="grid-bg min-h-screen bg-background lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-sidebar-border bg-sidebar/90 px-4 py-5 backdrop-blur-xl lg:flex">
        <Logo />
        <div className="mt-6 rounded-lg border border-border bg-surface/70 px-3 py-2">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-signal-green">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal-green opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-signal-green" />
            </span>
            System online
          </div>
        </div>
        <nav className="mt-6 flex flex-1 flex-col gap-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/70 transition-all hover:bg-sidebar-accent hover:text-sidebar-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-primary data-[status=active]:shadow-[inset_2px_0_0_var(--primary)]"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="rounded-xl border border-border bg-surface/70 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-primary font-display text-sm font-bold text-primary-foreground">
              {name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{name}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {isGuest ? "Guest session" : "Operator"}
              </p>
            </div>
          </div>
          <Button variant="glass" size="sm" className="mt-3 w-full" onClick={signOut}>
            <LogOut /> Sign out
          </Button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-40 border-b border-border bg-background/75 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <Logo compact />
            </div>
            <div className="hidden min-w-0 lg:block">
              <h1 className="truncate font-display text-lg font-semibold text-foreground">{title}</h1>
            </div>
            <div className="flex items-center gap-3">
              <Activity className="h-4 w-4 text-primary" />
              <Clock />
              {isGuest && (
                <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                  Guest
                </span>
              )}
              <Button variant="ghost" size="icon" className="lg:hidden" onClick={signOut} aria-label="Sign out">
                <LogOut />
              </Button>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto border-t border-border px-3 py-2 lg:hidden">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs text-muted-foreground data-[status=active]:bg-surface-raised data-[status=active]:text-primary"
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="px-4 py-6 sm:px-8 sm:py-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
              {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  tone?: "primary" | "green" | "amber" | "red";
}) {
  const toneClass = {
    primary: "text-primary bg-primary/10 border-primary/30",
    green: "text-signal-green bg-signal-green/10 border-signal-green/30",
    amber: "text-signal-amber bg-signal-amber/10 border-signal-amber/30",
    red: "text-signal-red bg-signal-red/10 border-signal-red/30",
  }[tone];
  return (
    <div className="panel p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
        {Icon && (
          <span className={`flex h-8 w-8 items-center justify-center rounded-lg border ${toneClass}`}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-bold tabular-nums text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Panel({
  title,
  eyebrow,
  actions,
  children,
  className = "",
}: {
  title?: string;
  eyebrow?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel p-5 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {title && <h3 className="mt-1 font-display text-lg font-semibold text-foreground">{title}</h3>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

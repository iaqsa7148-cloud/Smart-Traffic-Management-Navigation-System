import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";

const links = [
  { to: "/", label: "Overview" },
  { to: "/features", label: "Features" },
  { to: "/about", label: "About Project" },
] as const;

export function PublicNav() {
  const { session } = useSession();
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: true }}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-primary"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {session ? (
            <Button asChild variant="hero" size="sm">
              <Link to="/dashboard">
                Open Dashboard <ArrowRight />
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/auth" search={{ mode: "signin" }}>Sign in</Link>
              </Button>
              <Button asChild variant="hero" size="sm">
                <Link to="/auth" search={{ mode: "signup" }}>
                  Get started <ArrowRight />
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto border-t border-border px-4 py-2 md:hidden">
        {links.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            activeOptions={{ exact: true }}
            className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs text-muted-foreground data-[status=active]:bg-surface-raised data-[status=active]:text-primary"
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

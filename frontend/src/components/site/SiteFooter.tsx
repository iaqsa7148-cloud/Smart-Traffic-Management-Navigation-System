import { Link } from "@tanstack/react-router";

import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            A data structures &amp; algorithms project that models a city as a weighted graph to
            find optimal routes and keep traffic flowing with adaptive signals.
          </p>
        </div>
        <div>
          <p className="eyebrow">Explore</p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-foreground">Overview</Link></li>
            <li><Link to="/features" className="hover:text-foreground">Features</Link></li>
            <li><Link to="/about" className="hover:text-foreground">About Project</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">Access</p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/auth" search={{ mode: "signin" }} className="hover:text-foreground">Sign in</Link></li>
            <li><Link to="/auth" search={{ mode: "signup" }} className="hover:text-foreground">Create account</Link></li>
            <li><Link to="/dashboard" className="hover:text-foreground">Control center</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center font-mono text-xs text-muted-foreground">
        © 2026 Smart Traffic Management &amp; Navigation System · Built with Graphs, Heaps, Queues &amp; Tries
      </div>
    </footer>
  );
}

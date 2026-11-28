import { Link } from "@tanstack/react-router";

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-surface ${className}`}
      aria-hidden="true"
    >
      <span className="flex flex-col gap-[3px]">
        <span className="h-[5px] w-[5px] rounded-full bg-signal-red" />
        <span className="h-[5px] w-[5px] rounded-full bg-signal-amber" />
        <span className="h-[5px] w-[5px] rounded-full bg-signal-green shadow-[0_0_8px_var(--signal-green)]" />
      </span>
      <svg viewBox="0 0 36 36" className="absolute inset-0 h-full w-full">
        <path d="M6 28 C 14 26, 20 10, 30 8" fill="none" className="stroke-primary" strokeWidth="1.4" strokeDasharray="3 3" />
      </svg>
    </span>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-3">
      <LogoMark />
      {!compact && (
        <span className="leading-tight">
          <span className="block font-display text-sm font-bold tracking-wide text-foreground">
            SMART TRAFFIC
          </span>
          <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Management &amp; Navigation
          </span>
        </span>
      )}
    </Link>
  );
}

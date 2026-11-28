import { DIRS, type Dir, type SimState } from "@/lib/dsa/signals";
import { cn } from "@/lib/utils";

const CENTER = 300;
const ROAD = 110;
const CAR = 16;
const GAP = 6;
const MAX_SHOWN = 11;

/** Position of the i-th queued car for an approach (0 = at stop line). */
function carPos(dir: Dir, i: number) {
  const offset = ROAD / 2 + 14 + i * (CAR + GAP);
  const lane = ROAD / 4;
  switch (dir) {
    case "N": return { x: CENTER - lane - CAR / 2, y: CENTER - offset - CAR, w: CAR, h: CAR };
    case "S": return { x: CENTER + lane - CAR / 2, y: CENTER + offset, w: CAR, h: CAR };
    case "W": return { x: CENTER - offset - CAR, y: CENTER + lane - CAR / 2, w: CAR, h: CAR };
    case "E": return { x: CENTER + offset, y: CENTER - lane - CAR / 2, w: CAR, h: CAR };
  }
}

const SIGNAL_POS: Record<Dir, { x: number; y: number }> = {
  N: { x: CENTER - ROAD / 2 - 26, y: CENTER - ROAD / 2 - 66 },
  S: { x: CENTER + ROAD / 2 + 8, y: CENTER + ROAD / 2 + 6 },
  W: { x: CENTER - ROAD / 2 - 66, y: CENTER + ROAD / 2 + 8 },
  E: { x: CENTER + ROAD / 2 + 48, y: CENTER - ROAD / 2 - 66 },
};

export function Intersection({ sim }: { sim: SimState }) {
  return (
    <svg viewBox="0 0 600 600" className="h-full w-full" role="img" aria-label="Four-way intersection simulation">
      <defs>
        <pattern id="ix-grid" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M 30 0 L 0 0 0 30" fill="none" className="stroke-border" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="600" height="600" fill="url(#ix-grid)" />
      {/* roads */}
      <rect x={CENTER - ROAD / 2} y="0" width={ROAD} height="600" className="fill-surface-raised" />
      <rect x="0" y={CENTER - ROAD / 2} width="600" height={ROAD} className="fill-surface-raised" />
      {/* lane markings */}
      <line x1={CENTER} y1="0" x2={CENTER} y2={CENTER - ROAD / 2} className="stroke-signal-amber" strokeOpacity="0.5" strokeDasharray="12 10" strokeWidth="2" />
      <line x1={CENTER} y1={CENTER + ROAD / 2} x2={CENTER} y2="600" className="stroke-signal-amber" strokeOpacity="0.5" strokeDasharray="12 10" strokeWidth="2" />
      <line x1="0" y1={CENTER} x2={CENTER - ROAD / 2} y2={CENTER} className="stroke-signal-amber" strokeOpacity="0.5" strokeDasharray="12 10" strokeWidth="2" />
      <line x1={CENTER + ROAD / 2} y1={CENTER} x2="600" y2={CENTER} className="stroke-signal-amber" strokeOpacity="0.5" strokeDasharray="12 10" strokeWidth="2" />
      {/* stop lines */}
      <line x1={CENTER - ROAD / 2} y1={CENTER - ROAD / 2 - 6} x2={CENTER} y2={CENTER - ROAD / 2 - 6} className="stroke-foreground" strokeOpacity="0.6" strokeWidth="3" />
      <line x1={CENTER} y1={CENTER + ROAD / 2 + 6} x2={CENTER + ROAD / 2} y2={CENTER + ROAD / 2 + 6} className="stroke-foreground" strokeOpacity="0.6" strokeWidth="3" />
      <line x1={CENTER - ROAD / 2 - 6} y1={CENTER} x2={CENTER - ROAD / 2 - 6} y2={CENTER + ROAD / 2} className="stroke-foreground" strokeOpacity="0.6" strokeWidth="3" />
      <line x1={CENTER + ROAD / 2 + 6} y1={CENTER - ROAD / 2} x2={CENTER + ROAD / 2 + 6} y2={CENTER} className="stroke-foreground" strokeOpacity="0.6" strokeWidth="3" />
      {/* box */}
      <rect x={CENTER - ROAD / 2} y={CENTER - ROAD / 2} width={ROAD} height={ROAD} className="fill-primary" fillOpacity="0.05" />

      {/* queued cars */}
      {DIRS.map((d) => {
        const cars = sim.queues[d].toArray();
        const shown = cars.slice(0, MAX_SHOWN);
        return (
          <g key={d}>
            {shown.map((c, i) => {
              const p = carPos(d, i);
              return (
                <rect
                  key={c.id}
                  x={p.x}
                  y={p.y}
                  width={p.w}
                  height={p.h}
                  rx="4"
                  className={cn(
                    "transition-all duration-300",
                    c.emergency ? "fill-signal-red" : sim.green === d ? "fill-primary-glow" : "fill-primary",
                  )}
                  style={c.emergency ? { animation: "pulse 0.6s ease-in-out infinite" } : undefined}
                />
              );
            })}
            {cars.length > MAX_SHOWN && (() => {
              const p = carPos(d, MAX_SHOWN);
              return (
                <text x={p.x + CAR / 2} y={p.y + CAR / 2 + 4} textAnchor="middle" className="fill-muted-foreground font-mono text-[12px]">
                  +{cars.length - MAX_SHOWN}
                </text>
              );
            })()}
          </g>
        );
      })}

      {/* signal heads */}
      {DIRS.map((d) => {
        const { x, y } = SIGNAL_POS[d];
        const green = sim.green === d;
        return (
          <g key={d} transform={`translate(${x} ${y})`}>
            <rect width="18" height="58" rx="6" className="fill-background stroke-border" />
            <circle cx="9" cy="12" r="6" className={green ? "fill-muted" : "fill-signal-red"} />
            <circle cx="9" cy="29" r="6" className="fill-muted" />
            <circle cx="9" cy="46" r="6" className={green ? "fill-signal-green" : "fill-muted"} style={green ? { filter: "drop-shadow(0 0 6px var(--signal-green))" } : undefined} />
            <text x="9" y="74" textAnchor="middle" className="fill-muted-foreground font-mono text-[12px]">{d}</text>
          </g>
        );
      })}
    </svg>
  );
}

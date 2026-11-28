import { useMemo } from "react";

import {
  CITY_NODES,
  CITY_ROADS,
  getNode,
  congestionLevel,
  type Congestion,
  type NodeKind,
} from "@/lib/dsa/graph";
import { cn } from "@/lib/utils";

const LEVEL_STROKE = {
  low: "stroke-signal-green",
  medium: "stroke-signal-amber",
  high: "stroke-signal-red",
} as const;

const KIND_FILL: Record<NodeKind, string> = {
  hub: "fill-primary",
  landmark: "fill-accent",
  commercial: "fill-chart-5",
  residential: "fill-muted-foreground",
};

interface CityMapProps {
  congestion?: Congestion;
  showTraffic?: boolean;
  path?: string[];
  visited?: string[];
  from?: string | null;
  to?: string | null;
  onNodeClick?: (id: string) => void;
  showLabels?: boolean;
  className?: string;
  incidents?: string[];
}

export function CityMap({
  congestion = {},
  showTraffic = true,
  path = [],
  visited = [],
  from,
  to,
  onNodeClick,
  showLabels = true,
  className,
  incidents = [],
}: CityMapProps) {
  const pathEdges = useMemo(() => {
    const s = new Set<string>();
    for (let i = 0; i < path.length - 1; i++) {
      s.add(`${path[i]}-${path[i + 1]}`);
      s.add(`${path[i + 1]}-${path[i]}`);
    }
    return s;
  }, [path]);
  const visitedSet = useMemo(() => new Set(visited), [visited]);
  const pathSet = useMemo(() => new Set(path), [path]);

  const pathD = path
    .map((id, i) => `${i === 0 ? "M" : "L"} ${getNode(id).x} ${getNode(id).y}`)
    .join(" ");

  return (
    <svg
      viewBox="0 0 1000 640"
      className={cn("h-full w-full select-none", className)}
      role="img"
      aria-label="City road network map"
    >
      <defs>
        <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" className="stroke-border" strokeWidth="1" />
        </pattern>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="1000" height="640" fill="url(#map-grid)" />

      {/* roads */}
      {CITY_ROADS.map((r) => {
        const a = getNode(r.from);
        const b = getNode(r.to);
        const c = congestion[r.id] ?? 1;
        const onPath = pathEdges.has(`${r.from}-${r.to}`);
        return (
          <g key={r.id}>
            <line
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              className="stroke-surface-raised"
              strokeWidth={r.lanes * 3 + 6}
              strokeLinecap="round"
            />
            <line
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              className={cn(
                showTraffic ? LEVEL_STROKE[congestionLevel(c)] : "stroke-muted-foreground",
                "transition-[stroke] duration-700",
              )}
              strokeOpacity={onPath ? 0.25 : showTraffic ? 0.75 : 0.35}
              strokeWidth={r.lanes + 1.5}
              strokeLinecap="round"
              strokeDasharray={showTraffic && congestionLevel(c) !== "low" ? "6 6" : undefined}
              style={showTraffic ? { animation: `flow ${3.2 - c}s linear infinite` } : undefined}
            />
          </g>
        );
      })}

      {/* route */}
      {path.length > 1 && (
        <>
          <path d={pathD} fill="none" className="stroke-primary" strokeWidth="10" strokeOpacity="0.25" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)" />
          <path
            d={pathD}
            fill="none"
            className="stroke-primary-glow"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="10 8"
            style={{ animation: "flow 0.8s linear infinite" }}
          />
        </>
      )}

      {/* nodes */}
      {CITY_NODES.map((n) => {
        const isFrom = n.id === from;
        const isTo = n.id === to;
        const isVisited = visitedSet.has(n.id);
        const onPath = pathSet.has(n.id);
        const incident = incidents.includes(n.id);
        const labelLeft = n.x > 880;
        return (
          <g
            key={n.id}
            transform={`translate(${n.x} ${n.y})`}
            onClick={onNodeClick ? () => onNodeClick(n.id) : undefined}
            className={onNodeClick ? "cursor-pointer" : undefined}
          >
            {(isFrom || isTo || incident) && (
              <circle
                r="14"
                className={cn(
                  "origin-center",
                  isFrom ? "fill-signal-green" : isTo ? "fill-signal-red" : "fill-signal-amber",
                )}
                opacity="0.5"
                style={{ animation: "pulse-ring 2.2s ease-out infinite", transformBox: "fill-box" }}
              />
            )}
            {isVisited && !onPath && (
              <circle r="15" className="fill-primary" opacity="0.18" />
            )}
            <circle
              r={n.kind === "hub" ? 10 : 8}
              className={cn(
                "stroke-background transition-all",
                isFrom
                  ? "fill-signal-green"
                  : isTo
                    ? "fill-signal-red"
                    : onPath
                      ? "fill-primary-glow"
                      : isVisited
                        ? "fill-primary"
                        : KIND_FILL[n.kind],
              )}
              strokeWidth="3"
            />
            {onNodeClick && <circle r="22" fill="transparent" />}
            {showLabels && (
              <text
                x={labelLeft ? -14 : 14}
                y={-12}
                textAnchor={labelLeft ? "end" : "start"}
                className={cn(
                  "font-mono text-[13px]",
                  isFrom || isTo || onPath ? "fill-foreground font-semibold" : "fill-muted-foreground",
                )}
              >
                {n.name}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function MapLegend({ traffic = true }: { traffic?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] text-muted-foreground">
      {traffic && (
        <>
          <span className="flex items-center gap-1.5"><span className="h-1 w-5 rounded bg-signal-green" />Free flow</span>
          <span className="flex items-center gap-1.5"><span className="h-1 w-5 rounded bg-signal-amber" />Moderate</span>
          <span className="flex items-center gap-1.5"><span className="h-1 w-5 rounded bg-signal-red" />Heavy</span>
        </>
      )}
      <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-primary" />Transit hub</span>
      <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-accent" />Landmark</span>
      <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-chart-5" />Commercial</span>
      <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-muted-foreground" />Residential</span>
    </div>
  );
}

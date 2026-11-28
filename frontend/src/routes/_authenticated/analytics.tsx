import { createFileRoute } from "@tanstack/react-router";
import { Cpu, Gauge, Network, Timer } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { AppShell, Panel, StatCard } from "@/components/app/AppShell";
import { Switch } from "@/components/ui/switch";
import {
  ALGORITHM_INFO,
  CITY_NODES,
  CITY_ROADS,
  getNode,
  buildGraph,
  congestionLevel,
  generateCongestion,
  routeSummary,
  runAlgorithm,
  type Algorithm,
} from "@/lib/dsa/graph";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — Smart Traffic Management & Navigation System" },
      { name: "description", content: "Algorithm benchmarks across every city route and congestion analytics." },
      { property: "og:title", content: "Analytics — Smart Traffic" },
      { property: "og:description", content: "Dijkstra vs A* vs BFS benchmarked on 342 routes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnalyticsPage,
});

const tooltipStyle = { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--foreground)" };
const ALGOS: Algorithm[] = ["dijkstra", "astar", "bfs"];

function AnalyticsPage() {
  const [rush, setRush] = useState(true);
  const congestion = useMemo(() => generateCongestion(77, rush), [rush]);

  const bench = useMemo(() => {
    const g = buildGraph("time", congestion);
    // Warm-up pass so the JIT doesn't penalise whichever algorithm runs first.
    for (const a of CITY_NODES) for (const b of CITY_NODES) for (const al of ALGOS) runAlgorithm(al, g, a.id, b.id, "time");
    const acc = Object.fromEntries(ALGOS.map((a) => [a, { explored: 0, time: 0, eta: 0, optimal: 0 }])) as Record<Algorithm, { explored: number; time: number; eta: number; optimal: number }>;
    let pairs = 0;
    for (const a of CITY_NODES) {
      for (const b of CITY_NODES) {
        if (a.id === b.id) continue;
        pairs++;
        const res = ALGOS.map((al) => runAlgorithm(al, g, a.id, b.id, "time"));
        const best = Math.min(...res.map((r) => r.cost));
        res.forEach((r) => {
          const s = acc[r.algorithm];
          s.explored += r.explored;
          s.time += r.timeMs;
          s.eta += routeSummary(r.path, congestion).minutes;
          if (Math.abs(r.cost - best) < 1e-9) s.optimal++;
        });
      }
    }
    return {
      pairs,
      rows: ALGOS.map((al) => ({
        name: ALGORITHM_INFO[al].short,
        explored: +(acc[al].explored / pairs).toFixed(2),
        micro: +((acc[al].time / pairs) * 1000).toFixed(1),
        eta: +(acc[al].eta / pairs).toFixed(2),
        optimal: Math.round((acc[al].optimal / pairs) * 100),
      })),
    };
  }, [congestion]);

  const levels = useMemo(() => {
    const c = { low: 0, medium: 0, high: 0 };
    for (const r of CITY_ROADS) c[congestionLevel(congestion[r.id] ?? 1)]++;
    return [
      { name: "Free flow", value: c.low, fill: "var(--signal-green)" },
      { name: "Moderate", value: c.medium, fill: "var(--signal-amber)" },
      { name: "Heavy", value: c.high, fill: "var(--signal-red)" },
    ];
  }, [congestion]);

  const worst = useMemo(
    () =>
      [...CITY_ROADS]
        .sort((a, b) => (congestion[b.id] ?? 1) - (congestion[a.id] ?? 1))
        .slice(0, 8)
        .map((r) => ({ name: `${getNode(r.from).name.split(" ")[0]} – ${getNode(r.to).name.split(" ")[0]}`, factor: congestion[r.id] })),
    [congestion],
  );

  const dij = bench.rows[0]!;
  const ast = bench.rows[1]!;
  const bfsRow = bench.rows[2]!;
  const saved = Math.round((1 - ast.explored / dij.explored) * 100);

  return (
    <AppShell
      title="Analytics"
      subtitle={`Every algorithm is run on all ${bench.pairs} origin–destination pairs of the city graph and compared.`}
      actions={
        <label className="flex items-center gap-2 rounded-lg border border-border bg-surface/60 px-3 py-1.5 text-sm text-foreground">
          Rush hour <Switch checked={rush} onCheckedChange={setRush} />
        </label>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Routes benchmarked" value={bench.pairs} hint="19 × 18 ordered pairs" icon={Network} />
        <StatCard label="A* nodes saved" value={`${saved}%`} hint="fewer expansions than Dijkstra" icon={Cpu} tone="green" />
        <StatCard label="Avg Dijkstra time" value={`${dij.micro} µs`} hint="per query, in your browser" icon={Timer} tone="amber" />
        <StatCard label="BFS optimal rate" value={`${bfsRow.optimal}%`} hint="fastest route found by BFS" icon={Gauge} tone="red" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel eyebrow="Efficiency" title="Average nodes explored per query">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bench.rows} margin={{ left: -10, right: 10, top: 10 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="explored" name="Nodes explored" radius={[6, 6, 0, 0]}>
                  {bench.rows.map((_, i) => <Cell key={i} fill={["var(--chart-1)", "var(--chart-3)", "var(--chart-2)"][i]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel eyebrow="Quality" title="Average trip time found (minutes)">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bench.rows} margin={{ left: -10, right: 10, top: 10 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="eta" name="Avg ETA (min)" radius={[6, 6, 0, 0]}>
                  {bench.rows.map((_, i) => <Cell key={i} fill={["var(--chart-1)", "var(--chart-3)", "var(--chart-4)"][i]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Panel eyebrow="Network health" title="Road congestion distribution">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={levels} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3} stroke="none" />
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs">
            {levels.map((l) => (
              <span key={l.name} className="flex items-center gap-1.5 text-muted-foreground">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.fill }} /> {l.name} · {l.value}
              </span>
            ))}
          </div>
        </Panel>
        <Panel eyebrow="Hotspots" title="Most congested road segments">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={worst} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid stroke="var(--border)" horizontal={false} />
                <XAxis type="number" domain={[1, 3]} stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={130} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="factor" name="Congestion ×" fill="var(--chart-4)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel eyebrow="Summary" title="Benchmark table" className="mt-4">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="pb-3 text-left">Algorithm</th><th className="pb-3 text-left">Complexity</th><th className="pb-3 text-right">Avg explored</th><th className="pb-3 text-right">Avg time</th><th className="pb-3 text-right">Avg ETA</th><th className="pb-3 text-right">Optimal</th>
              </tr>
            </thead>
            <tbody>
              {bench.rows.map((r, i) => (
                <tr key={r.name} className="border-t border-border">
                  <td className="py-3 font-medium text-foreground">{ALGORITHM_INFO[ALGOS[i] ?? "dijkstra"].name}</td>
                  <td className="py-3 font-mono text-xs text-primary">{ALGORITHM_INFO[ALGOS[i] ?? "dijkstra"].time}</td>
                  <td className="py-3 text-right font-mono">{r.explored}</td>
                  <td className="py-3 text-right font-mono">{r.micro} µs</td>
                  <td className="py-3 text-right font-mono">{r.eta} min</td>
                  <td className={`py-3 text-right font-mono ${r.optimal === 100 ? "text-signal-green" : "text-signal-amber"}`}>{r.optimal}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </AppShell>
  );
}

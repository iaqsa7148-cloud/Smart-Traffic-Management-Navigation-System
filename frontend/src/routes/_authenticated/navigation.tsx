import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeftRight, BookmarkPlus, Loader2, Play, RotateCcw, Shuffle } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { AppShell, Panel, useCurrentUser } from "@/components/app/AppShell";
import { CityMap, MapLegend } from "@/components/app/CityMap";
import { LocationPicker } from "@/components/app/LocationPicker";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import {
  ALGORITHM_INFO,
  getNode,
  buildGraph,
  generateCongestion,
  routeSummary,
  runAlgorithm,
  type Algorithm,
  type SearchResult,
  type WeightMode,
} from "@/lib/dsa/graph";

export const Route = createFileRoute("/_authenticated/navigation")({
  head: () => ({
    meta: [
      { title: "Route Planner — Smart Traffic Management & Navigation System" },
      { name: "description", content: "Find the shortest or fastest route with Dijkstra, A* and BFS." },
      { property: "og:title", content: "Route Planner — Smart Traffic Navigation" },
      { property: "og:description", content: "Animated shortest-path search across a live city graph." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoutePlanner,
});

const ALGOS: Algorithm[] = ["dijkstra", "astar", "bfs"];

function RoutePlanner() {
  const { user } = useCurrentUser();
  const qc = useQueryClient();
  const [from, setFrom] = useState<string | null>("A");
  const [to, setTo] = useState<string | null>("S");
  const [algo, setAlgo] = useState<Algorithm>("dijkstra");
  const [mode, setMode] = useState<WeightMode>("time");
  const [rush, setRush] = useState(true);
  const [seed, setSeed] = useState(21);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [step, setStep] = useState(0);
  const [comparison, setComparison] = useState<SearchResult[] | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const congestion = useMemo(() => generateCongestion(seed, rush), [seed, rush]);
  const graph = useMemo(() => buildGraph(mode, congestion), [mode, congestion]);

  const animating = result !== null && step < result.visited.length;
  const visible = result ? result.visited.slice(0, step) : [];
  const path = result && !animating ? result.path : [];
  const summary = result ? routeSummary(result.path, congestion) : null;

  useEffect(() => {
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  function run() {
    if (!from || !to) {
      toast.error("Choose a start and destination first.");
      return;
    }
    if (from === to) {
      toast.error("Start and destination must be different.");
      return;
    }
    if (timer.current) clearInterval(timer.current);
    const r = runAlgorithm(algo, graph, from, to, mode);
    setResult(r);
    setStep(0);
    // Average runtime over repeated runs: a single query is faster than the browser timer resolution.
    setComparison(
      ALGOS.map((a) => {
        const res = runAlgorithm(a, graph, from, to, mode);
        const reps = 300;
        const t0 = performance.now();
        for (let i = 0; i < reps; i++) runAlgorithm(a, graph, from, to, mode);
        return { ...res, timeMs: (performance.now() - t0) / reps };
      }),
    );
    timer.current = setInterval(() => {
      setStep((s) => {
        if (s >= r.visited.length) {
          if (timer.current) clearInterval(timer.current);
          return s;
        }
        return s + 1;
      });
    }, 140);
  }

  function reset() {
    if (timer.current) clearInterval(timer.current);
    setResult(null);
    setComparison(null);
    setStep(0);
  }

  function onNodeClick(id: string) {
    reset();
    if (!from || (from && to)) {
      setFrom(id);
      setTo(null);
    } else if (id !== from) {
      setTo(id);
    }
  }

  const save = useMutation({
    mutationFn: async () => {
      if (!result || !summary || !from || !to) throw new Error("Run a search first");
      const { error } = await supabase.from("saved_routes").insert({
        user_id: user.id,
        from_node: from,
        to_node: to,
        algorithm: result.algorithm,
        distance: +summary.km.toFixed(2),
        eta_minutes: +summary.minutes.toFixed(1),
        nodes_explored: result.explored,
        path: result.path,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Route saved to your profile.");
      qc.invalidateQueries({ queryKey: ["saved_routes"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AppShell
      title="Route Planner"
      subtitle="Pick two locations — by search or by clicking the map — and watch the algorithm explore the city graph."
      actions={
        <Button variant="glass" size="sm" onClick={() => { setSeed((s) => s + 1); reset(); }}>
          <Shuffle /> New traffic pattern
        </Button>
      }
    >
      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <div className="space-y-4">
          <Panel eyebrow="Trip" title="Where to?">
            <div className="space-y-3">
              <LocationPicker label="Start" value={from} onChange={(id) => { setFrom(id); reset(); }} tone="green" />
              <div className="flex justify-center">
                <Button variant="ghost" size="icon" aria-label="Swap start and destination" onClick={() => { setFrom(to); setTo(from); reset(); }}>
                  <ArrowLeftRight className="rotate-90" />
                </Button>
              </div>
              <LocationPicker label="Destination" value={to} onChange={(id) => { setTo(id); reset(); }} tone="red" />
            </div>
          </Panel>

          <Panel eyebrow="Algorithm" title="Search strategy">
            <div className="grid grid-cols-3 gap-2">
              {ALGOS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => { setAlgo(a); reset(); }}
                  className={`rounded-lg border px-2 py-2.5 text-sm font-medium transition-all ${
                    algo === a ? "border-primary bg-primary/15 text-primary glow" : "border-border bg-surface/60 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {ALGORITHM_INFO[a].short}
                </button>
              ))}
            </div>
            <dl className="mt-4 space-y-1.5 text-xs">
              <div className="flex justify-between"><dt className="text-muted-foreground">Time</dt><dd className="font-mono text-primary">{ALGORITHM_INFO[algo].time}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Uses</dt><dd className="text-foreground">{ALGORITHM_INFO[algo].structure}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Optimal</dt><dd className="text-foreground">{ALGORITHM_INFO[algo].optimal}</dd></div>
            </dl>
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-border bg-surface/60 p-1">
              {(["time", "distance"] as const).map((m) => (
                <button key={m} type="button" onClick={() => { setMode(m); reset(); }} className={`rounded-md py-2 text-xs font-medium ${mode === m ? "bg-surface-raised text-foreground" : "text-muted-foreground"}`}>
                  {m === "time" ? "Fastest (live traffic)" : "Shortest (distance)"}
                </button>
              ))}
            </div>
            <label className="mt-4 flex items-center justify-between text-sm text-foreground">
              Rush-hour traffic
              <Switch checked={rush} onCheckedChange={(v) => { setRush(v); reset(); }} />
            </label>
            <div className="mt-5 flex gap-2">
              <Button variant="hero" className="flex-1" onClick={run} disabled={animating}>
                {animating ? <Loader2 className="animate-spin" /> : <Play />} Find route
              </Button>
              <Button variant="glass" size="icon" onClick={reset} aria-label="Reset"><RotateCcw /></Button>
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel
            eyebrow={result ? `${ALGORITHM_INFO[result.algorithm].name} · ${animating ? "exploring…" : "complete"}` : "Map"}
            title={from && to ? `${getNode(from).name} → ${getNode(to).name}` : from ? `From ${getNode(from).name} — click a destination` : "Click a start point"}
          >
            <div className="aspect-[1000/640] rounded-lg bg-background/50">
              <CityMap congestion={congestion} showTraffic={mode === "time"} from={from} to={to} visited={visible} path={path} onNodeClick={onNodeClick} />
            </div>
            <div className="mt-3"><MapLegend traffic={mode === "time"} /></div>
          </Panel>

          {result && !animating && summary && (
            <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr] animate-fade-up">
              <Panel eyebrow="Result" title="Route summary" actions={
                <Button variant="signal" size="sm" onClick={() => save.mutate()} disabled={save.isPending}>
                  {save.isPending ? <Loader2 className="animate-spin" /> : <BookmarkPlus />} Save route
                </Button>
              }>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { l: "Distance", v: summary.km.toFixed(1), u: "km" },
                    { l: "ETA", v: summary.minutes.toFixed(0), u: "min" },
                    { l: "Explored", v: String(result.explored), u: "nodes" },
                  ].map((s) => (
                    <div key={s.l} className="rounded-lg border border-border bg-surface/60 p-3">
                      <p className="font-mono text-[10px] uppercase text-muted-foreground">{s.l}</p>
                      <p className="mt-1 whitespace-nowrap font-display text-xl font-bold text-foreground">{s.v}<span className="ml-1 text-xs font-normal text-muted-foreground">{s.u}</span></p>
                    </div>
                  ))}
                </div>
                <ol className="mt-5 flex flex-wrap items-center gap-1.5 text-xs">
                  {result.path.map((id, i) => (
                    <li key={id} className="flex items-center gap-1.5">
                      <span className={`rounded-md border px-2 py-1 ${i === 0 ? "border-signal-green/50 text-signal-green" : i === result.path.length - 1 ? "border-signal-red/50 text-signal-red" : "border-border text-foreground"}`}>{getNode(id).name}</span>
                      {i < result.path.length - 1 && <span className="text-muted-foreground">→</span>}
                    </li>
                  ))}
                </ol>
              </Panel>

              {comparison && (
                <Panel eyebrow="Benchmark" title="Same trip, three algorithms">
                  <table className="w-full text-sm">
                    <thead className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      <tr><th className="pb-2 text-left">Algorithm</th><th className="pb-2 text-right">Explored</th><th className="pb-2 text-right">ETA</th><th className="pb-2 text-right">Hops</th><th className="pb-2 text-right">Time</th></tr>
                    </thead>
                    <tbody>
                      {comparison.map((c) => {
                        const s = routeSummary(c.path, congestion);
                        const best = Math.min(...comparison.map((x) => routeSummary(x.path, congestion).minutes));
                        return (
                          <tr key={c.algorithm} className="border-t border-border">
                            <td className="py-2.5 font-medium text-foreground">{ALGORITHM_INFO[c.algorithm].short}</td>
                            <td className="py-2.5 text-right font-mono">{c.explored}</td>
                            <td className={`py-2.5 text-right font-mono ${Math.abs(s.minutes - best) < 0.01 ? "text-signal-green" : "text-signal-amber"}`}>{s.minutes.toFixed(1)}m</td>
                            <td className="py-2.5 text-right font-mono">{c.path.length - 1}</td>
                            <td className="py-2.5 text-right font-mono text-muted-foreground">{(c.timeMs * 1000).toFixed(1)}µs</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <p className="mt-3 text-xs text-muted-foreground">
                    A* reaches the same optimal answer as Dijkstra while exploring fewer nodes. BFS minimises stops, not travel time.
                  </p>
                </Panel>
              )}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

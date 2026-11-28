import { createFileRoute } from "@tanstack/react-router";
import { Pause, Play, RotateCcw, Siren } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { AppShell, Panel, StatCard } from "@/components/app/AppShell";
import { Intersection } from "@/components/app/Intersection";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { mulberry32 } from "@/lib/dsa/graph";
import {
  DIRS,
  DIR_LABEL,
  addEmergency,
  avgWait,
  buildPriorityHeap,
  createSim,
  step,
  totalQueued,
  type Dir,
  type SimState,
  type Strategy,
} from "@/lib/dsa/signals";

export const Route = createFileRoute("/_authenticated/signals")({
  head: () => ({
    meta: [
      { title: "Signal Control — Smart Traffic Management & Navigation System" },
      { name: "description", content: "Adaptive traffic signal simulation using lane queues and a priority heap." },
      { property: "og:title", content: "Adaptive Signal Control — Smart Traffic" },
      { property: "og:description", content: "Fixed-time vs heap-driven adaptive signals, live." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignalsPage,
});

interface Pair {
  fixed: SimState;
  adaptive: SimState;
  randF: () => number;
  randA: () => number;
}

function makePair(seed: number): Pair {
  return { fixed: createSim("fixed"), adaptive: createSim("adaptive"), randF: mulberry32(seed), randA: mulberry32(seed) };
}

function SignalsPage() {
  const pair = useRef<Pair>(makePair(7));
  const [, force] = useState(0);
  const [running, setRunning] = useState(true);
  const [rate, setRate] = useState(0.42);
  const [speed, setSpeed] = useState(450);
  const [view, setView] = useState<Strategy>("adaptive");
  const [history, setHistory] = useState<{ t: number; fixed: number; adaptive: number }[]>([]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const p = pair.current;
      step(p.fixed, rate, p.randF);
      step(p.adaptive, rate, p.randA);
      setHistory((h) => [...h.slice(-59), { t: p.adaptive.tick, fixed: +avgWait(p.fixed).toFixed(2), adaptive: +avgWait(p.adaptive).toFixed(2) }]);
      force((v) => v + 1);
    }, speed);
    return () => clearInterval(id);
  }, [running, rate, speed]);

  const sim = pair.current[view];
  const heap = buildPriorityHeap(pair.current.adaptive).toArray().sort((a, b) => b.key - a.key);
  const maxKey = Math.max(1, ...heap.map((h) => Math.min(h.key, 60)));
  const fw = avgWait(pair.current.fixed);
  const aw = avgWait(pair.current.adaptive);
  const warmingUp = pair.current.adaptive.tick < 40;
  const improvement = fw > 0 ? Math.round(((fw - aw) / fw) * 100) : 0;
  const improvementLabel = warmingUp ? "…" : improvement >= 0 ? `−${improvement}%` : `+${Math.abs(improvement)}%`;

  function emergency(d: Dir) {
    addEmergency(pair.current.fixed, d);
    addEmergency(pair.current.adaptive, d);
    force((v) => v + 1);
  }

  function reset() {
    pair.current = makePair(Math.floor(Math.random() * 10000));
    setHistory([]);
    force((v) => v + 1);
  }

  return (
    <AppShell
      title="Signal Control"
      subtitle="Each lane is a FIFO queue. The adaptive controller ranks lanes in a max-heap by queue length and waiting time — emergency vehicles always win."
      actions={
        <>
          <Button variant={running ? "glass" : "hero"} size="sm" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause /> : <Play />} {running ? "Pause" : "Resume"}
          </Button>
          <Button variant="glass" size="sm" onClick={reset}><RotateCcw /> Reset</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Avg wait · adaptive" value={`${aw.toFixed(1)} t`} hint="ticks per vehicle" tone="green" />
        <StatCard label="Avg wait · fixed" value={`${fw.toFixed(1)} t`} hint="6-tick round robin" tone="amber" />
        <StatCard label="Adaptive vs fixed" value={improvementLabel} hint={warmingUp ? "collecting data (40 ticks)…" : improvement >= 0 ? "less waiting with adaptive" : "more waiting — raise arrival rate"} tone={warmingUp || improvement >= 0 ? "green" : "red"} />
        <StatCard label="Vehicles served" value={sim.served} hint={`${totalQueued(sim)} waiting · peak queue ${sim.maxQueue}`} tone="primary" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_1fr]">
        <Panel
          eyebrow={`Tick ${sim.tick} · green: ${DIR_LABEL[sim.green]}`}
          title="Intersection live view"
          actions={
            <div className="flex rounded-lg border border-border bg-surface/60 p-1">
              {(["adaptive", "fixed"] as const).map((s) => (
                <button key={s} type="button" onClick={() => setView(s)} className={`rounded-md px-3 py-1.5 text-xs font-medium ${view === s ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}>
                  {s === "adaptive" ? "Adaptive (heap)" : "Fixed timer"}
                </button>
              ))}
            </div>
          }
        >
          <div className="mx-auto aspect-square max-w-[560px] rounded-lg bg-background/50">
            <Intersection sim={sim} />
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel eyebrow="Controls" title="Traffic conditions">
            <div className="space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-sm"><span className="text-foreground">Arrival rate</span><span className="font-mono text-primary">{Math.round(rate * 100)}%</span></div>
                <Slider value={[rate]} min={0.1} max={0.7} step={0.01} onValueChange={([v]) => setRate(v ?? 0.42)} />
              </div>
              <div>
                <div className="mb-2 flex justify-between text-sm"><span className="text-foreground">Simulation speed</span><span className="font-mono text-primary">{(1000 / speed).toFixed(1)} ticks/s</span></div>
                <Slider value={[1000 - speed]} min={100} max={900} step={50} onValueChange={([v]) => setSpeed(1000 - (v ?? 550))} />
              </div>
              <div>
                <p className="mb-2 flex items-center gap-2 text-sm text-foreground"><Siren className="h-4 w-4 text-signal-red" /> Dispatch emergency vehicle</p>
                <div className="grid grid-cols-4 gap-2">
                  {DIRS.map((d) => (
                    <Button key={d} variant="glass" size="sm" onClick={() => emergency(d)}>{DIR_LABEL[d]}</Button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Cleared so far — adaptive: {pair.current.adaptive.emergenciesCleared}, fixed: {pair.current.fixed.emergenciesCleared}</p>
              </div>
            </div>
          </Panel>

          <Panel eyebrow="Max-heap" title="Lane priority (adaptive)">
            <ul className="space-y-2">
              {heap.map((h, i) => (
                <li key={h.value} className="flex items-center gap-3">
                  <span className={`w-14 font-mono text-xs ${i === 0 ? "text-primary" : "text-muted-foreground"}`}>{i === 0 ? "▲ TOP" : `#${i + 1}`}</span>
                  <span className="w-12 text-sm text-foreground">{DIR_LABEL[h.value]}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className={`h-full rounded-full transition-all duration-300 ${h.key >= 1000 ? "bg-signal-red" : i === 0 ? "bg-gradient-primary" : "bg-primary/50"}`} style={{ width: `${Math.min(100, (Math.min(h.key, 60) / maxKey) * 100)}%` }} />
                  </div>
                  <span className="w-14 text-right font-mono text-xs text-muted-foreground">{h.key >= 1000 ? "SOS" : h.key.toFixed(1)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 font-mono text-[11px] text-muted-foreground">priority = queue length + 0.35 × head wait (+1000 if emergency)</p>
          </Panel>
        </div>
      </div>

      <Panel eyebrow="Head-to-head" title="Average wait over time" className="mt-4">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ left: -10, right: 10, top: 10 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="t" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--foreground)" }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="fixed" name="Fixed timer" stroke="var(--chart-2)" strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="adaptive" name="Adaptive heap" stroke="var(--chart-3)" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </AppShell>
  );
}

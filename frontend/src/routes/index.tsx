import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Binary,
  Clock3,
  GitBranch,
  Layers,
  Navigation,
  Network,
  Search,
  Siren,
  TrafficCone,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";

import heroCity from "@/assets/hero-city.jpg";
import { CityMap } from "@/components/app/CityMap";
import { PublicNav } from "@/components/site/PublicNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Button } from "@/components/ui/button";
import { buildGraph, dijkstra, generateCongestion } from "@/lib/dsa/graph";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smart Traffic Management & Navigation System — DSA-Powered City Mobility" },
      {
        name: "description",
        content:
          "Find the fastest route with Dijkstra and A*, and cut waiting time with heap-based adaptive traffic signals.",
      },
      { property: "og:title", content: "Smart Traffic Management & Navigation System" },
      {
        property: "og:description",
        content: "Shortest-path navigation and adaptive signal control built on graphs, heaps, queues and tries.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const congestion = generateCongestion(11, true);
const demoRoutes: [string, string][] = [
  ["A", "S"],
  ["J", "E"],
  ["O", "D"],
  ["B", "R"],
];

function LiveDemoMap() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % demoRoutes.length), 3200);
    return () => clearInterval(id);
  }, []);
  const [from, to] = demoRoutes[i] ?? ["A", "S"];
  const res = dijkstra(buildGraph("time", congestion), from, to);
  return <CityMap congestion={congestion} path={res.path} visited={res.visited} from={from} to={to} showLabels={false} />;
}

const modules = [
  { icon: Network, title: "Weighted Graph", text: "19 intersections and 36 roads stored as an adjacency list — O(V + E) memory.", tag: "Graph" },
  { icon: Navigation, title: "Dijkstra & A*", text: "Optimal routes by distance or live travel time, with a straight-line heuristic.", tag: "Shortest path" },
  { icon: Layers, title: "Binary Min-Heap", text: "Priority queue that always expands the cheapest frontier node in O(log n).", tag: "Heap" },
  { icon: TrafficCone, title: "Lane Queues", text: "Every approach lane is a circular FIFO queue — vehicles leave in arrival order.", tag: "Queue" },
  { icon: Siren, title: "Adaptive Signals", text: "A max-heap ranks lanes by pressure; ambulances jump straight to the top.", tag: "Priority" },
  { icon: Search, title: "Trie Autocomplete", text: "Type two letters and find any location instantly with prefix search.", tag: "Trie" },
];

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <img src={heroCity} alt="Smart city at night with glowing traffic network" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="grid-bg absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 sm:pt-28 lg:pb-32">
          <div className="max-w-3xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-background/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-primary backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-signal-green shadow-[0_0_8px_var(--signal-green)]" />
              Data Structures &amp; Algorithms Project
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] text-foreground sm:text-6xl lg:text-7xl">
              Smart Traffic Management
              <span className="block text-gradient">&amp; Navigation System</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              A city modelled as a living graph. Find the fastest route in milliseconds and let
              heap-driven signals clear congestion before it builds.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild variant="hero" size="xl">
                <Link to="/auth" search={{ mode: "signup" }}>
                  Launch control center <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="glass" size="xl">
                <Link to="/features">Explore features</Link>
              </Button>
            </div>
          </div>

          <div className="mt-16 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { v: "< 1 ms", l: "Route compute" },
              { v: "−38%", l: "Avg. wait time" },
              { v: "3", l: "Path algorithms" },
              { v: "6", l: "Core structures" },
            ].map((s, i) => (
              <div key={s.l} className="panel p-4 animate-fade-up" style={{ animationDelay: `${150 + i * 80}ms` }}>
                <p className="font-display text-2xl font-bold text-foreground">{s.v}</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live demo */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow">Live simulation</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
              Watch Dijkstra route through rush hour
            </h2>
            <p className="mt-4 text-muted-foreground">
              Road colours show live congestion. The glowing line is the fastest path by travel time —
              not the shortest by distance. Highlighted nodes are the ones the algorithm explored.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                { icon: Zap, t: "Weights update with traffic", d: "Edge cost = length ÷ speed limit × congestion factor." },
                { icon: GitBranch, t: "Compare algorithms side by side", d: "Dijkstra, A* and BFS on the same city, same trip." },
                { icon: Clock3, t: "Real ETAs", d: "Every route reports distance, travel time and nodes explored." },
              ].map((f) => (
                <li key={f.t} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-medium text-foreground">{f.t}</p>
                    <p className="text-sm text-muted-foreground">{f.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="panel relative overflow-hidden p-3 glow">
            <div className="flex items-center justify-between px-2 pb-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              <span>city-grid · rush hour</span>
              <span className="flex items-center gap-1.5 text-signal-green">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-signal-green" /> live
              </span>
            </div>
            <div className="aspect-[1000/640] rounded-lg bg-background/60">
              <LiveDemoMap />
            </div>
          </div>
        </div>
      </section>

      {/* Modules */}
      <section className="border-y border-border bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <div className="max-w-2xl">
            <p className="eyebrow">Under the hood</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
              Six data structures. One intelligent city.
            </h2>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((m) => (
              <div key={m.title} className="panel group p-6 transition-all hover:-translate-y-1 hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground">
                    <m.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{m.tag}</span>
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-foreground">{m.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Screens */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">Control center</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">Five dedicated screens</h2>
          </div>
          <Button asChild variant="glass">
            <Link to="/features">See all features <ArrowRight /></Link>
          </Button>
        </div>
        <div className="mt-10 grid gap-3 md:grid-cols-5">
          {[
            { n: "01", t: "Dashboard", d: "City-wide KPIs and a live congestion map" },
            { n: "02", t: "Route Planner", d: "Dijkstra · A* · BFS with animated search" },
            { n: "03", t: "Signal Control", d: "Queue-based intersection with adaptive timing" },
            { n: "04", t: "Analytics", d: "Benchmarks and hourly traffic trends" },
            { n: "05", t: "DSA Explorer", d: "Interactive heap, queue and trie demos" },
          ].map((s) => (
            <div key={s.n} className="panel p-5">
              <p className="font-mono text-xs text-primary">{s.n}</p>
              <p className="mt-3 font-display font-semibold text-foreground">{s.t}</p>
              <p className="mt-1 text-xs text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="panel relative overflow-hidden p-10 text-center sm:p-16">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-signal" />
          <Binary className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-5 font-display text-3xl font-bold text-foreground sm:text-4xl">
            Ready to take control of the city?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
            Create a free account, or jump in instantly as a guest.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild variant="hero" size="xl">
              <Link to="/auth" search={{ mode: "signup" }}>Create account</Link>
            </Button>
            <Button asChild variant="glass" size="xl">
              <Link to="/auth" search={{ mode: "signin" }}>Sign in / Guest</Link>
            </Button>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

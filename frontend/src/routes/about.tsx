import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Cpu, Database, Target } from "lucide-react";

import { PublicNav } from "@/components/site/PublicNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ALGORITHM_INFO } from "@/lib/dsa/graph";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About the Project — Smart Traffic Management & Navigation System" },
      {
        name: "description",
        content: "Problem statement, objectives, system architecture and complexity analysis of the DSA project.",
      },
      { property: "og:title", content: "About — Smart Traffic Management & Navigation System" },
      { property: "og:description", content: "Objectives, architecture and complexity analysis." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const structures = [
  ["Graph (adjacency list)", "City road network", "O(V + E) space", "Sparse roads → lists beat a V×V matrix"],
  ["Binary Min-Heap", "Dijkstra / A* frontier", "push / pop O(log n)", "Always expands the cheapest node next"],
  ["Max-Heap", "Signal lane priority", "O(log n)", "Picks the most congested or emergency lane"],
  ["Circular Queue", "Vehicles in each lane", "O(1) enqueue / dequeue", "First car in is the first car out"],
  ["Trie", "Location search", "O(p) for prefix length p", "Instant autocomplete independent of map size"],
  ["Hash Map", "Road & node lookup", "O(1) average", "Constant-time congestion and road access"],
];

function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <PublicNav />
      <section className="grid-bg border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <p className="eyebrow">About the project</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold text-foreground sm:text-5xl">
            Turning traffic chaos into a <span className="text-gradient">solvable graph problem.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            Urban drivers lose hours every week to congestion and poorly timed signals. This system
            applies classic data structures and algorithms to two problems: finding the best route,
            and deciding which lane gets the green light.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-4 py-20 sm:px-6 md:grid-cols-3">
        {[
          { icon: Target, t: "Problem", d: "Static signal timers and distance-only navigation ignore real-time congestion, causing long queues and wasted fuel." },
          { icon: Cpu, t: "Approach", d: "Model intersections as vertices and roads as weighted edges. Weights combine distance, speed limit and live congestion." },
          { icon: Database, t: "Outcome", d: "Optimal routes in under a millisecond and an adaptive controller that measurably lowers average waiting time." },
        ].map((c) => (
          <div key={c.t} className="panel p-6">
            <c.icon className="h-6 w-6 text-primary" />
            <h2 className="mt-4 font-display text-xl font-semibold text-foreground">{c.t}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{c.d}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <p className="eyebrow">Objectives</p>
        <h2 className="mt-2 font-display text-3xl font-bold text-foreground">What the system delivers</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {[
            "Compute shortest and fastest routes between any two locations",
            "Compare Dijkstra, A* and BFS on correctness and efficiency",
            "Simulate a four-way intersection with real vehicle queues",
            "Prioritise emergency vehicles automatically",
            "Provide instant location search with a trie",
            "Visualise every algorithm step for learning and evaluation",
          ].map((o) => (
            <li key={o} className="flex items-start gap-3 rounded-lg border border-border bg-surface/50 p-4 text-sm text-foreground">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-signal-green" /> {o}
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-border bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <p className="eyebrow">Architecture</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-foreground">Data structures used</h2>
          <div className="mt-8 overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-surface-raised font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Structure</th>
                  <th className="px-4 py-3">Used for</th>
                  <th className="px-4 py-3">Complexity</th>
                  <th className="px-4 py-3">Why</th>
                </tr>
              </thead>
              <tbody>
                {structures.map((r) => (
                  <tr key={r[0]} className="border-t border-border">
                    <td className="px-4 py-3 font-medium text-foreground">{r[0]}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r[1]}</td>
                    <td className="px-4 py-3 font-mono text-xs text-primary">{r[2]}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="mt-14 font-display text-2xl font-bold text-foreground">Algorithm comparison</h3>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {Object.values(ALGORITHM_INFO).map((a) => (
              <div key={a.name} className="panel p-6">
                <p className="font-display text-lg font-semibold text-foreground">{a.name}</p>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Time</dt><dd className="font-mono text-primary">{a.time}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Space</dt><dd className="font-mono text-primary">{a.space}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Structure</dt><dd className="text-foreground">{a.structure}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Optimal</dt><dd className="text-right text-foreground">{a.optimal}</dd></div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

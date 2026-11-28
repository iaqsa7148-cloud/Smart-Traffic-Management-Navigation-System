import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Binary, LayoutDashboard, Navigation, TrafficCone } from "lucide-react";

import { PublicNav } from "@/components/site/PublicNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — Smart Traffic Management & Navigation System" },
      {
        name: "description",
        content: "Dashboard, route planner, adaptive signal control, analytics and an interactive DSA explorer.",
      },
      { property: "og:title", content: "Features — Smart Traffic Management & Navigation System" },
      { property: "og:description", content: "Five screens powered by graphs, heaps, queues and tries." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FeaturesPage,
});

const features = [
  {
    icon: LayoutDashboard,
    title: "Command Dashboard",
    points: ["Live congestion index across 36 roads", "Hourly traffic volume chart", "Incident feed with severity", "Quick launch to every module"],
    ds: "Hash Map · Graph",
  },
  {
    icon: Navigation,
    title: "Route Planner",
    points: ["Pick locations by search or by clicking the map", "Optimise by distance or live travel time", "Animated exploration of each algorithm", "Save routes to your account"],
    ds: "Dijkstra · A* · BFS · Trie",
  },
  {
    icon: TrafficCone,
    title: "Adaptive Signal Control",
    points: ["Four-way intersection with real lane queues", "Fixed-time vs adaptive strategy", "Emergency vehicle pre-emption", "Live wait-time and throughput metrics"],
    ds: "Circular Queue · Max-Heap",
  },
  {
    icon: BarChart3,
    title: "Analytics & Benchmarks",
    points: ["Algorithms benchmarked on every city pair", "Nodes explored and runtime comparison", "Congestion distribution", "Complexity reference table"],
    ds: "Graph · Heap",
  },
  {
    icon: Binary,
    title: "DSA Explorer",
    points: ["Interactive min-heap with tree view", "Enqueue / dequeue lane simulator", "Trie prefix search playground", "Big-O cheat sheet"],
    ds: "Heap · Queue · Trie",
  },
];

function FeaturesPage() {
  return (
    <div className="min-h-screen bg-background">
      <PublicNav />
      <section className="grid-bg border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <p className="eyebrow animate-fade-up">Features</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold text-foreground sm:text-5xl animate-fade-up">
            Everything a modern traffic authority needs — <span className="text-gradient">built from first principles.</span>
          </h1>
        </div>
      </section>
      <section className="mx-auto max-w-7xl space-y-5 px-4 py-20 sm:px-6">
        {features.map((f, i) => (
          <div key={f.title} className="panel grid gap-6 p-6 sm:p-8 md:grid-cols-[auto_1fr_auto] md:items-center">
            <div className="flex items-center gap-4">
              <span className="font-mono text-sm text-muted-foreground">0{i + 1}</span>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground glow">
                <f.icon className="h-6 w-6" />
              </span>
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-foreground">{f.title}</h2>
              <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm text-muted-foreground sm:grid-cols-2">
                {f.points.map((p) => (
                  <li key={p} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {p}
                  </li>
                ))}
              </ul>
            </div>
            <span className="justify-self-start rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-[11px] text-accent md:justify-self-end">
              {f.ds}
            </span>
          </div>
        ))}
        <div className="pt-8 text-center">
          <Button asChild variant="hero" size="xl">
            <Link to="/auth" search={{ mode: "signup" }}>
              Try it now <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

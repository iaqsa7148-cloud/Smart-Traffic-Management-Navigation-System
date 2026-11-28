import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowUpRight, Binary, Car, Gauge, Navigation, Radio, TrafficCone } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { AppShell, Panel, StatCard, useCurrentUser } from "@/components/app/AppShell";
import { CityMap, MapLegend } from "@/components/app/CityMap";
import { Button } from "@/components/ui/button";
import { CITY_ROADS, getNode, congestionLevel, generateCongestion } from "@/lib/dsa/graph";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Smart Traffic Management & Navigation System" },
      { name: "description", content: "Live city-wide traffic overview with congestion map and KPIs." },
      { property: "og:title", content: "Dashboard — Smart Traffic Control Center" },
      { property: "og:description", content: "Live congestion map, KPIs and incidents." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const hourly = Array.from({ length: 24 }, (_, h) => {
  const morning = Math.exp(-((h - 8.5) ** 2) / 3);
  const evening = Math.exp(-((h - 18) ** 2) / 4);
  const base = 0.18 + 0.12 * Math.sin((h / 24) * Math.PI);
  return {
    hour: `${String(h).padStart(2, "0")}:00`,
    volume: Math.round((base + morning * 0.75 + evening * 0.85) * 4200),
    capacity: 3600,
  };
});

function Dashboard() {
  const { name, isGuest } = useCurrentUser();
  const [seed, setSeed] = useState(100);
  const [rush, setRush] = useState(true);
  useEffect(() => {
    const id = setInterval(() => setSeed((s) => s + 1), 3500);
    return () => clearInterval(id);
  }, []);
  const congestion = useMemo(() => generateCongestion(seed, rush), [seed, rush]);

  const stats = useMemo(() => {
    const vals = CITY_ROADS.map((r) => congestion[r.id] ?? 1);
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    const heavy = CITY_ROADS.filter((r) => congestionLevel(congestion[r.id] ?? 1) === "high");
    const speed = CITY_ROADS.reduce((s, r) => s + r.speedLimit / (congestion[r.id] ?? 1), 0) / CITY_ROADS.length;
    const index = Math.round(((avg - 1) / 2) * 100);
    return { avg, heavy, speed, index };
  }, [congestion]);

  const incidents = stats.heavy.slice(0, 5).map((r, i) => ({
    id: r.id,
    where: `${getNode(r.from).name} → ${getNode(r.to).name}`,
    type: ["Heavy congestion", "Lane blockage", "Signal fault", "Accident reported", "Roadworks"][i % 5],
    factor: congestion[r.id] ?? 1,
    node: r.from,
  }));

  return (
    <AppShell
      title="Dashboard"
      subtitle={`Welcome${isGuest ? "" : " back"}, ${name}. Here's the live state of the city network.`}
      actions={
        <>
          <Button variant={rush ? "signal" : "glass"} size="sm" onClick={() => setRush((r) => !r)}>
            <TrafficCone /> {rush ? "Rush hour: ON" : "Rush hour: OFF"}
          </Button>
          <Button asChild variant="hero" size="sm">
            <Link to="/navigation"><Navigation /> Plan a route</Link>
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Congestion index" value={`${stats.index}%`} hint="0% = free flow, 100% = gridlock" icon={Gauge} tone={stats.index > 55 ? "red" : stats.index > 35 ? "amber" : "green"} />
        <StatCard label="Avg network speed" value={`${stats.speed.toFixed(0)} km/h`} hint="Weighted by congestion" icon={Car} tone="primary" />
        <StatCard label="Heavy roads" value={`${stats.heavy.length}/${CITY_ROADS.length}`} hint="Congestion factor ≥ 2.3×" icon={AlertTriangle} tone="red" />
        <StatCard label="Active signals" value="19" hint="All intersections reporting" icon={Radio} tone="green" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          eyebrow="Live network"
          title="City congestion map"
          actions={<span className="font-mono text-[11px] text-muted-foreground">refresh · 3.5s</span>}
        >
          <div className="aspect-[1000/640] rounded-lg bg-background/50">
            <CityMap congestion={congestion} incidents={incidents.map((i) => i.node)} />
          </div>
          <div className="mt-3"><MapLegend /></div>
        </Panel>

        <Panel eyebrow="Alerts" title="Incident feed">
          <ul className="space-y-2">
            {incidents.length === 0 && <li className="text-sm text-muted-foreground">No major incidents. Traffic is flowing smoothly.</li>}
            {incidents.map((i) => (
              <li key={i.id} className="flex items-start gap-3 rounded-lg border border-border bg-surface/60 p-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-signal-red shadow-[0_0_8px_var(--signal-red)]" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">{i.type}</p>
                  <p className="truncate text-xs text-muted-foreground">{i.where}</p>
                </div>
                <span className="font-mono text-xs text-signal-red">{i.factor.toFixed(1)}×</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-2 gap-2">
            {[
              { to: "/signals", label: "Signals", icon: TrafficCone },
              { to: "/algorithms", label: "DSA Explorer", icon: Binary },
            ].map((l) => (
              <Link key={l.to} to={l.to} className="group flex items-center justify-between rounded-lg border border-border bg-surface/60 p-3 text-sm text-foreground transition-colors hover:border-primary/40">
                <span className="flex items-center gap-2"><l.icon className="h-4 w-4 text-primary" />{l.label}</span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </Panel>
      </div>

      <Panel eyebrow="24-hour profile" title="Traffic volume vs road capacity" className="mt-4">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={hourly} margin={{ left: -10, right: 10, top: 10 }}>
              <defs>
                <linearGradient id="vol" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="hour" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} interval={2} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--foreground)" }} />
              <Area type="monotone" dataKey="capacity" stroke="var(--chart-4)" strokeDasharray="5 5" fill="none" name="Capacity" />
              <Area type="monotone" dataKey="volume" stroke="var(--chart-1)" strokeWidth={2} fill="url(#vol)" name="Vehicles / hr" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </AppShell>
  );
}

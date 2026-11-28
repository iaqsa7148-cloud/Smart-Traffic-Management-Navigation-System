import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowUpFromLine, Plus, Search, Shuffle } from "lucide-react";
import { useMemo, useState } from "react";

import { AppShell, Panel } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MinHeap } from "@/lib/dsa/heap";
import { Queue } from "@/lib/dsa/queue";
import { getNode, locationTrie } from "@/lib/dsa/graph";

export const Route = createFileRoute("/_authenticated/algorithms")({
  head: () => ({
    meta: [
      { title: "DSA Explorer — Smart Traffic Management & Navigation System" },
      { name: "description", content: "Interactive min-heap, queue and trie demos with complexity cheat sheet." },
      { property: "og:title", content: "DSA Explorer — Smart Traffic" },
      { property: "og:description", content: "Play with the data structures that power the system." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AlgorithmsPage,
});

function HeapTree({ keys }: { keys: number[] }) {
  const levels = Math.max(1, Math.ceil(Math.log2(keys.length + 1)));
  const W = 560;
  const H = levels * 70 + 20;
  const pos = (i: number) => {
    const level = Math.floor(Math.log2(i + 1));
    const idxInLevel = i - (2 ** level - 1);
    const slots = 2 ** level;
    return { x: ((idxInLevel + 0.5) / slots) * W, y: 30 + level * 70 };
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Min-heap tree">
      {keys.map((_, i) => {
        if (i === 0) return null;
        const p = pos(i);
        const q = pos((i - 1) >> 1);
        return <line key={`e${i}`} x1={q.x} y1={q.y} x2={p.x} y2={p.y} className="stroke-border" strokeWidth="2" />;
      })}
      {keys.map((k, i) => {
        const p = pos(i);
        return (
          <g key={`n${i}`} transform={`translate(${p.x} ${p.y})`}>
            <g className="animate-fade-up">
            <circle r="19" className={i === 0 ? "fill-primary" : "fill-surface-raised stroke-primary/40"} strokeWidth="1.5" />
            <text textAnchor="middle" y="5" className={`font-mono text-[13px] font-semibold ${i === 0 ? "fill-primary-foreground" : "fill-foreground"}`}>{k}</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

function HeapDemo() {
  const [heap] = useState(() => {
    const h = new MinHeap<number>();
    [42, 17, 63, 8, 25, 91, 33].forEach((k) => h.push(k, k));
    return h;
  });
  const [, force] = useState(0);
  const [val, setVal] = useState("");
  const [log, setLog] = useState<string[]>(["Heap initialised with 7 travel costs."]);
  const keys = heap.toArray().map((e) => e.key);

  const push = (k: number) => {
    heap.push(k, k);
    setLog((l) => [`push(${k}) → sift-up · O(log n)`, ...l].slice(0, 5));
    force((v) => v + 1);
  };
  return (
    <Panel eyebrow="Priority queue" title="Binary Min-Heap" actions={<span className="font-mono text-xs text-primary">size {keys.length}</span>}>
      <p className="text-sm text-muted-foreground">Dijkstra and A* keep the frontier here: the cheapest node is always at the root.</p>
      <div className="mt-4 rounded-lg bg-background/50 p-2">
        {keys.length ? <HeapTree keys={keys} /> : <p className="py-10 text-center text-sm text-muted-foreground">Heap is empty</p>}
      </div>
      <div className="mt-3 flex flex-wrap gap-1 font-mono text-xs">
        {keys.map((k, i) => (
          <span key={i} className={`rounded border px-2 py-1 ${i === 0 ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>[{i}] {k}</span>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Input value={val} onChange={(e) => setVal(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))} placeholder="Cost" className="h-9 w-24 bg-surface/70" />
        <Button size="sm" variant="hero" onClick={() => { if (val) { push(+val); setVal(""); } }} disabled={keys.length >= 15 || !val}><Plus /> Push</Button>
        <Button size="sm" variant="glass" onClick={() => push(Math.floor(Math.random() * 99) + 1)} disabled={keys.length >= 15}><Shuffle /> Random</Button>
        <Button size="sm" variant="signal" disabled={!keys.length} onClick={() => { const e = heap.pop(); setLog((l) => [`pop() → ${e?.key} · sift-down · O(log n)`, ...l].slice(0, 5)); force((v) => v + 1); }}>Extract min</Button>
      </div>
      <ul className="mt-3 space-y-1 font-mono text-[11px] text-muted-foreground">
        {log.map((l, i) => <li key={i} className={i === 0 ? "text-foreground" : undefined}>› {l}</li>)}
      </ul>
    </Panel>
  );
}

function QueueDemo() {
  const [q] = useState(() => {
    const x = new Queue<number>(4);
    [1, 2, 3].forEach((n) => x.enqueue(n));
    return x;
  });
  const [next, setNext] = useState(4);
  const [, force] = useState(0);
  const [last, setLast] = useState<string>("3 vehicles waiting at the red light.");
  const items = q.toArray();
  return (
    <Panel eyebrow="FIFO" title="Lane Queue (circular buffer)" actions={<span className="font-mono text-xs text-primary">size {items.length}</span>}>
      <p className="text-sm text-muted-foreground">Each signal approach stores vehicles in arrival order. Enqueue and dequeue are O(1).</p>
      <div className="mt-5 flex items-center gap-2 overflow-x-auto rounded-lg bg-background/50 p-4">
        <span className="shrink-0 font-mono text-[10px] uppercase text-signal-green">front ▶</span>
        {items.length === 0 && <span className="text-sm text-muted-foreground">Lane is clear</span>}
        {items.map((n, i) => (
          <span key={n} className={`flex h-11 w-14 shrink-0 animate-fade-up items-center justify-center rounded-md border font-mono text-sm ${i === 0 ? "border-signal-green bg-signal-green/15 text-signal-green" : "border-primary/40 bg-primary/10 text-foreground"}`}>
            🚗{n}
          </span>
        ))}
        <span className="ml-auto shrink-0 font-mono text-[10px] uppercase text-muted-foreground">◀ rear</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="hero" disabled={items.length >= 9} onClick={() => { q.enqueue(next); setLast(`enqueue(car ${next}) at rear`); setNext((n) => n + 1); force((v) => v + 1); }}><ArrowDownToLine /> Enqueue car</Button>
        <Button size="sm" variant="signal" disabled={!items.length} onClick={() => { const c = q.dequeue(); setLast(`dequeue() → car ${c} crosses on green`); force((v) => v + 1); }}><ArrowUpFromLine /> Dequeue (green)</Button>
      </div>
      <p className="mt-3 font-mono text-[11px] text-foreground">› {last}</p>
    </Panel>
  );
}

function TrieDemo() {
  const [q, setQ] = useState("");
  const ids = useMemo(() => locationTrie().search(q), [q]);
  return (
    <Panel eyebrow="Prefix tree" title="Trie location search">
      <p className="text-sm text-muted-foreground">Every word of every location is inserted. Lookup costs O(p) for a prefix of length p — map size doesn't matter.</p>
      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “st”, “gr” or “h”" className="h-11 bg-surface/70 pl-9" />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-xs">
        <span className="text-muted-foreground">path:</span>
        <span className="rounded border border-border px-1.5 py-0.5 text-muted-foreground">root</span>
        {q.toLowerCase().split("").map((ch, i) => (
          <span key={i} className="flex items-center gap-1.5"><span className="text-muted-foreground">→</span><span className="rounded border border-primary/50 bg-primary/10 px-1.5 py-0.5 text-primary">{ch === " " ? "␣" : ch}</span></span>
        ))}
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {q && ids.length === 0 && <li className="text-sm text-muted-foreground">No match</li>}
        {ids.map((id) => (
          <li key={id} className="rounded-lg border border-border bg-surface/60 px-3 py-2 text-sm text-foreground">{getNode(id).name}</li>
        ))}
      </ul>
    </Panel>
  );
}

const cheats = [
  ["Graph (adjacency list)", "O(1) add edge", "O(deg v) neighbours", "O(V + E)"],
  ["Binary heap", "O(log n) push", "O(log n) pop · O(1) peek", "O(n)"],
  ["Circular queue", "O(1) enqueue", "O(1) dequeue", "O(n)"],
  ["Trie", "O(L) insert", "O(p) prefix search", "O(Σ L)"],
  ["Hash map", "O(1) avg insert", "O(1) avg lookup", "O(n)"],
];

function AlgorithmsPage() {
  return (
    <AppShell title="DSA Explorer" subtitle="Hands-on playgrounds for the data structures inside the routing engine and signal controller.">
      <div className="grid gap-4 xl:grid-cols-2">
        <HeapDemo />
        <div className="space-y-4">
          <QueueDemo />
          <TrieDemo />
        </div>
      </div>
      <Panel eyebrow="Reference" title="Big-O cheat sheet" className="mt-4">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              <tr><th className="pb-3 text-left">Structure</th><th className="pb-3 text-left">Insert</th><th className="pb-3 text-left">Access / Remove</th><th className="pb-3 text-left">Space</th></tr>
            </thead>
            <tbody>
              {cheats.map((r) => (
                <tr key={r[0]} className="border-t border-border">
                  <td className="py-3 font-medium text-foreground">{r[0]}</td>
                  <td className="py-3 font-mono text-xs text-primary">{r[1]}</td>
                  <td className="py-3 font-mono text-xs text-primary">{r[2]}</td>
                  <td className="py-3 font-mono text-xs text-muted-foreground">{r[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </AppShell>
  );
}

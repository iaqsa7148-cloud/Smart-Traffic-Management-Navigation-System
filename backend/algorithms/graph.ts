import { MinHeap } from "./heap";
import { Queue } from "./queue";
import { Trie } from "./trie";

export type NodeKind = "hub" | "landmark" | "residential" | "commercial";

export interface CityNode {
  id: string;
  name: string;
  x: number;
  y: number;
  kind: NodeKind;
}

export interface Road {
  id: string;
  from: string;
  to: string;
  lengthKm: number;
  speedLimit: number; // km/h
  lanes: number;
}

export interface Edge {
  to: string;
  roadId: string;
  weight: number;
}

export type Graph = Map<string, Edge[]>;
export type WeightMode = "distance" | "time";
export type Algorithm = "dijkstra" | "astar" | "bfs";

export interface SearchResult {
  algorithm: Algorithm;
  found: boolean;
  path: string[];
  cost: number;
  visited: string[];
  explored: number;
  timeMs: number;
}

/** Map scale: 1 SVG unit = 0.02 km. */
export const KM_PER_UNIT = 0.02;
export const MAX_SPEED = 80;

export const CITY_NODES: CityNode[] = [
  { id: "A", name: "International Airport", x: 90, y: 90, kind: "hub" },
  { id: "B", name: "North Harbor", x: 300, y: 60, kind: "commercial" },
  { id: "C", name: "University Campus", x: 520, y: 95, kind: "landmark" },
  { id: "D", name: "Tech Park", x: 760, y: 70, kind: "commercial" },
  { id: "E", name: "Lakeside Heights", x: 930, y: 165, kind: "residential" },
  { id: "F", name: "Old Town", x: 165, y: 250, kind: "residential" },
  { id: "G", name: "Central Station", x: 400, y: 235, kind: "hub" },
  { id: "H", name: "City Hall", x: 600, y: 240, kind: "landmark" },
  { id: "I", name: "Financial District", x: 805, y: 265, kind: "commercial" },
  { id: "J", name: "West Gate", x: 60, y: 405, kind: "residential" },
  { id: "K", name: "Riverside", x: 265, y: 385, kind: "residential" },
  { id: "L", name: "Grand Mall", x: 470, y: 395, kind: "commercial" },
  { id: "M", name: "National Stadium", x: 680, y: 405, kind: "landmark" },
  { id: "N", name: "General Hospital", x: 905, y: 425, kind: "landmark" },
  { id: "O", name: "Industrial Zone", x: 140, y: 560, kind: "commercial" },
  { id: "P", name: "Green Park", x: 355, y: 545, kind: "residential" },
  { id: "Q", name: "Metro Depot", x: 560, y: 560, kind: "hub" },
  { id: "R", name: "Harbor Bridge", x: 765, y: 565, kind: "landmark" },
  { id: "S", name: "East Terminal", x: 950, y: 585, kind: "hub" },
];

const ROAD_PAIRS: [string, string, number, number][] = [
  // from, to, curvature (>=1), speed limit
  ["A", "B", 1.08, 80], ["A", "F", 1.05, 60], ["B", "C", 1.1, 60], ["B", "G", 1.12, 50],
  ["C", "D", 1.04, 70], ["C", "H", 1.15, 50], ["C", "G", 1.06, 50], ["D", "E", 1.1, 70],
  ["D", "I", 1.05, 60], ["D", "H", 1.2, 50], ["E", "I", 1.08, 60], ["E", "N", 1.12, 70],
  ["F", "G", 1.05, 50], ["F", "J", 1.1, 60], ["F", "K", 1.08, 40], ["G", "H", 1.02, 50],
  ["G", "L", 1.1, 40], ["G", "K", 1.12, 40], ["H", "I", 1.04, 60], ["H", "M", 1.1, 50],
  ["H", "L", 1.14, 40], ["I", "M", 1.12, 50], ["I", "N", 1.06, 60], ["J", "K", 1.05, 50],
  ["J", "O", 1.1, 60], ["K", "L", 1.04, 50], ["K", "P", 1.1, 40], ["L", "M", 1.03, 60],
  ["L", "Q", 1.1, 50], ["M", "N", 1.06, 60], ["M", "R", 1.12, 50], ["N", "S", 1.1, 70],
  ["O", "P", 1.06, 60], ["P", "Q", 1.04, 60], ["Q", "R", 1.05, 70], ["R", "S", 1.08, 80],
];

export const NODE_BY_ID: Record<string, CityNode> = Object.fromEntries(
  CITY_NODES.map((n) => [n.id, n]),
);

export function getNode(id: string): CityNode {
  const n = NODE_BY_ID[id];
  if (!n) throw new Error(`Unknown location ${id}`);
  return n;
}

export function euclidKm(a: CityNode, b: CityNode): number {
  return Math.hypot(a.x - b.x, a.y - b.y) * KM_PER_UNIT;
}

export const CITY_ROADS: Road[] = ROAD_PAIRS.map(([from, to, curve, speed], i) => ({
  id: `r${i}`,
  from,
  to,
  lengthKm: +(euclidKm(getNode(from), getNode(to)) * curve).toFixed(3),
  speedLimit: speed,
  lanes: speed >= 70 ? 3 : speed >= 50 ? 2 : 1,
}));

const ROAD_BY_PAIR = new Map<string, Road>();
for (const r of CITY_ROADS) {
  ROAD_BY_PAIR.set(`${r.from}-${r.to}`, r);
  ROAD_BY_PAIR.set(`${r.to}-${r.from}`, r);
}

export function roadBetween(a: string, b: string): Road | undefined {
  return ROAD_BY_PAIR.get(`${a}-${b}`);
}

/** Travel time in minutes for a road under a congestion factor (>= 1). */
export function travelMinutes(road: Road, congestion = 1): number {
  return (road.lengthKm / road.speedLimit) * 60 * Math.max(1, congestion);
}

export type Congestion = Record<string, number>;

/** Deterministic PRNG so simulations are reproducible. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Congestion factor per road in [1, 3]; rush hour pushes central roads up. */
export function generateCongestion(seed: number, rushHour = false): Congestion {
  const rand = mulberry32(seed);
  const out: Congestion = {};
  for (const r of CITY_ROADS) {
    const a = getNode(r.from);
    const b = getNode(r.to);
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    const centrality = 1 - Math.min(1, Math.hypot(cx - 500, cy - 310) / 520);
    let c = 1 + rand() * rand() * 1.2 + centrality * 0.35;
    if (rushHour) c += centrality * centrality * 1.3 + rand() * 0.35;
    out[r.id] = +Math.min(3, c).toFixed(2);
  }
  return out;
}

export function buildGraph(mode: WeightMode, congestion: Congestion = {}): Graph {
  const g: Graph = new Map(CITY_NODES.map((n) => [n.id, [] as Edge[]]));
  for (const r of CITY_ROADS) {
    const weight = mode === "distance" ? r.lengthKm : travelMinutes(r, congestion[r.id] ?? 1);
    g.get(r.from)!.push({ to: r.to, roadId: r.id, weight });
    g.get(r.to)!.push({ to: r.from, roadId: r.id, weight });
  }
  return g;
}

function reconstruct(prev: Map<string, string>, start: string, goal: string): string[] {
  const path: string[] = [];
  let cur: string | undefined = goal;
  while (cur !== undefined) {
    path.push(cur);
    if (cur === start) break;
    cur = prev.get(cur);
  }
  path.reverse();
  return path[0] === start ? path : [];
}

function pathCost(g: Graph, path: string[]): number {
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const e = g.get(path[i]!)!.find((x) => x.to === path[i + 1]);
    total += e ? e.weight : 0;
  }
  return total;
}

const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

/** Dijkstra with a binary min-heap: O((V + E) log V). */
export function dijkstra(g: Graph, start: string, goal: string): SearchResult {
  const t0 = now();
  const dist = new Map<string, number>([[start, 0]]);
  const prev = new Map<string, string>();
  const done = new Set<string>();
  const visited: string[] = [];
  const pq = new MinHeap<string>();
  pq.push(start, 0);
  while (!pq.isEmpty()) {
    const { value: u, key: d } = pq.pop()!;
    if (done.has(u)) continue;
    done.add(u);
    visited.push(u);
    if (u === goal) break;
    for (const e of g.get(u) ?? []) {
      const nd = d + e.weight;
      if (nd < (dist.get(e.to) ?? Infinity)) {
        dist.set(e.to, nd);
        prev.set(e.to, u);
        pq.push(e.to, nd);
      }
    }
  }
  const path = done.has(goal) ? reconstruct(prev, start, goal) : [];
  return {
    algorithm: "dijkstra",
    found: path.length > 0,
    path,
    cost: dist.get(goal) ?? Infinity,
    visited,
    explored: visited.length,
    timeMs: now() - t0,
  };
}

/** A* with an admissible straight-line heuristic. Same worst case as Dijkstra, explores fewer nodes. */
export function aStar(g: Graph, start: string, goal: string, mode: WeightMode): SearchResult {
  const t0 = now();
  const goalNode = getNode(goal);
  const h = (id: string) => {
    const km = euclidKm(getNode(id), goalNode);
    return mode === "distance" ? km : (km / MAX_SPEED) * 60;
  };
  const gScore = new Map<string, number>([[start, 0]]);
  const prev = new Map<string, string>();
  const closed = new Set<string>();
  const visited: string[] = [];
  const open = new MinHeap<string>();
  open.push(start, h(start));
  while (!open.isEmpty()) {
    const { value: u } = open.pop()!;
    if (closed.has(u)) continue;
    closed.add(u);
    visited.push(u);
    if (u === goal) break;
    const gu = gScore.get(u)!;
    for (const e of g.get(u) ?? []) {
      if (closed.has(e.to)) continue;
      const tentative = gu + e.weight;
      if (tentative < (gScore.get(e.to) ?? Infinity)) {
        gScore.set(e.to, tentative);
        prev.set(e.to, u);
        open.push(e.to, tentative + h(e.to));
      }
    }
  }
  const path = closed.has(goal) ? reconstruct(prev, start, goal) : [];
  return {
    algorithm: "astar",
    found: path.length > 0,
    path,
    cost: gScore.get(goal) ?? Infinity,
    visited,
    explored: visited.length,
    timeMs: now() - t0,
  };
}

/** Breadth-first search: fewest intersections (hops), ignores weights. O(V + E). */
export function bfs(g: Graph, start: string, goal: string): SearchResult {
  const t0 = now();
  const prev = new Map<string, string>();
  const seen = new Set<string>([start]);
  const visited: string[] = [];
  const q = new Queue<string>();
  q.enqueue(start);
  while (!q.isEmpty()) {
    const u = q.dequeue()!;
    visited.push(u);
    if (u === goal) break;
    for (const e of g.get(u) ?? []) {
      if (!seen.has(e.to)) {
        seen.add(e.to);
        prev.set(e.to, u);
        q.enqueue(e.to);
      }
    }
  }
  const path = seen.has(goal) ? reconstruct(prev, start, goal) : [];
  return {
    algorithm: "bfs",
    found: path.length > 0,
    path,
    cost: path.length ? pathCost(g, path) : Infinity,
    visited,
    explored: visited.length,
    timeMs: now() - t0,
  };
}

export function runAlgorithm(
  algo: Algorithm,
  g: Graph,
  start: string,
  goal: string,
  mode: WeightMode,
): SearchResult {
  if (algo === "astar") return aStar(g, start, goal, mode);
  if (algo === "bfs") return bfs(g, start, goal);
  return dijkstra(g, start, goal);
}

/** Real-world distance (km) and ETA (min) of a path under current congestion. */
export function routeSummary(path: string[], congestion: Congestion) {
  let km = 0;
  let minutes = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const r = roadBetween(path[i]!, path[i + 1]!);
    if (!r) continue;
    km += r.lengthKm;
    minutes += travelMinutes(r, congestion[r.id] ?? 1);
  }
  return { km, minutes };
}

export const ALGORITHM_INFO: Record<
  Algorithm,
  { name: string; short: string; time: string; space: string; structure: string; optimal: string }
> = {
  dijkstra: {
    name: "Dijkstra's Algorithm",
    short: "Dijkstra",
    time: "O((V + E) log V)",
    space: "O(V)",
    structure: "Binary Min-Heap",
    optimal: "Yes — shortest weighted path",
  },
  astar: {
    name: "A* Search",
    short: "A*",
    time: "O((V + E) log V)",
    space: "O(V)",
    structure: "Min-Heap + Heuristic",
    optimal: "Yes — with admissible heuristic",
  },
  bfs: {
    name: "Breadth-First Search",
    short: "BFS",
    time: "O(V + E)",
    space: "O(V)",
    structure: "FIFO Queue",
    optimal: "Fewest stops only",
  },
};

let cachedTrie: Trie | null = null;
export function locationTrie(): Trie {
  if (!cachedTrie) {
    cachedTrie = new Trie();
    for (const n of CITY_NODES) cachedTrie.insert(n.name, n.id);
  }
  return cachedTrie;
}

export function congestionLevel(c: number): "low" | "medium" | "high" {
  if (c < 1.6) return "low";
  if (c < 2.3) return "medium";
  return "high";
}

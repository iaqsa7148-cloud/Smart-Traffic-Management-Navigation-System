import { MinHeap } from "./heap";     // Dijkstra/A* ke liye
import { Queue } from "./queue";      // BFS ke liye
import { Trie } from "./trie";        // location search ke liye

export type NodeKind = "hub" | "landmark" | "residential" | "commercial"; // jagh ki qisam ho sakti hain

export interface CityNode {           // ek jagah ka data (struct)
  id: string;                         // chhota naam: "A", "B", ...
  name: string;                       // poora naam: "International Airport"
  x: number;                          // map par x position
  y: number;                          // map par y position
  kind: NodeKind;                     // qisam
}

export interface Road {               // ek sarak ka data 
  id: string;                         // "r0", "r1", ...
  from: string;                       // shuru ki jagah ka id
  to: string;                         // aakhir ki jagah ka id
  lengthKm: number;                   // lambai km mein
  speedLimit: number;                 // rafter hadd km/h
  lanes: number;                      // lanes ki tadaad
}

export interface Edge {               // adjacency list ki ek entry: "yahan se is padosi tak"
  to: string;                         // padosi ka id
  roadId: string;                     // kaunsi sarak
  weight: number;                     // is raaste ka kharch (km ya minutes)
}

export type Graph = Map<string, Edge[]>;  // GRAPH = har node id -> uske Edges ki list (adjacency list)
export type WeightMode = "distance" | "time";           // 2 modes
export type Algorithm = "dijkstra" | "astar" | "bfs";   // 3 algorithms

export interface SearchResult {       // algorithm ka result
  algorithm: Algorithm;               // kaunsa chala
  found: boolean;                     // raasta mila?
  path: string[];                     // raasta: ["A","B","S"]
  cost: number;                       // kul kharch
  visited: string[];                  // kin nodes ko dekha (animation ke liye)
  explored: number;                   // kitne nodes dekhe
  timeMs: number;                     // kitna time laga
}

/** Map scale: 1 SVG unit = 0.02 km. */
export const KM_PER_UNIT = 0.02;  // map ki 1 unit = 0.02 km (map ko km mein badalne ke liye)
export const MAX_SPEED = 80;      // sab se zyada rafter (A* ke heuristic mein kaam aayegi)

export const CITY_NODES: CityNode[] = [ //19 jgha ki list 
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

const ROAD_PAIRS: [string, string, number, number][] = [  //36 sarkon ki list 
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
//[kahan se, kahan tak, tedha-pan, rafter hadd].
export const NODE_BY_ID: Record<string, CityNode> = Object.fromEntries( //id se node ka hash map 
  CITY_NODES.map((n) => [n.id, n]),       // har node ko ["A", node] jodi bana do, phir object bana do
);

export function getNode(id: string): CityNode {   //id se node lena(x,y,name)
  const n = NODE_BY_ID[id];
  if (!n) throw new Error(`Unknown location ${id}`);
  return n;
}

export function euclidKm(a: CityNode, b: CityNode): number { //do jgha ka beech seedhi doori (km)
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

export function roadBetween(a: string, b: string): Road | undefined { //do nodes ka beech ki sarka 
  return ROAD_BY_PAIR.get(`${a}-${b}`);
}

/** Travel time in minutes for a road under a congestion factor (>= 1). */
export function travelMinutes(road: Road, congestion = 1): number {  //sarak par time 
  return (road.lengthKm / road.speedLimit) * 60 * Math.max(1, congestion);
}

export type Congestion = Record<string, number>;

/** Deterministic PRNG so simulations are reproducible. */
export function mulberry32(seed: number) {  //seeded random generator , for result reproducible 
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
export function generateCongestion(seed: number, rushHour = false): Congestion {  //har sarak par traffic factor kitna hai 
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

export function buildGraph(mode: WeightMode, congestion: Congestion = {}): Graph {   //adjancey list banata hai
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
//"Finds the minimum-weight path using a binary min-heap."
//Sab se kam weight wala raasta
export function dijkstra(g: Graph, start: string, goal: string): SearchResult {
  const t0 = now();                                  // shuru ka waqt
  const dist = new Map<string, number>([[start, 0]]);// start tak kharch 0
  const prev = new Map<string, string>();            // kis se aaye
  const done = new Set<string>();                    // final ho chuke nodes
  const visited: string[] = [];                      // dekhne ki tarteeb (animation ke liye)
  const pq = new MinHeap<string>();                  // min-heap (frontier)
  pq.push(start, 0);                                 // start ko heap mein, key = 0
  while (!pq.isEmpty()) {                            // jab tak heap khali na ho
    const { value: u, key: d } = pq.pop()!;          // sab se sasta node nikalo: u = node, d = kharch
    if (done.has(u)) continue;                       // pehle hi final ho chuka? chhor do (puraani entry)
    done.add(u);                                     // ab ye final hai
    visited.push(u);                                 // dekhe gaye nodes mein likho
    if (u === goal) break;                           // goal mil gaya, ruk jao (early stop)
    for (const e of g.get(u) ?? []) {                // u ke har padosi e ke liye
      const nd = d + e.weight;                       // naya kharch: abhi tak + is sarak ka
      if (nd < (dist.get(e.to) ?? Infinity)) {       // kya ye pehle se behtar hai?
        dist.set(e.to, nd);                          // behtar kharch likh do
        prev.set(e.to, u);                           // is tak u se aaye
        pq.push(e.to, nd);                           // heap mein dalo (naye kharch ke saath)
      }
    }
  }
  const path = done.has(goal) ? reconstruct(prev, start, goal) : []; // goal final hua to raasta banao
  return {
    algorithm: "dijkstra",
    found: path.length > 0,                          // raasta mila ya nahi
    path,                                            // raasta
    cost: dist.get(goal) ?? Infinity,                // kul kharch (na mile to Infinity)
    visited,                                         // dekhe gaye nodes
    explored: visited.length,                        // kitne node dekhe
    timeMs: now() - t0,                              // kitna waqt laga
  };
}

/** A* with an admissible straight-line heuristic. Same worst case as Dijkstra, explores fewer nodes. */
//Wahi raasta, kam nodes dekh kar
//"Dijkstra guided by an admissible straight-line heuristic."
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
//Sab se kam sarkon wala raasta
//"Finds the path with fewest roads using a FIFO queue, ignoring weights.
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

export function runAlgorithm( //name se algorithm chunta hai 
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
export function routeSummary(path: string[], congestion: Congestion) { // rasta ka real Km aur ETA compute krna 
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

export const ALGORITHM_INFO: Record< //Algorithms ke naam aur complexity ka text , 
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
export function locationTrie(): Trie { //Builds the location trie once and reuses it.
  if (!cachedTrie) {
    cachedTrie = new Trie();
    for (const n of CITY_NODES) cachedTrie.insert(n.name, n.id);
  }
  return cachedTrie;
}

export function congestionLevel(c: number): "low" | "medium" | "high" { //Congestion ko low/medium/high mein badalna
  if (c < 1.6) return "low"; 
  if (c < 2.3) return "medium";
  return "high";
}

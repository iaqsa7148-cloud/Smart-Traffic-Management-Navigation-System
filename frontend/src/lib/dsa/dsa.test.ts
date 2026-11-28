import { describe, expect, it } from "vitest";

import { MinHeap, MaxHeap } from "./heap";
import { Queue } from "./queue";
import { Trie } from "./trie";
import {
  aStar,
  bfs,
  buildGraph,
  CITY_NODES,
  dijkstra,
  generateCongestion,
  type Graph,
} from "./graph";
import { addEmergency, avgWait, createSim, step } from "./signals";
import { mulberry32 } from "./graph";

describe("MinHeap", () => {
  it("pops keys in ascending order", () => {
    const h = new MinHeap<string>();
    [5, 1, 9, 3, 7, 2].forEach((k) => h.push(`n${k}`, k));
    const out: number[] = [];
    while (!h.isEmpty()) out.push(h.pop()!.key);
    expect(out).toEqual([1, 2, 3, 5, 7, 9]);
  });

  it("MaxHeap pops the largest key first", () => {
    const h = new MaxHeap<string>();
    [4, 10, 2].forEach((k) => h.push(`n${k}`, k));
    expect(h.pop()!.key).toBe(10);
  });
});

describe("Queue", () => {
  it("is first-in first-out across buffer growth", () => {
    const q = new Queue<number>(2);
    for (let i = 1; i <= 5; i++) q.enqueue(i);
    expect(q.dequeue()).toBe(1);
    q.enqueue(6);
    expect(q.toArray()).toEqual([2, 3, 4, 5, 6]);
  });
});

describe("Trie", () => {
  it("finds locations by any word prefix", () => {
    const t = new Trie();
    t.insert("Central Station", "G");
    t.insert("City Hall", "H");
    expect(t.search("sta").sort()).toEqual(["G"]);
    expect(t.search("c").sort()).toEqual(["G", "H"]);
    expect(t.search("zzz")).toEqual([]);
  });
});

const tiny: Graph = new Map([
  ["A", [{ to: "B", roadId: "1", weight: 1 }, { to: "C", roadId: "2", weight: 10 }]],
  ["B", [{ to: "A", roadId: "1", weight: 1 }, { to: "D", roadId: "3", weight: 2 }]],
  ["C", [{ to: "A", roadId: "2", weight: 10 }, { to: "D", roadId: "4", weight: 1 }]],
  ["D", [{ to: "B", roadId: "3", weight: 2 }, { to: "C", roadId: "4", weight: 1 }]],
]);

describe("Shortest paths", () => {
  it("Dijkstra takes the cheaper longer route", () => {
    const r = dijkstra(tiny, "A", "C");
    expect(r.path).toEqual(["A", "B", "D", "C"]);
    expect(r.cost).toBe(4);
  });

  it("BFS takes the route with fewest stops", () => {
    const r = bfs(tiny, "A", "C");
    expect(r.path).toEqual(["A", "C"]);
  });

  it("A* matches Dijkstra's cost on every city pair", () => {
    for (const mode of ["distance", "time"] as const) {
      const g = buildGraph(mode, generateCongestion(7, true));
      for (const a of CITY_NODES) {
        for (const b of CITY_NODES) {
          if (a.id === b.id) continue;
          const d = dijkstra(g, a.id, b.id);
          const s = aStar(g, a.id, b.id, mode);
          expect(s.cost).toBeCloseTo(d.cost, 6);
          expect(s.explored).toBeLessThanOrEqual(d.explored);
        }
      }
    }
  });
});

describe("Signal controller", () => {
  it("adaptive control lowers average wait versus fixed timing", () => {
    const run = (strategy: "fixed" | "adaptive") => {
      const s = createSim(strategy);
      const rand = mulberry32(42);
      for (let i = 0; i < 600; i++) step(s, 0.45, rand);
      return avgWait(s);
    };
    expect(run("adaptive")).toBeLessThan(run("fixed"));
  });

  it("adaptive control clears an emergency vehicle within 3 ticks", () => {
    const s = createSim("adaptive");
    const rand = mulberry32(1);
    for (let i = 0; i < 20; i++) step(s, 0.4, rand);
    const dir = s.green === "W" ? "E" : "W";
    addEmergency(s, dir);
    for (let i = 0; i < 3; i++) step(s, 0.4, rand);
    expect(s.emergenciesCleared).toBe(1);
  });
});

import { MaxHeap } from "./heap";
import { Queue } from "./queue";

export type Dir = "N" | "E" | "S" | "W";
export const DIRS: Dir[] = ["N", "E", "S", "W"];
export const DIR_LABEL: Record<Dir, string> = { N: "North", E: "East", S: "South", W: "West" };

export type Strategy = "fixed" | "adaptive";

export interface Car {
  id: number;
  arrivedAt: number;
  emergency: boolean;
}

export interface SimState { //konsi halat mei 
  tick: number; //konsa qadam pe  
  queues: Record<Dir, Queue<Car>>; //abhi kaunsi taraf green hai 
  green: Dir; //kaunsi taraf green hai 
  phaseTicks: number; //is green ko kitna tick hoga 
  served: number;//kitni gariya nikal gayi 
  totalWait: number;
  maxQueue: number; //ab tak ki sab se lambi queue 
  nextId: number;
  strategy: Strategy; //fixed ya adaptive choose krna
  emergenciesCleared: number; //kitni emergency gariya nikal gayi 
}

export const FIXED_GREEN = 6; //fixed mei green 
export const MIN_GREEN = 2; //adaptive mei green min
export const MAX_GREEN = 10;
export const DISCHARGE_PER_TICK = 2;
export const LANE_WEIGHT: Record<Dir, number> = { N: 1.35, E: 0.75, S: 1.05, W: 0.55 };

export function createSim(strategy: Strategy): SimState { //new chock banana kaliya 
  return {
    tick: 0,
    queues: { N: new Queue(), E: new Queue(), S: new Queue(), W: new Queue() },
    green: "N",
    phaseTicks: 0,
    served: 0,
    totalWait: 0,
    maxQueue: 0,
    nextId: 1,
    strategy,
    emergenciesCleared: 0,
  };
}

export function lanePriority(q: Queue<Car>, tick: number): number { //ek lana ka priority score 
  const items = q.toArray();
  if (items.length === 0) return 0;
  const emergency = items.some((c) => c.emergency) ? 1000 : 0;
  const headWait = tick - items[0]!.arrivedAt;
  return emergency + items.length * 1.0 + headWait * 0.35;
}

/** Builds the priority heap the adaptive controller uses to pick the next green. */
export function buildPriorityHeap(s: SimState): MaxHeap<Dir> { //4 lanes ko max-heap main dalta hai 
  const heap = new MaxHeap<Dir>();
  for (const d of DIRS) heap.push(d, lanePriority(s.queues[d], s.tick));
  return heap;
}

function chooseNext(s: SimState): Dir { //next green kisko dei 
  if (s.strategy === "fixed") {
    return DIRS[(DIRS.indexOf(s.green) + 1) % DIRS.length]!;
  }
  const heap = buildPriorityHeap(s);
  const top = heap.pop()!;
  return top.key > 0 ? top.value : s.green;
}

function shouldSwitch(s: SimState): boolean { //green abhi badalna hai ka nhi 
  if (s.strategy === "fixed") return s.phaseTicks >= FIXED_GREEN;
  const cur = s.queues[s.green];
  const emergencyElsewhere = DIRS.some(
    (d) => d !== s.green && s.queues[d].toArray().some((c) => c.emergency),
  );
  const emergencyHere = cur.toArray().some((c) => c.emergency);
  if (emergencyElsewhere && !emergencyHere) return true;
  if (s.phaseTicks < MIN_GREEN) return false;
  if (cur.isEmpty() || s.phaseTicks >= MAX_GREEN) return true;
  const heap = buildPriorityHeap(s);
  const top = heap.peek()!;
  return top.value !== s.green && top.key > lanePriority(cur, s.tick) * 1.6;
}

/** Advances the simulation by one tick. `rand` returns [0,1). Mutates and returns state. */
export function step(s: SimState, arrivalRate: number, rand: () => number): SimState { //ak tick ko aga barhana kaliya 
  s.tick++;
  // Arrivals
  for (const d of DIRS) {
    const p = Math.min(0.95, arrivalRate * LANE_WEIGHT[d]);
    if (rand() < p) s.queues[d].enqueue({ id: s.nextId++, arrivedAt: s.tick, emergency: false });
  }
  // Phase control
  s.phaseTicks++;
  if (shouldSwitch(s)) {
    const next = chooseNext(s);
    if (next !== s.green) {
      s.green = next;
      s.phaseTicks = 0;
    } else if (s.strategy === "fixed") {
      s.phaseTicks = 0;
    }
  }
  // Discharge from the green lane (FIFO)
  const q = s.queues[s.green];
  for (let i = 0; i < DISCHARGE_PER_TICK && !q.isEmpty(); i++) {
    const car = q.dequeue()!;
    s.served++;
    s.totalWait += s.tick - car.arrivedAt;
    if (car.emergency) s.emergenciesCleared++;
  }
  for (const d of DIRS) s.maxQueue = Math.max(s.maxQueue, s.queues[d].size);
  return s;
}

export function addEmergency(s: SimState, dir: Dir): void { //emergency gari bhejna 
  s.queues[dir].enqueue({ id: s.nextId++, arrivedAt: s.tick, emergency: true });
}

export function avgWait(s: SimState): number { //average waiting time per vehical 
  return s.served ? s.totalWait / s.served : 0;
}

export function totalQueued(s: SimState): number { //total cars count 
  return DIRS.reduce((sum, d) => sum + s.queues[d].size, 0);
}

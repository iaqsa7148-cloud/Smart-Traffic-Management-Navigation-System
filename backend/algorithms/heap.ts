/** Binary min-heap keyed by a number. push/pop are O(log n), peek is O(1). */
export interface HeapEntry<T> {
  key: number;
  value: T;
}

export class MinHeap<T> {
  private data: HeapEntry<T>[] = [];

  get size(): number {
    return this.data.length;
  }

  isEmpty(): boolean {
    return this.data.length === 0;
  }

  peek(): HeapEntry<T> | undefined {
    return this.data[0];
  }

  push(value: T, key: number): void {
    this.data.push({ key, value });
    this.siftUp(this.data.length - 1);
  }

  pop(): HeapEntry<T> | undefined {
    if (this.data.length === 0) return undefined;
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      this.siftDown(0);
    }
    return top;
  }

  /** Snapshot of the internal array (heap order), used by visualizers. */
  toArray(): HeapEntry<T>[] {
    return [...this.data];
  }

  private siftUp(i: number): void {
    const d = this.data;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      const p = d[parent]!;
      const c = d[i]!;
      if (p.key <= c.key) break;
      d[parent] = c;
      d[i] = p;
      i = parent;
    }
  }

  private siftDown(i: number): void {
    const d = this.data;
    const n = d.length;
    for (;;) {
      const l = 2 * i + 1;
      const r = l + 1;
      let smallest = i;
      if (l < n && d[l]!.key < d[smallest]!.key) smallest = l;
      if (r < n && d[r]!.key < d[smallest]!.key) smallest = r;
      if (smallest === i) break;
      const tmp = d[smallest]!;
      d[smallest] = d[i]!;
      d[i] = tmp;
      i = smallest;
    }
  }
}

/** Max-heap built on MinHeap by negating keys. */
export class MaxHeap<T> {
  private heap = new MinHeap<T>();
  get size() {
    return this.heap.size;
  }
  push(value: T, key: number) {
    this.heap.push(value, -key);
  }
  pop(): HeapEntry<T> | undefined {
    const e = this.heap.pop();
    return e ? { key: -e.key, value: e.value } : undefined;
  }
  peek(): HeapEntry<T> | undefined {
    const e = this.heap.peek();
    return e ? { key: -e.key, value: e.value } : undefined;
  }
  toArray(): HeapEntry<T>[] {
    return this.heap.toArray().map((e) => ({ key: -e.key, value: e.value }));
  }
}

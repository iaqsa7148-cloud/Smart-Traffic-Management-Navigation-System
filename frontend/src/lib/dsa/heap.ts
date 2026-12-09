export interface HeapEntry<T>  {    //struct heap entry 
  key: number;   //num jis se compare hota hai jaisa cost
  value: T;      //node ka naam jaisa "A"
}
//Ex: Dijkstra mein { key: 4.2, value: "B" } yaani "node B tak 4.2 km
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
  //peek sab se upr wali entry dikhata hai 
  //undefined:agr heap khali ho tu kuch nhi mila ga 
  push(value: T, key: number): void {
    this.data.push({ key, value });  //write new entry at the end 
    this.siftUp(this.data.length - 1);//if new value is small than parent then the function write it on its place .
  }

  pop(): HeapEntry<T> | undefined {
    if (this.data.length === 0) return undefined;
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      this.siftDown(0);
    }
    return top;  // choti value wapis agr if chala 
  }
   //sab se chota nikalana , 

   toArray(): HeapEntry<T>[] {
    return [...this.data];
  }
 // copy array taka asli array na badal saky
  private siftUp(i: number): void {
    const d = this.data;
    while (i > 0) { //root tak pohnchna kaliya array
      const parent = (i - 1) >> 1;
      const p = d[parent]!;   // p=parent entry 
      const c = d[i]!;     // c=current entry 
      if (p.key <= c.key) break;    //agr parent chota ya baraber tu sai jgha pe isliya break
      d[parent] = c;
      d[i] = p; //if not then swap both
      i = parent;  //again check kiu ka loop hai
    }
  }

  private siftDown(i: number): void {
    const d = this.data;
    const n = d.length;  //kitni entries hai 
    for (;;) {      //while(true)
      const l = 2 * i + 1;    //left child 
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
//Ye project mein kahan use hota hai
//graph.ts: dijkstra() aur aStar() mein MinHeap (frontier)
//signals.ts: MaxHeap (lanes ko priority se rank karna)
//algorithms.tsx: DSA Explorer mein heap demo
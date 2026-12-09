/** FIFO queue on a growable circular buffer. enqueue/dequeue are amortised O(1). */
// FIFO = First In First Out (jo pehle aaya wo pehle jaye)
export class Queue<T> {                        // template <typename T> class Queue
  private buf: (T | undefined)[];              // asli array (slots). khali slot = undefined
  private head = 0;                            // front ka index (jahan se nikalna hai)
  private count = 0;                           // abhi kitne items andar hain

  constructor(capacity = 16) {                 // shuru mein 16 slots (default)
    this.buf = new Array(Math.max(2, capacity)); // kam az kam 2 slots; Math.max bara number chunta hai
  }

  get size(): number {                         // bahar se queue.size likhte hain
    return this.count;
  }

  isEmpty(): boolean {
    return this.count === 0;                   // count 0 = khali
  }

  enqueue(item: T): void {                     // line ke AAKHIR mein jorna
    if (this.count === this.buf.length) this.grow(); // array bhar gaya? pehle double karo
    this.buf[(this.head + this.count) % this.buf.length] = item; // tail ki jagah; % se ghoom kar shuru mein aa jata hai
    this.count++;                              // ek item barh gaya
  }

  dequeue(): T | undefined {                   // line ke FRONT se nikalna
    if (this.count === 0) return undefined;   // khali hai to kuch nahi
    const item = this.buf[this.head];          // front wala item yaad rakho
    this.buf[this.head] = undefined;           // wo slot khali kar do
    this.head = (this.head + 1) % this.buf.length; // head agle slot par (aakhir par ho to wapas 0)
    this.count--;                              // ek item kam
    return item;                               // nikala hua item wapas
  }

  peek(): T | undefined {                      // front dekho, nikalo nahi
    return this.count === 0 ? undefined : this.buf[this.head]; // khali ho to undefined, warna front
  }

  toArray(): T[] {                             // screen par dikhane ke liye queue ki copy, SAHI tarteeb mein
    const out: T[] = [];
    for (let i = 0; i < this.count; i++) out.push(this.buf[(this.head + i) % this.buf.length] as T);
    return out;                                // head se shuru karke count items
  }

  private grow(): void {                       // jab array bhar jaye
    const next = new Array<T | undefined>(this.buf.length * 2); // naya array DOGUNA bara
    for (let i = 0; i < this.count; i++) next[i] = this.buf[(this.head + i) % this.buf.length]; // purane items tarteeb se copy
    this.buf = next;                           // naya array asli bana do
    this.head = 0;                             // ab front index 0 par
  }
}
//Ye project mein kahan use hota hai
//Kahan	Kaam
//signals.ts	Har lane ki gaariyon ki queue
//graph.ts	BFS ki queue
//algorithms.tsx	DSA Explorer ka queue demo
//dsa.test.ts	Test: 2 slots, 5 items daal kar grow check
/** Prefix tree for location autocomplete. Every word of a name is indexed. */
interface TrieNode {                          // struct TrieNode
  children: Map<string, TrieNode>;            // agle haroof: har character -> uska agla node
  ids: Set<string>;                           // is raaste se guzarne wali jagahon ke ids (jaise "G")
}

const makeNode = (): TrieNode => ({ children: new Map(), ids: new Set() }); // naya KHALI node banane wala function

export class Trie {
  private root = makeNode();                  // trie ki jarr (root), shuru mein khali

  insert(text: string, id: string): void {    // naam daalna, jaise ("Central Station", "G")
    const words = text.toLowerCase().split(/\s+/).filter(Boolean); // chhote haroof, space par tukre: ["central","station"]
    const phrases = [text.toLowerCase(), ...words]; // ["central station", "central", "station"]
    for (const phrase of phrases) {           // har phrase alag daalo
      let node = this.root;                   // har phrase root se shuru
      for (const ch of phrase) {              // phrase ka ek ek character
        let next = node.children.get(ch);     // kya is character ka rasta pehle se hai?
        if (!next) {                          // nahi hai
          next = makeNode();                  // to naya node banao
          node.children.set(ch, next);        // aur rasta jod do
        }
        node = next;                          // us node par jao
        node.ids.add(id);                     // is node par id likh do (har character par, sirf aakhir par nahi)
      }
    }
  }

  /** Returns ids whose name (or any word in it) starts with the prefix. O(p). */
  search(prefix: string): string[] {          // prefix likha, jaise "sta"
    const p = prefix.trim().toLowerCase();    // spaces hata kar chhote haroof
    if (!p) return [];                        // khali box = kuch nahi
    let node = this.root;                     // root se chalo
    for (const ch of p) {                     // prefix ka har character
      const next = node.children.get(ch);     // is character ka rasta hai?
      if (!next) return [];                   // nahi, koi match nahi
      node = next;                            // agle node par
    }
    return [...node.ids];                     // jahan ruke, wahan likhe saare ids wapas
  }
}
//Ye project mein kahan use hota hai
//Kahan	Kaam
//graph.ts	locationTrie() function 19 jagahon ke naam trie mein daalta hai. Pehli baar banane ke baad cachedTrie mein yaad rakhta hai, dobara nahi banata
//LocationPicker.tsx	Search box mein jab aap likhte hain to locationTrie().search(query) chalta hai
//algorithms.tsx	DSA Explorer ka TrieDemo
//dsa.test.ts	Test: "sta" aur "c" aur "zzz"
/** Prefix tree for location autocomplete. Every word of a name is indexed. */
interface TrieNode {
  children: Map<string, TrieNode>;
  ids: Set<string>;
}

const makeNode = (): TrieNode => ({ children: new Map(), ids: new Set() });

export class Trie {
  private root = makeNode();

  insert(text: string, id: string): void {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    const phrases = [text.toLowerCase(), ...words];
    for (const phrase of phrases) {
      let node = this.root;
      for (const ch of phrase) {
        let next = node.children.get(ch);
        if (!next) {
          next = makeNode();
          node.children.set(ch, next);
        }
        node = next;
        node.ids.add(id);
      }
    }
  }

  /** Returns ids whose name (or any word in it) starts with the prefix. O(p). */
  search(prefix: string): string[] {
    const p = prefix.trim().toLowerCase();
    if (!p) return [];
    let node = this.root;
    for (const ch of p) {
      const next = node.children.get(ch);
      if (!next) return [];
      node = next;
    }
    return [...node.ids];
  }
}

import { MapPin } from "lucide-react";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { CITY_NODES, getNode, locationTrie } from "@/lib/dsa/graph";

export function LocationPicker({
  label,
  value,
  onChange,
  tone,
}: {
  label: string;
  value: string | null;
  onChange: (id: string) => void;
  tone: "green" | "red";
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const results = useMemo(() => {
    if (!query.trim()) return CITY_NODES.map((n) => n.id);
    return locationTrie().search(query);
  }, [query]);

  const display = open ? query : value ? getNode(value).name : "";

  return (
    <div className="relative">
      <label className="mb-1.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
        <span className={`h-2 w-2 rounded-full ${tone === "green" ? "bg-signal-green" : "bg-signal-red"}`} />
        {label}
      </label>
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={display}
          placeholder="Type to search (Trie)…"
          onFocus={() => {
            setQuery("");
            setOpen(true);
          }}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onChange={(e) => setQuery(e.target.value)}
          className="h-11 bg-surface/70 pl-9"
          aria-label={label}
        />
      </div>
      {open && (
        <ul className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-border bg-popover p-1 shadow-xl">
          {results.length === 0 && <li className="px-3 py-2 text-sm text-muted-foreground">No location matches “{query}”.</li>}
          {results.map((id) => (
            <li key={id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(id);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm text-foreground hover:bg-surface-raised"
              >
                {getNode(id).name}
                <span className="font-mono text-[10px] uppercase text-muted-foreground">{getNode(id).kind}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Route as RouteIcon, Save, Trash2, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AppShell, Panel, useCurrentUser } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { ALGORITHM_INFO, NODE_BY_ID, type Algorithm } from "@/lib/dsa/graph";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile — Smart Traffic Management & Navigation System" },
      { name: "description", content: "Your operator profile and saved routes." },
      { property: "og:title", content: "Profile — Smart Traffic" },
      { property: "og:description", content: "Manage your name and saved routes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, profile, isGuest, name } = useCurrentUser();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(name);
  useEffect(() => setDisplayName(name), [name]);

  const routes = useQuery({
    queryKey: ["saved_routes", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("saved_routes")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });

  const updateName = useMutation({
    mutationFn: async () => {
      const v = displayName.trim();
      if (v.length < 2 || v.length > 60) throw new Error("Name must be 2–60 characters.");
      const { error } = await supabase.from("profiles").update({ display_name: v }).eq("id", user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Name updated.");
      qc.invalidateQueries({ queryKey: ["profile", user.id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("saved_routes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["saved_routes"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  async function createAccount() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { mode: "signup" }, replace: true });
  }

  return (
    <AppShell title="Profile" subtitle="Your details and the routes you've saved from the planner.">
      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          <Panel eyebrow="Account" title="Operator details">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-primary font-display text-xl font-bold text-primary-foreground glow">
                {name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-semibold text-foreground">{name}</p>
                <p className="truncate text-sm text-muted-foreground">{isGuest ? "Guest session" : user.email}</p>
              </div>
            </div>
            <form className="mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); updateName.mutate(); }}>
              <div>
                <Label htmlFor="dn">Display name</Label>
                <Input id="dn" value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={60} className="mt-1.5 h-10 bg-surface/70" />
              </div>
              <Button type="submit" variant="hero" size="sm" disabled={updateName.isPending || !profile}>
                {updateName.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save name
              </Button>
            </form>
            <dl className="mt-5 space-y-1.5 border-t border-border pt-4 text-xs">
              <div className="flex justify-between"><dt className="text-muted-foreground">Member since</dt><dd className="text-foreground">{profile ? new Date(profile.created_at).toLocaleDateString() : "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Account type</dt><dd className="text-foreground">{isGuest ? "Guest" : "Registered"}</dd></div>
            </dl>
          </Panel>

          {isGuest && (
            <Panel eyebrow="Upgrade" title="Keep your work">
              <p className="text-sm text-muted-foreground">Guest sessions end when you sign out. Create a free account to keep your name and saved routes for next time.</p>
              <Button variant="signal" size="sm" className="mt-4" onClick={createAccount}><UserPlus /> Create account</Button>
            </Panel>
          )}
        </div>

        <Panel eyebrow="History" title="Saved routes" actions={<Button asChild variant="glass" size="sm"><Link to="/navigation"><RouteIcon /> Plan new route</Link></Button>}>
          {routes.isLoading && <p className="text-sm text-muted-foreground">Loading routes…</p>}
          {routes.data && routes.data.length === 0 && (
            <div className="rounded-lg border border-dashed border-border p-10 text-center">
              <RouteIcon className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">No saved routes yet. Find a route in the planner and press “Save route”.</p>
            </div>
          )}
          <ul className="space-y-2">
            {routes.data?.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface/60 p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    <span className="text-signal-green">{NODE_BY_ID[r.from_node]?.name ?? r.from_node}</span>
                    <span className="mx-2 text-muted-foreground">→</span>
                    <span className="text-signal-red">{NODE_BY_ID[r.to_node]?.name ?? r.to_node}</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {ALGORITHM_INFO[r.algorithm as Algorithm]?.short ?? r.algorithm} · {Number(r.distance).toFixed(1)} km · {Number(r.eta_minutes).toFixed(0)} min · {r.nodes_explored} nodes · {new Date(r.created_at).toLocaleString()}
                  </p>
                </div>
                <Button variant="ghost" size="icon" aria-label="Delete route" onClick={() => del.mutate(r.id)} disabled={del.isPending}>
                  <Trash2 className="text-destructive" />
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </AppShell>
  );
}

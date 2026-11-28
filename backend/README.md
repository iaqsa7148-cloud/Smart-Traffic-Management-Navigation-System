# Smart Traffic Management & Navigation System — Backend

Everything the website uses behind the scenes: database, security rules,
login system, and the DSA algorithm engine.

## Folder guide

| Folder | What it contains |
|---|---|
| `database/schema.sql` | Complete database setup in one file (tables, security rules, triggers, index). Run it once on a fresh Postgres/Supabase project. |
| `database/migrations/` | Same setup as a versioned migration (Drizzle Kit format). |
| `auth/` | Login, Sign up, Guest login logic and the gate that protects signed-in screens. |
| `integrations/` | Backend connection code (client, server client, auth middleware, generated DB types). |
| `hooks/` | Session + profile helpers used by the screens. |
| `algorithms/` | DSA engine: Graph (Dijkstra, A*, BFS), Min-Heap, Queue, Trie, Signal scheduling + tests. |
| `config/` | Backend config and app start-up middleware. |
| `.env.example` | Template for the backend address and public key. |

## Database

### `profiles` — one row per user
- `id` (user id), `display_name`, `is_guest`, `created_at`, `updated_at`
- Created automatically on sign-up by the `handle_new_user` trigger
  (name taken from sign-up form, Google name, or "Guest" for guests).
- Security: a user can only see and edit **their own** profile.

### `saved_routes` — routes saved from the Route Planner
- `user_id`, `from_node`, `to_node`, `algorithm`, `distance`, `eta_minutes`,
  `nodes_explored`, `path` (list of intersections), `created_at`
- Security: a user can only see, save and delete **their own** routes.

## Login rules
- **Sign up** → account is created and the user is logged in immediately (email auto-confirm ON).
- **Sign in** with an email that never signed up → fails ("Invalid login credentials").
- **Guest login** → anonymous session (anonymous sign-ins ON); guest gets a profile with `is_guest = true`.
- **Google** → works only on the original Lovable hosting.

## Set it up on your own backend
1. Create a new Supabase project.
2. Open the SQL editor and run `database/schema.sql`.
3. Authentication settings: enable Email provider, turn OFF "Confirm email",
   turn ON "Allow anonymous sign-ins".
4. Copy `.env.example` to `.env` and fill in your project URL and public key.
5. Put `integrations/`, `hooks/`, `algorithms/` back under `src/` of the frontend.

## Run the algorithm tests
```
bunx vitest run algorithms/dsa.test.ts
```

Note: no private/secret keys and no user passwords are included in this package.

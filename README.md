# Smart Traffic Management & Navigation System

A Data Structures & Algorithms course project. The app models a city as a weighted graph and uses classic data structures to solve two problems: **finding the best route** between two locations, and **deciding which approach of an intersection gets the green light**.

**Tech stack:** React · TypeScript · TanStack Start (Vite) · Tailwind CSS · Supabase

---

## Features

- **Route Planner:** Dijkstra, A* and BFS on a graph of 19 intersections and 36 roads, by shortest distance or fastest live-traffic time, with step-by-step exploration animation.
- **Signal Control:** four-way intersection simulation with fixed-time vs. adaptive control and automatic emergency-vehicle pre-emption.
- **Location search:** instant autocomplete using a trie.
- **Analytics & DSA Explorer:** benchmarks of all algorithms and interactive heap, queue and trie visualisations.
- **Accounts:** sign up, sign in or guest access; users can save their routes.

## Data structures and algorithms used

All structures are implemented from scratch (no external algorithm libraries).

| Structure / algorithm | Used for | Complexity |
|---|---|---|
| Graph (adjacency list) | City road network | O(V + E) space |
| Binary min-heap | Priority queue for Dijkstra and A* | push / pop O(log n) |
| Max-heap | Choosing the next green lane | O(log n) |
| Circular queue | Vehicles waiting in each lane, BFS | O(1) enqueue / dequeue |
| Trie | Location autocomplete | O(p) for prefix length p |
| Hash map | Fast road and node lookup | O(1) average |
| Dijkstra | Shortest weighted path | O((V + E) log V) |
| A* | Shortest path guided by a heuristic | O((V + E) log V), fewer nodes explored |
| BFS | Fewest road segments (baseline) | O(V + E) |

## Project structure

```
smart-traffic-full/
├── README.md
├── frontend/          # the web application
└── backend/           # database, security rules, auth logic, DSA engine copy
```

### frontend/

| Folder / file | Description |
|---|---|
| `src/routes/` | One file per page: home, features, about, sign in / sign up, dashboard, route planner, signals, algorithms, analytics, profile |
| `src/routes/_authenticated/` | Pages that open only after login (the gate is in `route.tsx`) |
| `src/components/` | Map, intersection view, navigation bar, logo and UI components |
| `src/lib/dsa/` | **Core DSA code:** `graph.ts` (Dijkstra, A*, BFS), `heap.ts`, `queue.ts`, `trie.ts`, `signals.ts`, plus `dsa.test.ts` |
| `src/styles.css` | Dark control-centre theme |
| `drizzle/` | Database schema and migration |

### backend/

| Folder / file | Description |
|---|---|
| `database/schema.sql` | Both tables, Row Level Security policies, and an automatic profile on sign-up |
| `database/migrations/` | The same setup as a versioned migration |
| `auth/` | Sign up / sign in / guest login logic and the gate that protects signed-in pages |
| `integrations/supabase/` | Code that connects the website to the backend |
| `hooks/` | Session and profile helpers |
| `algorithms/` | Copy of the DSA engine and its tests |
| `config/` | Server start-up and settings |
| `.env.example` | Template of the required environment variables |

## Getting started

### 1. Run the frontend

```bash
cd frontend
bun install        # or: npm install
bun run dev        # or: npm run dev
```

Open the local address printed in the terminal (for example `http://localhost:8080`).

### 2. Set up environment variables

The `.env` file is **not** stored in this repository. Create `frontend/.env` by copying `backend/.env.example`, then fill in your own values:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-public-anon-key
VITE_SUPABASE_PROJECT_ID=your-project-id
```

### 3. Set up your own backend (Supabase)

1. Create a new Supabase project.
2. Open the SQL editor and run `backend/database/schema.sql`.
3. Put the project's URL, public key and project ID into `frontend/.env`.

### Other commands

```bash
bun run build      # production build
bun run test       # run the algorithm tests
bun run lint       # check code style
```

## Database

- **`profiles`:** one row per user (display name, guest flag). Created automatically on sign-up.
- **`saved_routes`:** routes saved from the Route Planner (start, destination, algorithm, distance, ETA, nodes explored, path).

Row Level Security ensures each user can read and change only their own rows.

## Limitations

- The map and congestion values are simulated (seeded and reproducible), not live sensor data.
- Roads are undirected and have no turn penalties or one-way rules.
- The signal simulator models a single isolated four-way intersection.

## Future work

- Real road networks (OpenStreetMap) and live traffic feeds.
- Coordinated signals across several intersections.
- Congestion prediction from historical data.

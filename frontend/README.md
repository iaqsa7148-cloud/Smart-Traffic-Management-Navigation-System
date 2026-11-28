# Frontend: Smart Traffic Management & Navigation System

The web application for the DSA project: route planning (Dijkstra, A*, BFS), adaptive traffic signal control, location search (trie) and analytics.

Built with React, TypeScript, TanStack Start (Vite), Tailwind CSS and Supabase.

## Setup

1. Install dependencies:

   ```bash
   bun install        # or: npm install
   ```

2. Create a `.env` file in this folder (copy `../backend/.env.example`) and fill in your Supabase values:

   ```
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-public-anon-key
   VITE_SUPABASE_PROJECT_ID=your-project-id
   ```

3. Start the development server:

   ```bash
   bun run dev        # or: npm run dev
   ```

   Open the local address shown in the terminal (for example `http://localhost:8080`).

## Scripts

| Command | Description |
|---|---|
| `bun run dev` | Start the development server |
| `bun run build` | Create the production build |
| `bun run preview` | Preview the production build |
| `bun run test` | Run the DSA algorithm tests |
| `bun run lint` | Check code with ESLint |
| `bun run format` | Format code with Prettier |

## Where the DSA code lives

All data structures and algorithms are in `src/lib/dsa/`:

| File | Contents |
|---|---|
| `graph.ts` | Road graph, Dijkstra, A*, BFS |
| `heap.ts` | Binary min-heap and max-heap |
| `queue.ts` | Circular queue |
| `trie.ts` | Trie for location autocomplete |
| `signals.ts` | Adaptive signal controller (max-heap priority) |
| `dsa.test.ts` | Unit tests for the above |

Pages are in `src/routes/`, and the pages that need login are in `src/routes/_authenticated/`.

See the main `README.md` in the repository root for the full project overview.

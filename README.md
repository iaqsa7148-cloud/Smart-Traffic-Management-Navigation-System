# Smart Traffic Management & Navigation System — Full Project (Frontend + Backend)

Ek hi ZIP, dono hisse alag folders mein:

```
smart-traffic-full/
├── README.md          ← yeh file
├── frontend/          ← poori website (screens, design, algorithms)
└── backend/           ← database, security rules, login logic, server setup
```

---

## 1. frontend/ — website ka poora code

Yeh ek chalane-layak TanStack Start (React + Vite) project hai.

| Folder / file | Kya hai |
|---|---|
| `src/routes/` | Har screen ka code: home, features, about, login/signup, dashboard, route planner, signals, algorithms, analytics, profile |
| `src/routes/_authenticated/` | Sirf login ke baad khulne wali screens (gate `route.tsx` mein hai) |
| `src/routes/auth.tsx` | Sign in, sign up, guest login |
| `src/components/` | Map, signal view, navigation bar, logo, buttons waghera |
| `src/lib/dsa/` | Algorithm logic: graph (Dijkstra, A*), heap, queue, trie, signal timing |
| `src/lib/dsa/dsa.test.ts` | 9 tests (algorithm ka test) |
| `src/styles.css` | Dark control-center design, colors, fonts |
| `src/assets/` | Hero aur login screen ki images |
| `drizzle/` | Database ka schema + migration (backend se same) |
| `.env` | Backend ka address aur public key — login yahan se chalta hai |

### Chalane ka tareeqa

```bash
cd frontend
bun install        # ya: npm install
bun run dev        # ya: npm run dev
```

Terminal jo local address dikhaye (jaise `http://localhost:8080`) usay browser mein kholen.

Doosre commands:

```bash
bun run build      # website ka final version banata hai
bun run test       # algorithm tests chalata hai
bun run lint       # code check
```

---

## 2. backend/ — database aur login ka code

| Folder / file | Kya hai |
|---|---|
| `database/schema.sql` | Dono tables + security rules + signup par automatic profile |
| `database/migrations/` | Wahi setup migration file ke roop mein |
| `database/schema.ts` | Drizzle ke liye table definition |
| `auth/login-signup-guest.tsx` | Sign up / sign in / guest login ka logic |
| `auth/protected-screens-gate.tsx` | Login ke bina protected screens band |
| `integrations/supabase/` | Website se backend jorne wali files |
| `hooks/` | Profile aur session padhne ka code |
| `algorithms/` | Dijkstra, A*, heap, queue, trie, signal timing + tests |
| `config/` | Server setup (`start.ts`) aur settings (`config.toml`) |
| `.env.example` | Kaun kaun si settings chahiye hoti hain |

`backend/README.md` mein setup steps bare mein likhe hain.

### Database kya save karta hai

- `profiles` — har user ka naam, aur guest ya nahi
- `saved_routes` — Route Planner mein save kiye gaye raaste

Security: har user sirf apna profile aur apne raaste dekh ya badal sakta hai.

---

## 3. Dono ko saath chalanā

`frontend/.env` mein pehle se aapke live backend ka address aur public key hai, isliye
`bun run dev` chalate hi login, sign up aur guest login kaam karenge.

Naya backend banana ho to `backend/database/schema.sql` ko database mein chalayein,
phir `frontend/.env` ke teen values naye backend ke hisaab se badal dein.

---

## 4. ZIP mein kya Nahi hai

- `node_modules` (libraries) — `bun install` se wapas aa jati hain
- Koi bhi private key ya password — sirf public key hai
- Aapke live database ke users aur unke save kiye raaste — woh backend par hain

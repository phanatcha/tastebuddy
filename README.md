# TasteBuddy

A full-stack web app for discovering and rating recipes. Browse a catalog, filter by cuisine and ingredients, like or dislike dishes, see what's trending, and walk through cooking instructions in checklist mode with a celebration when you finish.

## Tech stack

- **Frontend** — React 19 + Vite, React Router 7, Tailwind CSS 4, Lucide icons, canvas-confetti
- **Backend** — Node.js + Express 5, Supabase (Postgres + auth), JWT, Swagger / OpenAPI
- **Repo layout** — npm monorepo with `concurrently` running both apps in dev

## Project layout

```
tastebuddy/
├── package.json          # root: runs backend + frontend together via concurrently
├── backend/              # Express API
│   └── src/
│       ├── index.js      # server entry (port 5001 by default)
│       ├── controllers/  # auth, recipes, likes, history, hot
│       ├── routes/       # /api/auth, /api/recipes, /api/likes, /api/history, /api/hot
│       ├── middleware/   # auth + optionalAuth (JWT verification)
│       ├── lib/          # Supabase client init
│       └── swagger.js    # OpenAPI config (served at /api-docs)
└── frontend/             # React + Vite app
    └── src/
        ├── main.jsx      # React root
        ├── App.jsx       # Router
        ├── pages/        # Home, Login, SignUp, HotRecipes, History
        ├── components/   # Navbar, RecipeModal, etc.
        ├── contexts/     # AuthContext, RecipeModalContext
        └── services/api.js  # API client wrapper
```

## Setup

### Prerequisites

- Node.js 18+ and npm
- A Supabase project with the schema set up (`recipes`, `recipe_images`, `recipe_ingredients`, `ingredients`, `recipe_tags`, `interactions`, `search_history` tables)

### 1. Install dependencies

From the repo root, install the workspace tooling, then both apps:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 2. Configure backend env vars

Copy the template and fill in your Supabase credentials and a JWT secret:

```bash
cp backend/.env.example backend/.env
```

`backend/.env` needs:

- `PORT` — backend port (default 5001)
- `SUPABASE_URL` — your project URL
- `SUPABASE_ANON_KEY` — public anon key
- `SUPABASE_SERVICE_ROLE_KEY` — service role key (used server-side only; do **not** expose this to the frontend)
- `JWT_SECRET` — any long random string used to sign session tokens
- `FRONTEND_URL` — used for CORS; defaults to `http://localhost:5173` in dev

### 3. Run it

From the repo root:

```bash
npm run dev
```

This boots both apps in parallel: the backend on `http://localhost:5001` and the Vite dev server on `http://localhost:5173`. Swagger UI for the API is available at `http://localhost:5001/api-docs`.

You can also run them individually:

```bash
npm run dev --prefix backend
npm run dev --prefix frontend
```

## API surface

| Route prefix    | Purpose                                            |
| --------------- | -------------------------------------------------- |
| `/api/auth`     | `POST /signup`, `POST /login` — returns a JWT      |
| `/api/recipes`  | List, get by ID, search (with ingredient scoring)  |
| `/api/likes`    | Toggle like/dislike, get counts, get user's likes  |
| `/api/history`  | Authenticated user's saved search history          |
| `/api/hot`      | Top 3 most-liked recipes ("Most Liked" badge data) |
| `/api-docs`     | Swagger UI                                         |

The frontend reads `JWT` from `localStorage` and attaches it as a Bearer token on requests that need auth (likes, history).

## Notes for contributors

- Backend is **CommonJS** (`require`), frontend is **ES modules** (`import`) — don't mix them up.
- The backend uses the Supabase **service role key** for database access, which bypasses RLS. Keep that key out of the frontend.
- CORS defaults to `*` if `FRONTEND_URL` isn't set; set it explicitly in production.
- ESLint runs against the frontend (`npm run lint --prefix frontend`); the backend has no lint config yet.

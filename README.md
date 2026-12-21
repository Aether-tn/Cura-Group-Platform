# AGI Frontend

React single-page application for **AGI** — an application de gestion
immobilière.

> Backend: [`agi-backend`](https://github.com/Iheb-Zenkri/agi-backend/)
> (deployed on Render). This app is deployed on **Vercel**.

---

## What this repo is

The user interface for AGI. It's a feature-first React app organised
around **domain modules** — each module owns its pages, hooks, API
client, and routes. Currently, every module is a **stub page**: the
architecture is in place (Sprint 1) and real UI lands in subsequent
sprints once mockups are approved.

**Currently shipped (Sprint 1 — Foundation):**

- Vite + React 19 + TypeScript + Tailwind 4
- Eight domain modules scaffolded: `identity`, `parties`,
  `properties`, `services`, `commercial`, `work-management`,
  `financial`, `assets`
- Centralised HTTP client with auth getter and error mapping
- Validated environment, i18n bootstrap (`fr` + `ar`), routing from
  module route objects
- TanStack Query, Zustand, React Hook Form, Zod installed and wired

---

## Quick start

**Prerequisites:** Node ≥ 20, npm ≥ 9. The backend should be running
on `http://localhost:3000` — see [`agi-backend`](https://github.com/<your-org>/agi-backend).

```bash
git clone <repo-url>
cd agi-frontend
npm install

cp .env.example .env
# Defaults are fine for local development.

npm run dev
```

The app is served at **http://localhost:5173**. Start the backend separately
on `http://localhost:3000`; Vite prints a **Network** URL that can be opened
from another device on the same Wi-Fi network.

In development, requests to `/api/*` are proxied by Vite to
`http://localhost:3000`. This should be the backend connected to Neon; no
local mock database or API is bundled with the frontend.

---

## Project structure

```
src/
├── app/                      # App setup: App, router, providers, store, i18n
├── pages/                    # Thin route-level pages
├── features/                 # Business features, including the four dashboards
│   ├── auth/
│   ├── admin-dashboard/
│   ├── manager-dashboard/
│   ├── client-dashboard/
│   ├── worker-dashboard/
│   ├── parties/
│   ├── properties/
│   └── services/
├── components/               # Shared reusable UI
├── hooks/                    # Shared hooks
├── lib/                      # http.ts, env.ts, queryClient.ts
├── services/                 # API clients
├── utils/                    # Pure helpers
├── types/                    # Shared TypeScript types
├── constants/                # App-wide constants
├── assets/                   # Images, fonts, icons
├── styles/                   # Global styles and brand themes
└── test/                     # Test setup

docs/
├── AI_WORKFLOW.md
├── CONFIG.md
├── DEPLOYMENT.md
└── RELEASE_CHECKLIST.md

vercel.json                   # Build, SPA rewrites, cache + security headers
```

---

## Scripts

| Command                 | Description                                                   |
| ----------------------- | ------------------------------------------------------------- |
| `npm run dev`           | Vite, Wi-Fi accessible; connect to the backend on port `3000` |
| `npm run build`         | Type-check + production build to `dist/`                      |
| `npm run preview`       | Preview the built site locally                                |
| `npm test`              | Vitest run                                                    |
| `npm run test:watch`    | Vitest in watch mode                                          |
| `npm run test:coverage` | Vitest with coverage                                          |
| `npm run lint`          | ESLint                                                        |
| `npm run format`        | Prettier write                                                |
| `npm run format:check`  | Prettier check                                                |

---

## Environment variables

Every variable is documented in [`docs/CONFIG.md`](docs/CONFIG.md). The
template is `.env.example`.

**Rule:** any variable prefixed with `VITE_` is **inlined into the
client bundle at build time**. Anything you set here is visible to
anyone who downloads the deployed JavaScript. **Never put secrets in a
`VITE_*` var.**

The only variable typically needing configuration:

- `VITE_API_URL` — leave empty in development (uses the Vite proxy);
  set to the deployed backend URL in production.

`VITE_DEFAULT_TENANT_ID` is the development fallback tenant code (default
`cura-groupe`). Production sign-in links can specify a tenant with
`?tenant=<tenant-code>`.

---

## Architecture

The app is **feature-first**. Route pages stay thin and compose
`features/`. Shared UI lives in `components/`. API clients live in
`services/`, with infrastructure in `lib/` and global auth state in
`app/store.ts`.

State has four tiers:

| Kind                | Where                         |
| ------------------- | ----------------------------- |
| Server state        | TanStack Query cache          |
| Global client state | `src/app/store.ts`            |
| Feature client state | local feature state if needed |
| Component state     | `useState` / `useReducer`     |

Full conventions in [`docs/AI_WORKFLOW.md`](docs/AI_WORKFLOW.md) §3.

---

## Testing

```bash
npm test
```

Vitest + Testing Library + jsdom. Tests live next to the code they
exercise as `*.test.ts(x)`.

---

## Deployment

Production runs on **Vercel**, connected to this repository. Merges to
`main` trigger automatic deployments.

Setup, environment variables, and rollback are documented in
[`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md). The release process is in
[`docs/RELEASE_CHECKLIST.md`](docs/RELEASE_CHECKLIST.md).

`vercel.json` provides the SPA rewrite (deep links like `/properties`
serve `index.html`), immutable asset caching, and baseline security
headers.

---

## Documentation index

| Document                                                 | Purpose                     |
| -------------------------------------------------------- | --------------------------- |
| [`docs/CONFIG.md`](docs/CONFIG.md)                       | Every `VITE_*` variable     |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)               | Vercel setup, env, rollback |
| [`docs/RELEASE_CHECKLIST.md`](docs/RELEASE_CHECKLIST.md) | Per-release steps           |
| [`docs/AI_WORKFLOW.md`](docs/AI_WORKFLOW.md)             | Session conventions         |

---

## Contributing

**Branch model:**

- `main` — production, protected
- `develop` — integration, source of features
- `feature/agi-<n>-<slug>` — new work
- `fix/agi-<n>-<slug>` — bug fixes

**Commit format:** `AGI-<n> <type>(<scope>): <description>`

**Pre-push:**

```bash
npm run lint && npm run format:check && npm run build && npm run test
```

**Pull requests** target `develop` with an AC checklist, test evidence,
and screenshots for any user-visible change. Releases merge
`develop → main` and are tagged.

---

## Team

**Aether IT Services** — [Iheb Zenkri](mailto:...) (lead)

---

## License

Proprietary — Aether IT. All rights reserved.

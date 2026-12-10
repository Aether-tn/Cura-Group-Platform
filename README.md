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

The app is served at **http://localhost:5173**. The command also starts the
local mock API from `db.json` on port `3000`. Vite prints a **Network** URL
that can be opened from another device on the same Wi-Fi network.

In development, requests to `/api/*` are proxied by Vite to
`http://localhost:3000` — you don't need to configure CORS on the
backend, and the port is never hardcoded in application code.

---

## Project structure

```
src/
├── modules/                  # Domain modules — one folder per bounded context
│   ├── identity/             # Tenant-scoped sign-in, dashboard, home, profile
│   ├── parties/              # Clients, owners, suppliers
│   ├── properties/           # Buildings, units
│   ├── services/             # Service catalogue
│   ├── commercial/           # Sales, contracts, quotes
│   ├── work-management/      # Interventions, scheduling
│   ├── financial/            # Invoices, payments
│   └── assets/               # Equipment
│       └── <each>: pages/, routes.tsx, index.ts, README.md
├── components/
│   ├── ui/                   # Design-system primitives
│   ├── common/               # Layout, ProtectedRoute, LoadingSpinner, LanguageSwitcher
│   └── layout/               # (reserved for the app shell once mockups land)
├── api/                      # Cross-module HTTP clients (auth)
├── lib/                      # http.ts, env.ts, queryClient.ts
├── store/                    # Global Zustand stores (auth)
├── routes/                   # Route tree composition
├── i18n/                     # react-i18next setup + locales/
├── utils/                    # cn, formatDate, statusStyles
├── types/                    # Shared types (3+ modules)
├── test/                     # Test setup
└── ...

docs/
├── AI_WORKFLOW.md
├── CONFIG.md
├── DEPLOYMENT.md
└── RELEASE_CHECKLIST.md

vercel.json                   # Build, SPA rewrites, cache + security headers
```

---

## Scripts

| Command                 | Description                                       |
| ----------------------- | ------------------------------------------------- |
| `npm run dev`           | Vite + local `db.json` mock API, Wi-Fi accessible |
| `npm run dev:frontend`  | Vite only, for use with a separately running API  |
| `npm run build`         | Type-check + production build to `dist/`          |
| `npm run preview`       | Preview the built site locally                    |
| `npm test`              | Vitest run                                        |
| `npm run test:watch`    | Vitest in watch mode                              |
| `npm run test:coverage` | Vitest with coverage                              |
| `npm run lint`          | ESLint                                            |
| `npm run format`        | Prettier write                                    |
| `npm run format:check`  | Prettier check                                    |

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
`cura-groupe`). Set it to `dev-tenant` when using the bundled mock API.
Production sign-in links can specify a tenant with `?tenant=<tenant-code>`.

---

## Architecture

The app is **feature-first**. Each domain owns its own slice of the
codebase. Cross-module imports go through the module's `index.ts` — the
public barrel. A single `shared/` folder doesn't exist by design;
instead, purpose-named folders (`lib/`, `utils/`, `hooks/`, `types/`,
`api/`, `store/`) each have one job.

State has four tiers:

| Kind                | Where                              |
| ------------------- | ---------------------------------- |
| Server state        | TanStack Query cache               |
| Global client state | `src/store/`                       |
| Module client state | `modules/<x>/store.ts` (if needed) |
| Component state     | `useState` / `useReducer`          |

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

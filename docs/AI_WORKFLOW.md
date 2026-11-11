# AGI Frontend — AI Pair-Programming Context

> Paste this file at the start of every frontend session.
> Backend equivalent: `agi-backend/docs/AI_WORKFLOW.md`.
> Config: `docs/CONFIG.md`. Deployment: `docs/DEPLOYMENT.md`.

---

## 0. Working agreement

Three phases per ticket:

1. **Analysis** — restate the ticket, map ACs to a plan. **STOP** until confirmed.
2. **Code** — drop-in files. **STOP** until lint/build/test are green.
3. **Commits & PR** — conventional commits, PR body with evidence.

**Rules:**

- Never skip Phase 1.
- Flag contradictions between ticket and code.
- Tests + lint + build must pass **before** Phase 3.
- Code (files, identifiers, comments) in **English**.
- UI text through `t()` — French is the default locale, Arabic is a placeholder.
- Use relative imports with no extension (bundler mode, not NodeNext).

---

## 1. Stack

- **Runtime:** Node ≥ 20, npm ≥ 9
- **Language:** TypeScript 6, ES2023, strict mode
- **UI:** React 19, `react-dom` 19
- **Build:** Vite 8 (`@vitejs/plugin-react`)
- **Routing:** React Router 7 (`react-router-dom`)
- **Server state:** TanStack Query 5
- **Client state:** Zustand 5 (`persist` middleware)
- **HTTP:** axios, single instance in `src/lib/http.ts`
- **Forms:** React Hook Form + Zod
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite`, CSS-first — no config file)
- **Icons:** `lucide-react`; **Toasts:** `sonner`
- **i18n:** `react-i18next` (`fr` default, `ar` placeholder)
- **Testing:** Vitest 5 + Testing Library + jsdom
- **Lint:** ESLint 10 flat config
- **Format:** Prettier 3
- **Git hooks:** Husky 9 + lint-staged

---

## 2. Project layout

```
src/
├── modules/                    # Domain modules — one folder per bounded context
│   ├── identity/               # Login, Register, Dashboard, Home, Profile (stubs)
│   ├── parties/                # Clients, owners, suppliers
│   ├── properties/             # Buildings, units
│   ├── services/               # Service catalogue
│   ├── commercial/             # Sales, contracts, quotes
│   ├── work-management/        # Interventions, scheduling
│   ├── financial/              # Invoices, payments
│   └── assets/                 # Equipment
├── components/
│   ├── ui/                     # Design-system primitives (Button, Input, Card, Label)
│   ├── common/                 # Reusable widgets (Layout, LoadingSpinner, ProtectedRoute, LanguageSwitcher)
│   └── layout/                 # App shell (future)
├── api/                        # Cross-module HTTP clients (auth.api.ts today)
├── lib/                        # Infrastructure
│   ├── http.ts                 # axios instance + ApiError + auth getter
│   ├── env.ts                  # Zod-validated Vite env
│   ├── queryClient.ts          # TanStack Query client
│   └── __tests__/env.test.ts
├── store/                      # Global Zustand stores (auth)
├── routes/                     # Route tree composition
├── i18n/                       # react-i18next setup + locales/
├── utils/                      # Pure helpers (cn, formatDate, statusStyles)
├── types/                      # Types used by 3+ modules
├── test/                       # Test setup (setup.ts, renderWithProviders)
├── assets/
├── App.tsx, main.tsx, index.css, vite-env.d.ts
└── ...

docs/
├── CONFIG.md
├── DEPLOYMENT.md
└── RELEASE_CHECKLIST.md

vercel.json                     # build + SPA rewrites + headers
```

---

## 3. Coding conventions

### Naming & imports

- Files match main export: `PascalCase.tsx` (component), `camelCase.ts` (hook/store/util/api)
- Use `@/` alias for anything outside the current folder
- Relative imports only for siblings/parents in the same feature
- **No extensions** in imports (bundler mode)
- `import type` for type-only (mandatory with `verbatimModuleSyntax`)

### Components

- Function components only; **named exports** except pages (default for lazy loading)
- Props interface `<Name>Props`, declared above the component
- Extract logic into hooks when a component exceeds ~150 lines
- Prefer composition (children, slots) over prop drilling

### State — four tiers

| Kind                | Where                            |
| ------------------- | -------------------------------- |
| Server state        | TanStack Query cache             |
| Global client state | `src/store/` (auth today)        |
| Module client state | `modules/<x>/store.ts` if needed |
| Component state     | `useState` / `useReducer`        |

**Rule:** never put server data in Zustand. Never put local component
state in a global store.

### Data fetching

- Query key factories in `modules/<x>/hooks/queryKeys.ts`
- Hooks wrap `useQuery` / `useMutation`
- Mutations invalidate keys on success; no manual refetch

### Forms (RHF + Zod)

- Zod schema is the single source of truth; derive types via `z.infer`
- Backend error messages (French) shown as-is via `sonner`
- Client-side validation messages via `t()`

### Styling (Tailwind 4)

- Utility classes inline; `cn()` helper for conditionals
- CURA brand palettes live in `src/styles/brands/curagroupe.css`; shared Tailwind utility mappings live in `src/index.css`. Add another company as a brand token file using the same `--cg-*` token contract rather than duplicating component styles.
- Responsive-first: `sm:` / `md:` / `lg:` — no arbitrary values without reason

### Error handling

- `ApiError` thrown from `lib/http.ts`
- Query errors: render per-page
- Mutation errors: `toast.error(error.message)` in `onError`
- Global render errors: `<ErrorBoundary>` in `App.tsx`
- 401 handled once, in the response interceptor

### Accessibility

- Semantic elements, `<label>` on every control, focus styles never removed, dialogs trap focus

---

## 4. Backend integration

### Base URL

- **Dev:** relative `/api/v1`, Vite proxy in `vite.config.ts` forwards `/api` → `http://localhost:3000`
- **Prod:** `VITE_API_URL` set in Vercel

### Tenant header

Injected in one place — `lib/http.ts` request interceptor — from
the tenant code entered before sign-in (or the development-only
`env.DEFAULT_TENANT_ID` fallback). The backend resolves that code to a
tenant UUID; do not send the user UUID as `X-Tenant-Id`.

### Response envelope

Backend returns `{ success, data, meta? }`. The response interceptor
unwraps `data`; on failure it throws `ApiError(code, message, status, details)`.

**API functions return the unwrapped payload**, not the envelope.

### Auth cycle

`lib/http.ts` **does not import the store** at module load. `main.tsx`
registers a getter at boot:

```ts
setAuthGetter(() => {
  const { token, tenantId } = useAuthStore.getState();
  return { token, tenantId };
});
```

Store's `logout` is wired into the 401 handler via
`setUnauthorizedHandler(fn)`.

### Session bootstrap

`main.tsx` validates the persisted session on startup. A missing or
expired session returns the user to sign-in; development does not grant
a fake administrator session.

### Permissions

The `/identity/users/me` payload currently exposes the user and worker
type, but not effective permissions. Do not infer permissions from
worker type or role labels. Backend-driven navigation visibility needs
an endpoint/claim that exposes effective permission keys.

---

## 5. Configuration & secrets

**Every env var is declared in `src/lib/env.ts`.** No file outside that
one reads `import.meta.env.<x>` directly. Enforced by
`src/lib/__tests__/env.test.ts`.

- Validation runs at module load; invalid input throws (surfaces in the
  Vite overlay in dev, fails `vite build` in prod)
- `parseEnv(raw)` is exported for tests
- `.env` gitignored; `.env.example` committed
- Parity enforced by test
- **Never put secrets in `VITE_*`.** Vite inlines them into the client
  bundle; anyone downloading the JS sees them.

See `docs/CONFIG.md`.

---

## 6. Testing rules

### Stack

Vitest 5 + Testing Library + jsdom, config in `vite.config.ts`

### File layout

Tests next to code (`Component.test.tsx`, `useHook.test.tsx`)

### What to test

- Utils: every branch
- Hooks: `renderHook`, wrap in `QueryClientProvider` when applicable
- Components: user-visible behavior, not implementation
- Pages: critical flows only

### Mocking

`vi.mock('@/lib/http', ...)` at the module level.
`renderWithProviders` in `src/test/renderWithProviders.tsx` wraps a
fresh `QueryClient` per test.

### Coverage

No hard threshold. Cover critical paths: API calls, form validation,
error states.

---

## 7. i18n

- `fr` (default) + `ar` (placeholder, no RTL wiring yet)
- Locale files in `src/i18n/locales/<lang>.json`
- **No literal French in `.tsx`** — everything through `t()`
- **Code stays in English**
- Key naming: `<module>.<section>.<purpose>`
- `LanguageSwitcher` in the header (dev-only; hidden in prod)

---

## 8. Git & PR conventions

- **Branches:** `main` (prod) ← `develop` (integration) ← `feature/agi-<n>-<slug>`
- **Commit format:** `AGI-<n> <type>(<scope>): <description>`
  - Scope = module (`properties`) or infra (`ui`, `lib`, `routes`, `i18n`)
- **Pre-push:** `npm run lint && npm run format:check && npm run build && npm run test`
- **PR title:** `feat(<scope>): <Title> (AGI-<n>)`
- **PR body:** Context · Type of change · What's included · AC table ·
  Test evidence · Screenshots (if UI) · Deployment notes · How to review
- **Screenshots mandatory for any user-visible change**

---

## 9. Common pitfalls

| Pitfall                                              | Fix                                                              |
| ---------------------------------------------------- | ---------------------------------------------------------------- |
| Two stores fighting over the same `localStorage` key | One store per concept, one persistence key                       |
| `lib/http.ts` imports the auth store → cycle         | Register a getter via `setAuthGetter` in `main.tsx`              |
| Hardcoded backend host in feature code               | Vite proxy in dev; `VITE_API_URL` in prod                        |
| Server data duplicated in Zustand                    | TanStack Query only                                              |
| Zod schema and TS type declared separately           | `type X = z.infer<typeof schema>`                                |
| French strings inline in JSX                         | `t('module.key')` + entry in `fr.json`                           |
| Empty domain folder becomes a junk drawer            | `modules/` first; extract to shared only when 3+ modules need it |
| Backend renamed `role` → `workerType`                | Follow the backend: use `user.workerType.code`                   |
| `.env.example` gitignored                            | Re-include pattern **after** `.env*`                             |
| Vite dev warning about `__dirname`                   | Use `import.meta.dirname`                                        |

---

## 10. Session kickoff template

```
[This file]

Ticket: <AGI-XX title + Jira XML>

Relevant files: <paste>

Previous frontend ticket: <AGI-XX>

Let's start Phase 1.
```

Do not move to Phase 2 until confirmed. Do not move to Phase 3 until
lint / build / tests pass.

---

## 11. Definition of Done

- [ ] All ACs mapped to code + tests
- [ ] `npm run lint` clean
- [ ] `npm run format:check` clean
- [ ] `npm run build` clean
- [ ] `npm run test` green
- [ ] User-visible strings go through `t()` and exist in `fr.json`
- [ ] No `any` in new code (unless justified)
- [ ] No `console.log` committed
- [ ] Accessibility basics covered
- [ ] New `VITE_*` vars documented in `.env.example` and `docs/CONFIG.md`
- [ ] PR against `develop` with AC checklist + screenshots (if UI)
- [ ] Jira ticket linked

---

## 12. Deployment

Production runs on **Vercel**. Config in `vercel.json` (SPA rewrites,
asset caching, security headers). Environment variables set in the
Vercel dashboard.

Full procedure in `docs/DEPLOYMENT.md`. Release process in
`docs/RELEASE_CHECKLIST.md`.

---

## 13. Lessons from Sprint 1

### Architecture

1. **Duplicate stores are a real bug, not a style nit.** Two `useAuthStore`
   instances with the same `persist` key fought over localStorage.
   Consolidate early.
2. **Purpose-named folders beat a single `shared/`.** `lib/`, `utils/`,
   `hooks/`, `types/`, `api/`, `store/` — each has one rule. A single
   `shared/` becomes a junk drawer within weeks.
3. **Domain modules are the default home.** Extract to shared only when
   3+ modules need it.

### Configuration

4. **`VITE_*` vars are never secrets.** Vite inlines them at build time;
   the deployed JS is public. Document this so nobody tries.
5. **`.gitignore` negation order matters.** `!.env.example` must come
   _after_ `.env*`.
6. **Match backend defaults.** `VITE_DEFAULT_TENANT_ID` must equal the
   backend's `DEFAULT_TENANT_ID`, or cross-tenant queries silently
   return zero rows.

### Process

7. **Delete orphaned files as you find them.** `NavigationMenu.tsx` and
   two route guards were dead code with conflicting prop names.
8. **Backend changes cascade.** AGI-8 dropped `role` from `User`; the
   frontend's `ProtectedRoute` needed rework. When the backend changes
   a type, grep the frontend for it.
9. **i18n setup is cheap; retrofitting is expensive.** Install it early
   and route every user-visible string through `t()` from day one.
10. **RTL is a project, not a flag.** Arabic locale without `dir="rtl"`
    is a placeholder. Setting the dir toggle later means auditing every
    Tailwind class for logical properties (`ms-*` / `me-*` instead of
    `ml-*` / `mr-*`).
11. **Dev auth bypass beats a broken auth flow.** Faking a user in dev
    lets the whole app be navigable while real login is deferred.

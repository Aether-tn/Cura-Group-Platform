# AGI Frontend — AI Pair-Programming Context

> Paste this file at the start of every session when working on a frontend ticket.
> Then add the ticket (Jira XML / text) and any code files I ask for.
> Backend equivalent: `agi-backend/docs/AI_WORKFLOW.md`.

---

## 0. Working agreement

We work on **one ticket at a time** in **three phases**:

1. **Phase 1 — Analysis & discussion**
   - Restate the ticket in my own words.
   - Map acceptance criteria to a concrete implementation plan.
   - List open questions and needed files.
   - **STOP.** Wait for explicit confirmation before generating code.

2. **Phase 2 — Code generation**
   - Generate code aligned with the existing frontend (folder semantics,
     naming, hooks, stores, api client, i18n keys, styling).
   - Include tests, i18n entries, and any refactor needed to fit the structure.
   - Provide **drop-in files** (full contents), not diffs.
   - **STOP.** Wait for lint / build / test results before moving on.

3. **Phase 3 — Commits & PR**
   - Conventional commit messages, logically split.
   - PR title + body with AC checklist, test evidence, screenshots if UI.
   - Branch naming: `feature/agi-<n>-<slug>` or `fix/agi-<n>-<slug>`.

**Rules I follow:**

- Never skip Phase 1.
- Never assume the stack — ask if unsure.
- Never silently change the folder semantics (§2) or the api client (§4).
- Never introduce a new global dependency without flagging it.
- Always flag contradictions between the ticket and the existing code.
- Tests + lint + build must pass locally **before** Phase 3.
- All code (files, identifiers, comments) in **English**; all UI text in **French** via i18n.

---

## 1. Stack

- **Runtime / package manager:** Node ≥ 20, npm ≥ 9
- **Language:** TypeScript `~6.0`, strict mode, ES2023 target
- **UI:** React 19, `react-dom` 19
- **Build:** Vite 8 (`@vitejs/plugin-react`)
- **Routing:** React Router 7 (`react-router-dom`)
- **Server state:** TanStack Query v5 _(planned — see §4)_
- **Client state:** Zustand 5 with `persist` middleware
- **HTTP:** axios 1.x, single instance in `src/lib/http.ts`
- **Forms:** React Hook Form + Zod _(planned — see §5)_
- **Styling:** Tailwind CSS 4 via `@tailwindcss/vite` (CSS-first, no `tailwind.config.js`)
- **Icons:** `lucide-react`
- **Notifications:** `sonner` (toasts)
- **i18n:** `react-i18next` _(planned — see §6)_
- **Testing:** Vitest + React Testing Library + jsdom _(planned — see §7)_
- **Lint:** ESLint 10 flat config
- **Format:** Prettier 3
- **Git hooks:** Husky 9 + lint-staged
- **CI/CD:** none yet — to be set up in the next ticket (Vercel deploy target)

---

## 2. Project layout

### 2.1 Structure (in place since AGI-28)

```python
src/
├── modules/                    # Domain modules — one folder per bounded context
│   ├── identity/
│   ├── parties/
│   ├── properties/
│   ├── services/
│   ├── commercial/
│   ├── work-management/
│   ├── financial/
│   └── assets/
│
├── components/                 # Cross-domain, reusable UI
│   ├── ui/                     # Design-system primitives (Button, Input, Dialog)
│   ├── common/                 # Reusable non-primitive widgets
│   │                           #   (DataTable, EmptyState, ConfirmDialog,
│   │                           #    ProtectedRoute, Layout)
│   └── layout/                 # App shell (Header, Sidebar, Footer)
│
├── api/                        # Cross-module API functions only
│   └── auth.api.ts             # Auth is cross-cutting → lives here
│
├── lib/                        # Low-level infrastructure (no business logic)
│   ├── http.ts                 # axios instance + interceptors
│   ├── queryClient.ts          # TanStack Query client
│   └── env.ts                  # Typed access to import.meta.env
│
├── hooks/                      # Global hooks only (useMediaQuery, useDebounce)
│
├── store/                      # Global Zustand stores only
│   └── authStore.ts            # Auth + tenant are global
│
├── routes/                     # Router tree composition
│   └── index.tsx               # Aggregates module routes
│
├── i18n/                       # react-i18next setup
│   ├── index.ts
│   └── locales/
│       ├── fr.json
│       └── ar.json
│
├── utils/                      # Pure helpers (formatDate, cn, debounce)
│
├── types/                      # Types used by 3+ modules
│
├── assets/                     # images / fonts (bundled)
├── App.tsx
├── main.tsx
├── index.css                   # @import "tailwindcss"; + theme tokens
└── vite-env.d.ts
```

### 2.2 Module internal structure (B.2 → Option 1)

Every domain module follows this shape. Folders that don't apply are omitted.

```python
modules/<domain>/
├── components/ #Domain-specific components
├── pages/  #Route-level pages (default export)
├── hooks/ #TanStack Query hooks + UI hooks
├── api/  #Module API functions (thin wrappers over http)
├── store.ts  #Module Zustand slice (only if needed)
├── types.ts #Domain types
├── routes.tsx  #Route definitions (lazy-loaded)
└── index.ts  #Public barrel — the ONLY entry point other

#modules may import from
```

**Rule:** cross-module imports must go through `modules/<x>/index.ts`.
Importing from `modules/<x>/pages/Foo` directly is forbidden.

> **Migrated in AGI-28.** Every folder above exists in the repository.
> `src/pages/` retains only `NotFound.tsx` (app-level, not a domain).

### 2.3 Folder semantics (locked)

| Folder                  | Belongs here                                                      | Does NOT belong here                    |
| ----------------------- | ----------------------------------------------------------------- | --------------------------------------- |
| `src/modules/*`         | Domain logic — components, pages, hooks, api, store, types        | Generic UI                              |
| `src/components/ui`     | Design-system primitives (no domain, no api)                      | Anything importing `@/api` or `@/store` |
| `src/components/common` | Reusable widgets (may use `ui/`, may not use modules)             | Domain components                       |
| `src/components/layout` | App shell (Header, Sidebar, Layout)                               | Business components                     |
| `src/api`               | **Cross-module** API functions only (auth is the current example) | Module-specific calls                   |
| `src/lib`               | Infra: `http`, `queryClient`, `env`                               | Business logic                          |
| `src/hooks`             | Global hooks used by 3+ modules                                   | Module hooks                            |
| `src/store`             | Global Zustand stores                                             | Module slices                           |
| `src/routes`            | Route tree composition only                                       | Route components (they live in pages)   |
| `src/types`             | Types used by 3+ modules                                          | Module types                            |
| `src/utils`             | Pure functions (input → output, no side effects)                  | Anything with `import` from api/store   |

When unsure, **prefer the module folder**. It's easier to promote a file to `shared` later than to guess wrong.

### 2.4 Module route registration

Each module exports a `routes.tsx`:

```tsx
// modules/properties/routes.tsx
import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

const PropertiesListPage = lazy(() => import('./pages/PropertiesListPage'));
const PropertyDetailPage = lazy(() => import('./pages/PropertyDetailPage'));

export const propertiesRoutes: RouteObject[] = [
  { path: 'properties', element: <PropertiesListPage /> },
  { path: 'properties/:id', element: <PropertyDetailPage /> },
];
```

`src/routes/index.tsx` composes them under the protected layout.

---

## 3. Coding conventions

### 3.1 Naming

- **Files:** match their main export.
  - Component: `PascalCase.tsx` (`PropertiesListPage.tsx`, `Button.tsx`)
  - Hook: `useCamelCase.ts` (`useProperties.ts`)
  - Store: `camelCase.ts` (`authStore.ts`)
  - Utility / api: `camelCase.ts` (`formatDate.ts`, `properties.api.ts`)
  - Type-only: `camelCase.ts` (`property.ts` or `types.ts` inside a module)
- **Components:** `PascalCase`.
- **Hooks:** `useXxx`.
- **Constants:** `UPPER_SNAKE_CASE`.
- **Booleans:** `isXxx` / `hasXxx` / `canXxx`.

### 3.2 Imports

- Use `@/` alias for anything outside the current folder: `@/components/ui/Button`.
- Relative imports only for siblings/parents in the same feature: `./PropertyCard`, `../hooks/useProperties`.
- **No `.js` extensions** — bundler mode, not NodeNext. (Different from backend.)
- Order: React → libraries → `@/` imports → relative → types.
- Use `import type` for type-only imports (mandatory with `verbatimModuleSyntax`).

```tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { useProperties } from '../hooks/useProperties';
import type { Property } from '../types';
```

### 3.3 Components

- **Function components only.** No class components.
- **Named exports** for components except pages (pages may use `default` for lazy loading).
- Props interface named `<ComponentName>Props`, declared above the component.
- Prefer **composition over props explosion** — use children and slots.
- Extract logic into hooks once a component exceeds ~150 lines.

```tsx
interface PropertyCardProps {
  property: Property;
  onSelect: (id: string) => void;
}

export function PropertyCard({ property, onSelect }: PropertyCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(property.id)}
      className="rounded-lg border p-4 hover:shadow-md"
    >
      <h3 className="font-semibold">{property.name}</h3>
    </button>
  );
}
```

### 3.4 State management — three tiers

| Kind of state               | Where                             | Example                               |
| --------------------------- | --------------------------------- | ------------------------------------- |
| **Server state** (from API) | TanStack Query                    | list of properties, user profile      |
| **Global client state**     | Zustand in `src/store/`           | auth token, current tenant, theme     |
| **Module client state**     | Zustand in `modules/<x>/store.ts` | filters, selected tab within a module |
| **Component state**         | `useState` / `useReducer`         | form input, modal open/closed         |

**Rule:** never put server data into Zustand. If it comes from the API, it lives in TanStack Query's cache.

**Rule:** never put local component state into a store. If only one component reads it, `useState` is enough.

### 3.5 Data fetching (TanStack Query)

Every query has a **key factory** in the module's `hooks/` folder:

```ts
// modules/properties/hooks/queryKeys.ts
export const propertyKeys = {
  all: ['properties'] as const,
  lists: () => [...propertyKeys.all, 'list'] as const,
  list: (filters: PropertyFilters) => [...propertyKeys.lists(), filters] as const,
  details: () => [...propertyKeys.all, 'detail'] as const,
  detail: (id: string) => [...propertyKeys.details(), id] as const,
};
```

Hooks wrap `useQuery` / `useMutation` and expose only what the UI needs:

```ts
// modules/properties/hooks/useProperties.ts
export function useProperties(filters: PropertyFilters) {
  return useQuery({
    queryKey: propertyKeys.list(filters),
    queryFn: () => propertiesApi.list(filters),
    staleTime: 30_000,
  });
}
```

**Rule:** mutations invalidate the relevant query keys on success. No manual refetch.

### 3.6 Forms (React Hook Form + Zod)

Every form has a Zod schema and a typed `useForm`:

```tsx
const propertySchema = z.object({
  name: z.string().min(2).max(100),
  address: z.string().min(5),
  surface: z.coerce.number().positive(),
});
type PropertyFormValues = z.infer<typeof propertySchema>;

export function PropertyForm({ onSubmit }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PropertyFormValues>({ resolver: zodResolver(propertySchema) });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input {...register('name')} />
      {errors.name && <FormError>{errors.name.message}</FormError>}
      ...
    </form>
  );
}
```

**Rule:** the Zod schema is the single source of truth. Types are derived with `z.infer`, never declared twice.

**Rule:** backend error messages are French and displayed as-is via `sonner`. Client-side validation messages are also French (i18n key).

### 3.7 Styling (Tailwind 4)

- **Utility classes inline.** No CSS modules, no styled-components.
- **`cn()` helper** in `src/utils/cn.ts` for conditional classes:
  ```ts
  import { clsx, type ClassValue } from 'clsx';
  import { twMerge } from 'tailwind-merge';
  export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
  ```
- **Design tokens** declared in `src/index.css` under `@theme` (Tailwind 4 CSS-first config).
- **Never hardcode colors.** Use semantic tokens (`bg-primary`, `text-muted-foreground`) — some already exist (`primary`, `muted-foreground`).
- **Responsive first**: mobile-first breakpoints, `sm:` `md:` `lg:`.
- **No arbitrary values** unless justified: prefer `p-4` over `p-[13px]`.

### 3.8 Error handling

- **Runtime errors** — thrown from `lib/http.ts` as `ApiError`:
  ```ts
  export class ApiError extends Error {
    constructor(
      public readonly code: string,
      message: string,
      public readonly status: number,
      public readonly details?: unknown
    ) {
      super(message);
      this.name = 'ApiError';
    }
  }
  ```
- **Query errors** — surfaced via TanStack Query's `error` field; rendered by feature pages, not globally.
- **Mutation errors** — caught in the `onError` handler, shown via `toast.error(error.message)`.
- **Global errors** — a top-level `<ErrorBoundary>` in `App.tsx` catches render errors.
- **401** — handled once, in the response interceptor: clears the auth store and redirects to `/login`.

### 3.9 Accessibility

- Buttons and links: use semantic elements (`<button>`, `<a>`), not `<div onClick>`.
- Every form control has a `<label>` (or `aria-label`).
- Focus states are never removed — always styled.
- Modals use `role="dialog"` and trap focus.

---

## 4. Backend integration

### 4.1 Base URL

**Dev:** Vite proxy. `lib/http.ts` uses a **relative** base URL `/api/v1`.

```ts
// vite.config.ts
export default defineConfig({
  // ...
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
```

**Prod:** `VITE_API_URL` env var points to the deployed backend. The client falls back to `/api/v1` if unset.

```ts
// lib/http.ts
import { env } from './env';
export const http = axios.create({
  baseURL: env.VITE_API_URL ?? '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});
```

**Rule:** never hardcode `localhost:3000` or any hostname in feature code. It lives in `.env` / `lib/env.ts` only.

### 4.2 Tenant header

Today the backend requires `X-Tenant-Id` on every request. Until login is wired:

- **Dev default:** `VITE_DEFAULT_TENANT_ID` env var (`test-tenant`).
- **Runtime:** read from `authStore.tenantId` when auth lands.
- **Injected in one place:** the request interceptor in `lib/http.ts`.

```ts
// lib/http.ts — request interceptor
http.interceptors.request.use((config) => {
  const { token, tenantId } = useAuthStore.getState();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (tenantId) config.headers['X-Tenant-Id'] = tenantId;
  else if (env.VITE_DEFAULT_TENANT_ID) {
    config.headers['X-Tenant-Id'] = env.VITE_DEFAULT_TENANT_ID;
  }
  return config;
});
```

### 4.3 Response envelope

The backend always returns:

```json
{ "success": true,  "data": <T>, "meta": { ... } }
{ "success": false, "error": { "code": "...", "message": "...", "details": "..." } }
```

The response interceptor unwraps `data` on success and throws `ApiError` on failure:

```ts
// lib/http.ts — response interceptor
http.interceptors.response.use(
  (response) => response.data.data,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    const body = error.response?.data?.error;
    throw new ApiError(
      body?.code ?? 'UNKNOWN',
      body?.message ?? 'Une erreur est survenue',
      error.response?.status ?? 0,
      body?.details
    );
  }
);
```

**Consequence:** API functions in `modules/<x>/api/` return the **unwrapped payload**, not the envelope:

```ts
// modules/properties/api/properties.api.ts
export const propertiesApi = {
  list: (filters: PropertyFilters) => http.get<Property[]>('/properties', { params: filters }),
  detail: (id: string) => http.get<Property>(`/properties/${id}`),
  create: (data: CreatePropertyInput) => http.post<Property>('/properties', data),
};
```

### 4.4 Client boot registration (avoids the current cycle)

To break the current `client.ts ⇄ authStore` cycle, `lib/http.ts` does **not** import the store at module load time. Instead, `main.tsx` registers a getter at boot:

```ts
// lib/http.ts
type AuthGetter = () => { token: string | null; tenantId: string | null };
let getAuth: AuthGetter = () => ({ token: null, tenantId: null });
export const setAuthGetter = (fn: AuthGetter) => {
  getAuth = fn;
};
```

```ts
// main.tsx (before rendering)
import { setAuthGetter } from '@/lib/http';
import { useAuthStore } from '@/store/authStore';
setAuthGetter(() => {
  const { token } = useAuthStore.getState();
  return { token, tenantId: import.meta.env.VITE_DEFAULT_TENANT_ID ?? null };
});
```

This removes the import cycle permanently.

---

## 5. Testing rules

### 5.1 Stack

- **Vitest** — unit + component tests, Vite-native.
- **@testing-library/react** — component rendering + user interactions.
- **@testing-library/jest-dom** — DOM matchers.
- **jsdom** — test environment.

Config in `vite.config.ts` (via `test:` block) or a separate `vitest.config.ts`.

### 5.2 File layout

Tests live **next to the code** as `*.test.ts(x)`:

```
modules/properties/
├── components/
│   ├── PropertyCard.tsx
│   └── PropertyCard.test.tsx
├── hooks/
│   ├── useProperties.ts
│   └── useProperties.test.tsx
└── pages/
    ├── PropertiesListPage.tsx
    └── PropertiesListPage.test.tsx
```

Utilities in `src/utils/` get `formatDate.test.ts`, etc.

### 5.3 What to test

- **Utils / pure functions** — every branch. Cheap, fast, high value.
- **Hooks** — with `renderHook` from RTL, wrap in `QueryClientProvider` when using TanStack Query.
- **Components** — user-visible behavior, not implementation. Assert on what the user sees (text, roles, labels), not on state or props.
- **Pages** — only the critical flows (login, list load, empty state, error state). Don't test every variant.

**Do NOT test:**

- Third-party libraries.
- Pure presentational primitives (`Button` doesn't need a test unless it has logic).
- Styling (Tailwind classes) — visual regression is a separate concern.

### 5.4 Mocking the API

Mock `lib/http.ts` at the module level with `vi.mock`:

```ts
vi.mock('@/lib/http', () => ({
  http: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));
```

Wrap components in a fresh `QueryClient` per test:

```tsx
const renderWithProviders = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
};
```

Put `renderWithProviders` in `src/test/renderWithProviders.tsx` (a shared test util).

### 5.5 Coverage

No hard threshold. Aim for **critical paths** covered: API calls, form validation, error states. Skip coverage theatre.

---

## 6. i18n

- Library: `react-i18next` + `i18next`.
- Locale files in `src/i18n/locales/<lang>.json`.
- **Only locale today: `fr`.**
- All user-facing strings go through `t()`:

```tsx
const { t } = useTranslation();
return <h1>{t('properties.list.title')}</h1>;
```

```json
{
  "properties": {
    "list": {
      "title": "Propriétés",
      "empty": "Aucune propriété trouvée",
      "error": "Impossible de charger les propriétés"
    }
  }
}
```

**Rules:**

- **No literal French in `.tsx` files.** If it's shown to the user, it's a key.
- **No literal English in UI either** — the app is French-only, use French values in `fr.json`.
- **Code (identifiers, comments, logs)** stays in English.
- **Key naming:** `<module>.<section>.<purpose>` (e.g. `properties.form.saveButton`).
- **Interpolation:** `t('properties.detail.surface', { value: 120 })`.
- **Plurals:** use i18next's `_one` / `_other` suffixes.

---

## 7. Git & PR conventions

### 7.1 Branch model (same as backend)

- `main` — production, protected.
- `develop` — integration, source of features.
- `feature/agi-<n>-<slug>` — new work.
- `fix/agi-<n>-<slug>` — bug fixes.
- `chore/<slug>` — tooling / deps / CI (no ticket number needed if generic).

### 7.2 Conventional commits

Format: `AGI-<n> <type>(<scope>): <description>`

- `feat(properties): add property list page`
- `fix(auth): redirect to /login on 401`
- `chore(deps): bump react-router-dom to 7.18.3`
- `refactor(ui): extract DataTable from three pages`
- `style: apply prettier`
- `test(properties): cover list page empty state`
- `docs: add AI_WORKFLOW.md`

**Scope** = module name (`properties`, `identity`) or infra (`ui`, `lib`, `routes`, `i18n`).
**Ticket id** as a `AGI-<n>` prefix (matches README convention).
**One logical change per commit.** The repo must build after every commit.

### 7.3 Pre-push checklist

```bash
npm run lint         # ESLint
npm run format:check # Prettier
npm run build        # tsc + vite build
npm run test         # Vitest
```

All four must pass. Husky pre-commit runs ESLint + Prettier on staged files.

### 7.4 PR

- **Base:** `develop`.
- **Title:** mirrors the ticket: `feat(properties): Property List Page (AGI-XX)`.
- **Body sections:** Context · Type of change · What's included ·
  Acceptance criteria (table) · Test evidence · Screenshots (if UI) ·
  Deployment notes · How to review · Checklist.
- **Screenshots** are mandatory for any user-visible change.
- **Link the Jira ticket** in the description.

### 7.5 Cleanup commit hygiene

- No commented-out code in commits.
- No `console.log` left in — use `sonner` toasts or a proper logger.
- No `.env` commits.
- No `dist/` commits.

---

## 8. Common pitfalls (learned from prior tickets)

| Pitfall                                                                                         | Fix                                                                                   |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `lib/http.ts` importing the auth store at module load → circular dep with the store's api calls | Use the **auth getter registration** pattern in §4.4                                  |
| Hardcoded backend hostname (`:5000`, `:3000`) in feature code                                   | Vite proxy in dev; `VITE_API_URL` in prod                                             |
| Server data duplicated in Zustand → cache invalidation hell                                     | Server state lives in TanStack Query only                                             |
| Zod schema and TS type declared separately → drift                                              | `type X = z.infer<typeof xSchema>` always                                             |
| French strings inline in JSX → untranslatable, unsearchable                                     | `t('module.section.key')` + entry in `fr.json`                                        |
| Two `ProtectedRoute` variants (`PrivateRoute`, `PublicRoute`)                                   | Consolidate to one; see AGI-28                                                        |
| `role` field on user that doesn't exist in the backend `User` model                             | Use `workerType.code` (classification) and, when auth lands, a separate `roles` array |
| Path alias `@/` used in TS but not configured in ESLint import resolver                         | Add `eslint-plugin-import` + `settings: { 'import/resolver': { typescript: {} } }`    |
| `.eslintrc.js` and `eslint.config.js` both present                                              | Delete `.eslintrc.js`; ESLint 9+ reads only the flat config                           |
| `npm run lint` uses `--ext .ts` (deprecated)                                                    | Remove `--ext`; the flat config's `files` globs govern                                |

---

## 9. Session kickoff template

When starting a new frontend ticket, paste:

```
[This file]

Ticket: <AGI-XX title + Jira XML or description>

Relevant files: <the files I should read>

Previous frontend ticket: <AGI-XX>

Let's start Phase 1.
```

Then we go through the three phases. Do not skip Phase 1. Do not move to Phase 2 until I confirm. Do not move to Phase 3 until lint / build / tests pass.

---

## 10. Definition of Done (per ticket)

- [ ] All acceptance criteria mapped to code + tests
- [ ] `npm run lint` clean
- [ ] `npm run format:check` clean
- [ ] `npm run build` clean
- [ ] `npm run test` green
- [ ] All user-visible strings go through `t()` and exist in `fr.json`
- [ ] No `any` in new code (unless justified by a comment)
- [ ] No `console.log` in committed code
- [ ] Accessibility basics covered (semantic elements, labels, focus)
- [ ] PR opened against `develop` with AC checklist + test evidence + screenshots (if UI)
- [ ] Jira ticket linked in PR description

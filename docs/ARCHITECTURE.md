# AGI Frontend — Architecture

## Principles

1. **Feature-first.** Code lives with the domain it serves, not with
   its technical role. A new "properties" feature gets a folder, not a
   file scattered across `hooks/`, `services/`, `types/`.
2. **Single responsibility per folder.** `lib/` is infrastructure,
   `utils/` is pure functions, `api/` is HTTP clients. Each has one job.
3. **Explicit boundaries.** Cross-module imports go through the target
   module's `index.ts`. Never reach into `modules/x/pages/Foo` from
   `modules/y`.
4. **Server state ≠ client state.** API data lives in TanStack Query's
   cache. Zustand holds auth and tenant only.
5. **Wire format matches the backend.** Types in `src/types/` mirror
   `agi-backend/prisma/schema.prisma`. Never invent fields.

## Folder map

| Folder                  | Purpose                                               |
| ----------------------- | ----------------------------------------------------- |
| `src/modules/*`         | Domain code — one folder per bounded context          |
| `src/components/ui`     | Design-system primitives (no domain knowledge)        |
| `src/components/common` | Reusable widgets (may use `ui/`)                      |
| `src/components/layout` | App shell (Header, Sidebar, Layout)                   |
| `src/api`               | **Cross-module** HTTP clients (auth, shared lookups)  |
| `src/lib`               | Infrastructure: `http.ts`, `env.ts`, `queryClient.ts` |
| `src/hooks`             | Global hooks used by 3+ modules                       |
| `src/store`             | Global Zustand stores (auth today)                    |
| `src/routes`            | Route tree composition                                |
| `src/i18n`              | i18next setup + locale files                          |
| `src/utils`             | Pure functions (`cn`, `formatDate`, `statusStyles`)   |
| `src/types`             | Types used by 3+ modules                              |
| `src/pages/`            | App-level pages such as landing and not-found         |

## Module shape

Every module follows this layout. Folders that don't apply are omitted.

```
modules/<domain>/
├── components/      # Domain-specific components
├── pages/           # One folder per route-level page
│   └── <page>/
│       ├── components/  # Components used only by this page
│       ├── hooks/       # Page-specific hooks, when needed
│       ├── services/    # Page-specific orchestration, when needed
│       ├── types/       # Page-specific types, when needed
│       └── *.tsx        # Page entry point and colocated tests/styles
├── hooks/           # Module hooks (TanStack Query + UI)
├── api/             # Module HTTP clients
├── store.ts         # Module Zustand slice (only if needed)
├── types.ts         # Domain types
├── routes.tsx       # RouteObject[] exports
├── index.ts         # Public barrel — the module's only surface
└── README.md        # One-paragraph scope description
```

## Route composition

`src/routes/index.tsx` composes route arrays exported by each module.
Most protected routes are nested under `<Layout />`; standalone protected
routes that render their own shell are guarded separately. Public routes
live outside the protected groups. To add a module, create the folder
with a `routes.tsx` exporting route arrays, then add them to the
composition.

`ProtectedRoute` gates authenticated pages and rejects inactive accounts.
`PublicOnlyRoute` keeps signed-in production users out of sign-in routes.
These are navigation guards only: every API endpoint must independently
authenticate, authorize permissions, and enforce tenant isolation.
The current user response has no explicit permissions contract, so do not
infer admin access from `workerType`; add role/permission guards only after
the backend exposes authoritative permissions.

## API and security boundaries

- Use the shared `api` client from `src/lib/http.ts`; do not create feature-level Axios instances.
- Keep endpoint functions in their domain module's `api/` folder and use typed request/response payloads that match the backend contract.
- The client adds bearer and tenant headers only to URLs under the configured API base path; it normalizes errors to `ApiError`, times requests out, and retries a `401` once after a shared refresh.
- Use TanStack Query for server data and clear its cache when sessions change or end to prevent cross-user/tenant data reuse.
- Do not treat client-side guards, hidden controls, or tenant headers as authorization. The backend must verify the session, permissions, tenant membership, and ownership on every request.
- Tokens currently follow the backend's JSON bearer-token contract and are persisted by Zustand in browser storage. This is accessible to same-origin JavaScript; a secure `HttpOnly`, `Secure`, `SameSite` cookie or backend-for-frontend requires corresponding backend support and is the preferred production migration.
- The backend remains responsible for CORS, CSRF strategy (especially if cookie auth is introduced), rate limiting, input validation, audit logging, and safe error messages.
- Hosting must enforce HTTPS and security response headers. Configure a restrictive CSP at the hosting layer after enumerating the API and font origins used by the deployment.

## State boundaries

| Kind                | Lives in             | Example               |
| ------------------- | -------------------- | --------------------- |
| Server state        | TanStack Query       | list of properties    |
| Global client state | `src/store/`         | auth token, tenant    |
| Module client state | `modules/x/store.ts` | filters, selected tab |
| Component state     | `useState`           | modal open            |

Never copy server data into Zustand. Never put one component's local
state in a global store.

## Loading states

- Use the shared `Skeleton` primitive for content placeholders instead of a generic spinner when the page structure is known.
- Keep placeholder geometry close to the content it replaces to reduce layout shift; use route-level compositions for whole-page/session loading.
- Mark the loading region with `role="status"`, a localized accessible label, and `aria-busy="true"`. Individual skeleton shapes are decorative and hidden from assistive technology.
- Respect reduced-motion preferences. Do not render fake records or treat a skeleton as a substitute for error, empty, or permission states.
- Add page-specific skeletons when real API data loading is implemented; the current dashboard and list pages are static placeholders and should not show artificial loading states.

## Related docs

- `AI_WORKFLOW.md` — session conventions for AI-assisted work
- `MIGRATION.md` — old → new path mapping for AGI-28
- `agi-backend/docs/AI_WORKFLOW.md` — backend counterpart

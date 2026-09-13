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

| Folder                   | Purpose                                               |
| ------------------------ | ----------------------------------------------------- |
| `src/modules/*`          | Domain code — one folder per bounded context          |
| `src/components/ui`      | Design-system primitives (no domain knowledge)        |
| `src/components/common`  | Reusable widgets (may use `ui/`)                      |
| `src/components/layout`  | App shell (Header, Sidebar, Layout)                   |
| `src/api`                | **Cross-module** HTTP clients (auth, shared lookups)  |
| `src/lib`                | Infrastructure: `http.ts`, `env.ts`, `queryClient.ts` |
| `src/hooks`              | Global hooks used by 3+ modules                       |
| `src/store`              | Global Zustand stores (auth today)                    |
| `src/routes`             | Route tree composition                                |
| `src/i18n`               | i18next setup + locale files                          |
| `src/utils`              | Pure functions (`cn`, `formatDate`, `statusStyles`)   |
| `src/types`              | Types used by 3+ modules                              |
| `src/pages/NotFound.tsx` | The one app-level page not owned by a domain          |

## Module shape

Every module follows this layout. Folders that don't apply are omitted.

```
modules/<domain>/
├── components/      # Domain-specific components
├── pages/           # Route-level pages (default export)
├── hooks/           # Module hooks (TanStack Query + UI)
├── api/             # Module HTTP clients
├── store.ts         # Module Zustand slice (only if needed)
├── types.ts         # Domain types
├── routes.tsx       # RouteObject[] exports
├── index.ts         # Public barrel — the module's only surface
└── README.md        # One-paragraph scope description
```

## Route composition

`src/routes/index.tsx` imports route arrays from each module and nests
them under a single protected `<Layout />` route. Public routes live
outside that group. To add a module, create the folder with a
`routes.tsx` exporting `RouteObject[]`, then add its array to the
composition.

## State boundaries

| Kind                | Lives in             | Example               |
| ------------------- | -------------------- | --------------------- |
| Server state        | TanStack Query       | list of properties    |
| Global client state | `src/store/`         | auth token, tenant    |
| Module client state | `modules/x/store.ts` | filters, selected tab |
| Component state     | `useState`           | modal open            |

Never copy server data into Zustand. Never put one component's local
state in a global store.

## Related docs

- `AI_WORKFLOW.md` — session conventions for AI-assisted work
- `MIGRATION.md` — old → new path mapping for AGI-28
- `agi-backend/docs/AI_WORKFLOW.md` — backend counterpart

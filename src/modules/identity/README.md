# Identity module

User-facing identity flows: authentication (login, register),
dashboard landing, and user profile.

## Scope

- Login / register pages (stub — real UI in a later ticket)
- Dashboard landing page
- Profile page

## Boundaries

- May import from `@/components/**`, `@/lib/**`, `@/utils/**`, `@/store/**`, `@/types/**`, `@/api/**`
- Must not import from other domain modules except via their `index.ts`

## Notes

- Worker classification is stored on `User.workerType` (see AGI-8).
  Do not introduce a `role` field — that concept lives in the backend's
  role/permission system and is not yet exposed to the frontend.

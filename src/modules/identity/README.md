# Identity module

User-facing identity flows: tenant-scoped authentication (sign-in),
dashboard landing, and user profile.

## Scope

- Tenant code + email/password sign-in for Jardinage, Piscine, and Nettoyage
- No public self-registration; accounts are invitation-only
- Password reset remains an email request until a backend reset API exists
- Dashboard landing page
- Profile page

## Boundaries

- May import from `@/components/**`, `@/lib/**`, `@/utils/**`, `@/store/**`, `@/types/**`, `@/api/**`
- Must not import from other domain modules except via their `index.ts`

## Notes

- Worker classification is stored on `User.workerType` (see AGI-8).
  Do not introduce a `role` field — that concept lives in the backend's
  role/permission system. Effective permissions are not yet exposed by
  `/identity/users/me`; do not infer them from worker type.

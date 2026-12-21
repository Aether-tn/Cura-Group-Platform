# Identity module

Tenant-scoped authentication, user lifecycle, and admin-facing role and
permission management.

## Scope

- Tenant code + email/password sign-in for Jardinage, Piscine, and Nettoyage
- One shared login screen serves `/login` and the existing `/connexion/*`
  URLs; after authentication, dashboard navigation uses the worker type
  from the signed-in token unless a safe return destination was requested
- No public self-registration; accounts are invitation-only
- Password reset remains an email request until a backend reset API exists
- Dashboard landing page
- Profile page
- Admin console for tenant users, roles, permissions, and assignments

## RBAC data model

The admin console follows the backend's authorization graph:

```text
Tenant -> Users -> UserRoleAssignment -> Roles
Roles -> RolePermissionAssignment -> Permissions
User -> Effective permissions (read-only resolution)
```

Users are tenant-scoped; roles belong to the current tenant or may be
system roles; permissions are global reference data. Worker types are a
separate classification and do not grant roles or permissions. The UI
uses the authenticated shared API client and backend endpoints directly.
The backend remains authoritative for authorization and tenant isolation;
403 responses are shown rather than bypassed or inferred from the
worker-type label.

## Boundaries

- May import from `@/components/**`, `@/lib/**`, `@/utils/**`, `@/store/**`, `@/types/**`, `@/api/**`
- Must not import from other domain modules except via their `index.ts`

## Notes

- Worker classification is stored on `User.workerType` (see AGI-8).
  Do not introduce a `role` field — that concept lives in the backend's
  role/permission system. Effective permissions are read through
  `/identity/users/{userId}/permissions`; do not infer them from worker type
  or add them to the `/identity/users/me` response.

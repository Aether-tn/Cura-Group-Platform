# AGI-28 Migration Reference

Old → new path mapping for reviewers. Every move below was part of
AGI-28 (Frontend Application Architecture).

## Pages

| Old                                             | New                                             | Notes            |
| ----------------------------------------------- | ----------------------------------------------- | ---------------- |
| `src/pages/auth/Login.tsx`                      | `src/modules/identity/pages/LoginPage.tsx`      | stubbed          |
| `src/pages/auth/Register.tsx`                   | `src/modules/identity/pages/RegisterPage.tsx`   | stubbed          |
| `src/pages/home/Home.tsx`                       | `src/modules/identity/pages/HomePage.tsx`       | stubbed          |
| `src/pages/dashboard/GestionnaireDashboard.tsx` | `src/modules/identity/pages/DashboardPage.tsx`  | merged + stubbed |
| `src/pages/dashboard/OuvrierDashboard.tsx`      | —                                               | deleted (merged) |
| `src/pages/clients/ClientList.tsx`              | `src/modules/parties/pages/PartiesListPage.tsx` | stubbed          |
| `src/pages/NotFound.tsx`                        | _(unchanged)_                                   | app-level page   |

## Infrastructure

| Old                  | New                                                                       |
| -------------------- | ------------------------------------------------------------------------- |
| `src/api/client.ts`  | `src/lib/http.ts`                                                         |
| `src/lib/helpers.ts` | `src/utils/formatDate.ts`, `src/utils/statusStyles.ts`, `src/utils/cn.ts` |

## Deleted (dead code)

| File                                       | Reason                                                      |
| ------------------------------------------ | ----------------------------------------------------------- |
| `src/hooks/useAuth.tsx`                    | Duplicate auth store — replaced by `src/store/authStore.ts` |
| `src/routes/PrivateRoute.tsx`              | Folded into `src/components/common/ProtectedRoute.tsx`      |
| `src/routes/PublicRoute.tsx`               | Not wired; delete                                           |
| `src/components/common/NavigationMenu.tsx` | Unused; sidebar is inline in `Layout.tsx`                   |
| `src/App.css`                              | Vite default, unused                                        |
| `src/assets/hero.png`                      | Only used by the old `Home.tsx`                             |
| `src/assets/react.svg`                     | Vite default                                                |
| `src/assets/vite.svg`                      | Vite default                                                |

## Behavioural changes

1. **`role` is gone.** `User` now has `workerType: { code, label }`,
   matching the backend model (AGI-8). Role-based route guards were
   removed; `ProtectedRoute` now only checks authentication.
2. **Dev auth bypass.** `src/main.tsx` seeds a fake `ADMINISTRATOR`
   user in dev so the app is navigable before real login lands
   (AGI-29).
3. **Single auth store.** The two competing stores (one in
   `hooks/useAuth.tsx`, one in `store/authStore.ts`) were merged.
4. **Tenant header.** Sent automatically by `lib/http.ts` from
   the tenant code entered at sign-in, or `VITE_DEFAULT_TENANT_ID` in dev.

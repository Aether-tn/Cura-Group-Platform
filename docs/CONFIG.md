# Configuration

Reference for the frontend environment variables, and the policy that
governs how they're accessed.

## Policy

1. **Every env var is declared in `src/lib/env.ts`.** No file outside
   `src/lib/env.ts` reads `import.meta.env` directly. Enforced by
   `src/lib/__tests__/env.test.ts`.
2. **Validation runs at module load.** In dev, Vite's overlay shows the
   error. In production, `vite build` fails.
3. **`.env` is gitignored; `.env.example` is committed.**
4. **`.env.example` is a contract.** Adding a variable to `env.ts`
   without adding it to `.env.example` fails the test suite.
5. **Never put secrets in `VITE_*` vars.** Vite inlines them into the
   client bundle — they are visible to anyone who downloads the JS.

## Variables

| Name                     | Required | Default       | Notes                                                                                |
| ------------------------ | -------- | ------------- | ------------------------------------------------------------------------------------ |
| `VITE_API_URL`           | no       | `/api/v1`     | Empty string → default. Relative path → dev proxy. Absolute http(s) → production.    |
| `VITE_APP_NAME`          | no       | `CURA`        | Displayed in headers and titles                                                      |
| `VITE_APP_VERSION`       | no       | `0.0.0`       | Informational                                                                        |
| `VITE_DEFAULT_TENANT_ID` | no       | `cura-groupe` | Legacy variable name; value is a tenant code and is used as the development fallback |

## Files

| File           | Committed | Purpose                  |
| -------------- | --------- | ------------------------ |
| `.env`         | ❌        | Local development values |
| `.env.example` | ✅        | Template for `.env`      |

## Setup

```bash
cp .env.example .env
# Edit .env if you need a non-default API URL or tenant.
```

## Dev vs production

| Aspect  | Development                                            | Production                                       |
| ------- | ------------------------------------------------------ | ------------------------------------------------ |
| API URL | empty → relative `/api/v1`, proxied by Vite to `:3000` | set to the deployed backend                      |
| Tenant  | `cura-groupe` fallback                                 | sign-in link may specify `?tenant=<tenant-code>` |

## The Vite proxy

In dev, `vite.config.ts` forwards `/api/*` to `http://localhost:3000`,
where the Neon-connected backend must be running. The frontend does not
provide a local mock API or database. The client uses a relative base URL
so the backend hostname never appears in code. See `vite.config.ts`.

## Backend counterpart

See `agi-backend/docs/CONFIG.md`. The development fallback value must
match a tenant code accepted by the backend. Production sign-in links may
provide a tenant code using the `tenant` query parameter.

## Verification

```bash
npm run lint
npm run format:check
npm run build
npm run test
```

**Expected:**

- `test` runs 7 new cases + 3 pre-existing Vitest suites (which currently have no test files — should stay green)
- Test count: 10 in `env.test.ts`
- All other commands exit 0

**Extra smoke test:**

```bash
npm run dev
```

Open the app → still loads normally (env validation passed).

Break it deliberately:

```bash
# Edit .env — set VITE_API_URL=not-a-url
npm run dev
# Expect: Vite overlay with "❌ Invalid Vite environment configuration"
# and the specific issue for VITE_API_URL
# Then restore.
```

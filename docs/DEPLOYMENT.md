# Deployment

How the AGI frontend is built and deployed to production.

## Target platform

| Concern  | Platform                | Notes                                |
| -------- | ----------------------- | ------------------------------------ |
| Hosting  | **Vercel**              | Static SPA, auto-deploy from `main`  |
| Config   | Vercel project settings | `VITE_*` vars set in the dashboard   |
| Backend  | Render                  | See `agi-backend/docs/DEPLOYMENT.md` |
| Database | Neon                    | Managed by the backend               |

## One-time setup

### 1. Neon + Render (backend)

Complete the backend deployment first — you'll need its URL for the
next step. See `agi-backend/docs/DEPLOYMENT.md`.

### 2. Vercel project

1. In the Vercel dashboard: **Add New → Project**.
2. Import this repository (`agi-frontend`).
3. Vercel auto-detects Vite. Confirm:
   - Framework: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
4. **Environment Variables** — add for the Production environment:
   - `VITE_API_URL` — the full URL of the deployed backend API,
     e.g. `https://agi-backend.onrender.com/api/v1`
   - `VITE_APP_NAME` — `AGI - Gestion Immobilière`
   - `VITE_APP_VERSION` — `1.0.0`
   - `VITE_DEFAULT_TENANT_ID` — development-only fallback tenant code;
     production users enter their tenant code at sign-in
5. Click **Deploy**.

### 3. Update the backend's `FRONTEND_URL`

In the Render dashboard, set the backend's `FRONTEND_URL` to the
Vercel URL so CORS works. Redeploy the backend.

## Configuration

Every variable is documented in [`docs/CONFIG.md`](./CONFIG.md).

**Rule:** `VITE_*` variables are inlined into the client bundle. They
are visible in the deployed JavaScript. **Never put secrets here.**

## Security baseline

- Serve production only over HTTPS. `vercel.json` configures HSTS,
  `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and a
  restrictive `Permissions-Policy`.
- Configure a deployment-specific Content Security Policy at the hosting
  layer. Include only the deployed API origin and the Google Fonts origins
  used by `index.html`; validate in report-only mode before enforcing it.
- Keep authorization, tenant membership/isolation, validation, and rate
  limiting on the backend. Frontend route guards are only a user-interface
  boundary and are not API access control.
- The current backend returns bearer tokens to the browser, where Zustand
  persists them. Treat this as an XSS-sensitive limitation; do not add
  third-party scripts, and plan a backend-supported `HttpOnly`, `Secure`,
  `SameSite` cookie or BFF session before claiming hardened token storage.
- The API client only sends credentials to the configured API base path.
  Configure backend CORS to allow only the exact production frontend origin.

## Build

```bash
npm ci                # deterministic install
npm run build         # tsc + vite build
```

Output: `dist/` — a static site (HTML + JS + CSS + assets).

Preview locally:

```bash
npm run preview
```

## Health verification

The frontend is a static site — there is no server-side health check.
Verification is a **manual browser step**:

1. Open the deployed URL.
2. Confirm the app loads (no blank screen, no console errors).
3. Navigate to `/properties` — the stub should render.
4. Toggle the language switcher (dev only — hidden in prod).
5. Open DevTools → Network → confirm API calls hit the deployed
   backend URL (not `localhost`).

**Optional scripted check:**

```bash
curl -sf https://your-app.vercel.app/ | grep -q '<div id="root">' \
  && echo "✅ HTML served" \
  || echo "❌ HTML missing"
```

## Environment variables

| Var                      | Production value                 | Where to set     |
| ------------------------ | -------------------------------- | ---------------- |
| `VITE_API_URL`           | Full backend URL + `/api/v1`     | Vercel dashboard |
| `VITE_APP_NAME`          | `AGI - Gestion Immobilière`      | Vercel dashboard |
| `VITE_APP_VERSION`       | Release version                  | Vercel dashboard |
| `VITE_DEFAULT_TENANT_ID` | Development fallback tenant code | Vercel dashboard |

Changing a `VITE_*` var requires a **redeploy** — Vite inlines the
values at build time.

## Rollback

Vercel keeps every deployment. In the dashboard:

**Project → Deployments → [previous deployment] → Promote to Production.**

No database concerns — the frontend has no persistent state.

## Common issues

| Symptom                            | Cause                            | Fix                                       |
| ---------------------------------- | -------------------------------- | ----------------------------------------- |
| Blank page after deploy            | SPA route not rewritten          | Verify `vercel.json` rewrites are applied |
| CORS error in console              | Backend `FRONTEND_URL` mismatch  | Update backend env var, redeploy backend  |
| API calls hit `localhost`          | `VITE_API_URL` not set in Vercel | Set it, redeploy                          |
| 404 on `/properties` after refresh | SPA rewrite missing              | Check `vercel.json` is committed          |
| Assets not caching                 | `/assets/*` header missing       | Verify `vercel.json` headers block        |

## Related docs

- [`docs/CONFIG.md`](./CONFIG.md) — every env var
- [`docs/RELEASE_CHECKLIST.md`](./RELEASE_CHECKLIST.md) — pre/post steps
- [`vercel.json`](../vercel.json) — build + headers config
- Backend: `agi-backend/docs/DEPLOYMENT.md`
- [Vercel Vite docs](https://vercel.com/docs/frameworks/vite)

# Temporary AGI frontend mock API

This dependency-free, local-only mock lives in the frontend repository and supports the authentication flow. It does not change the frontend UI or production backend.

## Confirmed scope

The authentication flow uses these backend operations:

| Method | Path                            | Purpose                  |
| ------ | ------------------------------- | ------------------------ |
| `POST` | `/api/v1/identity/auth/login`   | Sign in                  |
| `POST` | `/api/v1/identity/auth/refresh` | Rotate tokens            |
| `POST` | `/api/v1/identity/auth/logout`  | Revoke the refresh token |
| `GET`  | `/api/v1/identity/users/me`     | Load the signed-in user  |

These are mounted under `/api/v1` in the backend. The mock follows the backend's strict request bodies, Bearer header, `X-Tenant-Id` tenant context, success envelope, ISO date strings, and auth error envelope. Auth errors use `{ "success": false, "message": "..." }` in the backend; they do not use the general `{ "success": false, "error": { ... } }` envelope.

The admin dashboard also reads `GET /api/v1/identity/users?page=1&limit=5&sort=createdAt:desc` for tenant user totals and recent accounts, and `GET /api/v1/service-catalog/services/tree` for active and inactive service counts. These two dashboard endpoints are not implemented by this local mock; use the real backend on port `3000` to load dashboard data.

## Data

The mock reads the workspace-root `db.json` directly; it does not use a duplicate fixture. The file has two Tenants, one administrator, three field-worker demo accounts, WorkerTypes, Roles, Permissions, PropertyTypes, and two Properties. The mock uses the active `dev-tenant` and the User linked to it; `User.tenantId` references `Tenant.id`, and the User's `workerTypeId` is resolved against `workerTypes`. Other collections remain available in the JSON but are not exposed as API endpoints.

Development sign-in uses the values in the root database:

- Tenant code: `dev-tenant`
- Email: `dev@aetherit.tn`
- Password: any password meeting the login format rules (at least 8 characters, uppercase, lowercase, number, and special character)

The manager dashboard account is:

- Email: `manager@cura.local`
- Type: `PROPERTY_MANAGER`
- Password: any password meeting the same format rules

Field-worker demo accounts use the same tenant and show a service-specific dashboard after sign-in:

| Service   | Email                   |
| --------- | ----------------------- |
| Jardinage | `jardinier@cura.local`  |
| Piscine   | `pisciniste@cura.local` |
| Nettoyage | `nettoyage@cura.local`  |

For these mock accounts, use any password meeting the login format rules; the mock intentionally accepts it without storing a real credential.

The demo fixtures intentionally mark their hash `MOCK_ONLY_NO_AUTH_PASSWORD_HASH`. For these records only, the mock accepts any format-valid password so the sign-in flow can be tested without inventing or storing real credentials. This bypass exists only in the temporary local mock. It binds to port `3000` on all interfaces so the Wi-Fi-accessible Vite server can proxy to it. Stop any backend process already using that port first.

## Run locally

No package install or production dependency is needed. Use Node.js 20 or newer.

1. From the frontend repository root, run:

   ```powershell
   npm run dev
   ```

   This starts both the mock API and frontend. Open the Vite **Network** URL
   shown in the terminal from another device on the same Wi-Fi network.

2. Stop both servers with `Ctrl+C` when finished.

To switch back to the real API, stop the mock and start your backend as usual. Do not run both servers on port `3000`.

## API examples

Examples use the Tenant and User in the root `db.json`. The backend accepts a tenant code or UUID in `X-Tenant-Id`; in development it also falls back to its configured default if the header is absent. The mock defaults to the `dev-tenant` code.

### Login

```http
POST /api/v1/identity/auth/login
Content-Type: application/json
X-Tenant-Id: dev-tenant

{"email":"dev@aetherit.tn","password":"TestPass2026!"}
```

Success (`200`; token strings are generated per run):

```json
{
  "success": true,
  "data": {
    "accessToken": "<opaque mock access token>",
    "refreshToken": "<opaque mock refresh token>",
    "tokenType": "Bearer",
    "expiresIn": "15m",
    "user": {
      "id": "7fb68d4c-4628-5499-abcc-c4f8ede624ac",
      "email": "dev@aetherit.tn",
      "tenantId": "7692ee43-5f8c-5c85-be19-ec949010324e"
    }
  }
}
```

Invalid credentials (`401`):

```json
{ "success": false, "message": "Identifiants invalides." }
```

### Refresh

```http
POST /api/v1/identity/auth/refresh
Content-Type: application/json
X-Tenant-Id: dev-tenant

{"refreshToken":"<refresh token from login>"}
```

Success (`200`; token strings are generated per run):

```json
{
  "success": true,
  "data": {
    "accessToken": "<new opaque mock access token>",
    "refreshToken": "<new opaque mock refresh token>",
    "tokenType": "Bearer",
    "expiresIn": "15m"
  }
}
```

The supplied refresh token is revoked and cannot be used a second time.

Unknown, expired, revoked, or wrong-tenant token (`401`):

```json
{ "success": false, "message": "Jeton de rafraîchissement invalide." }
```

### Logout

```http
POST /api/v1/identity/auth/logout
Content-Type: application/json
X-Tenant-Id: dev-tenant

{"refreshToken":"<refresh token from login>"}
```

Success (`200`; repeated logout of the same known token is idempotent):

```json
{ "success": true, "data": { "message": "Déconnexion réussie." } }
```

Unknown or wrong-tenant refresh token (`401`):

```json
{ "success": false, "message": "Jeton de rafraîchissement invalide." }
```

### Current user

```http
GET /api/v1/identity/users/me
Authorization: Bearer <access token from login>
X-Tenant-Id: dev-tenant
```

Success (`200`):

```json
{
  "success": true,
  "data": {
    "id": "7fb68d4c-4628-5499-abcc-c4f8ede624ac",
    "tenantId": "7692ee43-5f8c-5c85-be19-ec949010324e",
    "email": "dev@aetherit.tn",
    "phoneNumber": null,
    "isActive": true,
    "twoFactorEnabled": false,
    "workerTypeId": "5a011cda-9d62-58cf-a15f-9916ead63f83",
    "workerType": {
      "id": "5a011cda-9d62-58cf-a15f-9916ead63f83",
      "code": "ADMINISTRATOR",
      "label": "Administrator",
      "description": "Administration back-office",
      "isActive": true
    },
    "partyId": null,
    "party": null,
    "createdAt": "2025-01-15T09:00:00.000Z",
    "updatedAt": "2025-01-15T09:00:00.000Z"
  }
}
```

Missing token (`401`):

```json
{ "success": false, "message": "Authentification requise." }
```

Invalid/expired token or tenant mismatch (`401`):

```json
{ "success": false, "message": "Jeton d'accès invalide ou expiré." }
```

Backend-compatible `401` responses include the `WWW-Authenticate: Bearer` response header.

Unknown tenant (`400`):

```json
{ "success": false, "message": "Tenant inconnu." }
```

## Temporary limitations

- Session tokens are random opaque strings held in process memory, not JWTs; restarting the mock invalidates all sessions.
- The mock accepts any format-valid password for a user whose fixture hash is `MOCK_ONLY_NO_AUTH_PASSWORD_HASH`; this is not production authentication.
- Rate limiting, role/permission checks, persistent refresh-token storage, full backend validation details, and database writes are not implemented.
- The mock does not implement the admin dashboard's user-list or service-tree endpoints, so those dashboard summaries require the real backend.
- `db.json` is read-only at runtime. The mock is for local UI integration only and must not be deployed or treated as an authentication/security boundary.
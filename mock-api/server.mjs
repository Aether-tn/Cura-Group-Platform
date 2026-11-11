import { createServer } from 'node:http';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = '0.0.0.0';
const PORT = 3000;
const API_PREFIX = '/api/v1';
const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000;
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_BODY_BYTES = 1024 * 1024;
const directory = dirname(fileURLToPath(import.meta.url));
const database = JSON.parse(await readFile(join(directory, '..', 'db.json'), 'utf8'));

if (
  !Array.isArray(database.tenants) ||
  !Array.isArray(database.users) ||
  !Array.isArray(database.workerTypes)
) {
  throw new Error('Root db.json must contain tenants, users, and workerTypes arrays.');
}

const accessTokens = new Map();
const refreshTokens = new Map();

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function send(response, status, body, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
  response.end(JSON.stringify(body));
}

function fail(response, status, message) {
  send(
    response,
    status,
    { success: false, message },
    status === 401 ? { 'WWW-Authenticate': 'Bearer' } : {}
  );
}

async function readJsonBody(request) {
  const chunks = [];
  let bytes = 0;

  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > MAX_BODY_BYTES) {
      throw new ApiError(413, 'La requête est trop volumineuse.');
    }
    chunks.push(chunk);
  }

  if (bytes === 0) return {};

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ApiError(400, 'Le corps de la requête doit être un JSON valide.');
  }
}

function resolveTenant(request) {
  const tenantHeader = request.headers['x-tenant-id'] ?? 'dev-tenant';
  const tenantIdentifier = String(tenantHeader).trim().toLowerCase();
  const tenant = database.tenants.find(
    (candidate) =>
      candidate.code.toLowerCase() === tenantIdentifier ||
      candidate.id.toLowerCase() === tenantIdentifier
  );

  if (!tenant) throw new ApiError(400, 'Tenant inconnu.');
  if (tenant.status !== 'ACTIVE') {
    throw new ApiError(403, "Ce tenant n'est pas actif.");
  }
  if (tenant.code.toLowerCase() === 'system') {
    throw new ApiError(403, 'Le tenant système ne peut pas être utilisé comme contexte de requête.');
  }

  return tenant;
}

function requireObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Le corps de la requête doit être un objet JSON.');
  }
  return body;
}

function requireOnlyKeys(body, expectedKeys) {
  const extras = Object.keys(body).filter((key) => !expectedKeys.includes(key));
  if (extras.length > 0) {
    throw new ApiError(400, `Champ(s) non autorisé(s) : ${extras.join(', ')}.`);
  }
}

function validateLogin(body) {
  requireObject(body);
  requireOnlyKeys(body, ['email', 'password']);

  if (typeof body.email !== 'string' || body.email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    throw new ApiError(400, 'Email invalide.');
  }

  if (
    typeof body.password !== 'string' ||
    body.password.length < 8 ||
    body.password.length > 128 ||
    !/[A-Z]/.test(body.password) ||
    !/[a-z]/.test(body.password) ||
    !/[0-9]/.test(body.password) ||
    !/[^A-Za-z0-9]/.test(body.password)
  ) {
    throw new ApiError(400, 'Le mot de passe ne respecte pas les règles requises.');
  }
}

function validateRefreshBody(body) {
  requireObject(body);
  requireOnlyKeys(body, ['refreshToken']);
  if (typeof body.refreshToken !== 'string' || body.refreshToken.length === 0) {
    throw new ApiError(400, 'Le jeton de rafraîchissement est requis.');
  }
}

function matchesPassword(password, encodedHash) {
  const [algorithm, salt, hashHex] = encodedHash.split('$');
  if (algorithm !== 'scrypt' || !salt || !hashHex) {
    throw new Error('Unsupported password hash format in root db.json.');
  }

  const expected = Buffer.from(hashHex, 'hex');
  const actual = scryptSync(password, salt, expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function createTokens(user, tenant) {
  const accessToken = randomBytes(32).toString('base64url');
  const refreshToken = randomBytes(32).toString('base64url');
  const now = Date.now();

  accessTokens.set(accessToken, {
    userId: user.id,
    tenantId: tenant.id,
    expiresAt: now + ACCESS_TOKEN_TTL_MS,
  });
  refreshTokens.set(refreshToken, {
    userId: user.id,
    tenantId: tenant.id,
    expiresAt: now + REFRESH_TOKEN_TTL_MS,
    revoked: false,
  });

  return { accessToken, refreshToken, tokenType: 'Bearer', expiresIn: '15m' };
}

function getBearerToken(request) {
  const authorization = request.headers.authorization;
  const match = typeof authorization === 'string' && /^Bearer\s+(\S+)$/i.exec(authorization);
  if (!match) throw new ApiError(401, 'Authentification requise.');
  return match[1];
}

function getUserForTenant(userId, tenantId) {
  return database.users.find(
    (candidate) => candidate.id === userId && candidate.tenantId === tenantId
  );
}

async function handleRequest(request, response) {
  try {
    const url = new URL(request.url ?? '/', 'http://localhost');
    if (!url.pathname.startsWith(`${API_PREFIX}/`)) {
      throw new ApiError(404, 'Route introuvable.');
    }

    const tenant = resolveTenant(request);
    const route = url.pathname.slice(API_PREFIX.length);

    if (request.method === 'POST' && route === '/identity/auth/login') {
      const body = await readJsonBody(request);
      validateLogin(body);

      const user = database.users.find(
        (candidate) => candidate.email === body.email && candidate.tenantId === tenant.id
      );
      if (
        !user ||
        !user.isActive ||
        (user.passwordHash !== 'MOCK_ONLY_NO_AUTH_PASSWORD_HASH' &&
          !matchesPassword(body.password, user.passwordHash))
      ) {
        throw new ApiError(401, 'Identifiants invalides.');
      }

      const tokens = createTokens(user, tenant);
      send(response, 200, {
        success: true,
        data: {
          ...tokens,
          user: { id: user.id, email: user.email, tenantId: user.tenantId },
        },
      });
      return;
    }

    if (request.method === 'POST' && route === '/identity/auth/refresh') {
      const body = await readJsonBody(request);
      validateRefreshBody(body);
      const oldToken = refreshTokens.get(body.refreshToken);

      if (
        !oldToken ||
        oldToken.revoked ||
        oldToken.expiresAt <= Date.now() ||
        oldToken.tenantId !== tenant.id
      ) {
        throw new ApiError(401, 'Jeton de rafraîchissement invalide.');
      }

      const user = getUserForTenant(oldToken.userId, tenant.id);
      if (!user || !user.isActive) {
        oldToken.revoked = true;
        throw new ApiError(401, 'Ce compte utilisateur est désactivé.');
      }

      oldToken.revoked = true;
      send(response, 200, { success: true, data: createTokens(user, tenant) });
      return;
    }

    if (request.method === 'POST' && route === '/identity/auth/logout') {
      const body = await readJsonBody(request);
      validateRefreshBody(body);
      const storedToken = refreshTokens.get(body.refreshToken);

      if (!storedToken || storedToken.tenantId !== tenant.id) {
        throw new ApiError(401, 'Jeton de rafraîchissement invalide.');
      }

      storedToken.revoked = true;
      send(response, 200, {
        success: true,
        data: { message: 'Déconnexion réussie.' },
      });
      return;
    }

    if (request.method === 'GET' && route === '/identity/users/me') {
      const token = getBearerToken(request);
      const claims = accessTokens.get(token);
      if (!claims || claims.expiresAt <= Date.now() || claims.tenantId !== tenant.id) {
        throw new ApiError(401, "Jeton d'accès invalide ou expiré.");
      }

      const user = getUserForTenant(claims.userId, tenant.id);
      if (!user || !user.isActive) {
        throw new ApiError(401, "Jeton d'accès invalide ou expiré.");
      }

      const workerType = database.workerTypes.find(
        (candidate) => candidate.id === user.workerTypeId
      );
      const {
        id,
        tenantId,
        email,
        phoneNumber,
        isActive,
        twoFactorEnabled,
        workerTypeId,
        partyId,
        createdAt,
        updatedAt,
      } = user;
      send(response, 200, {
        success: true,
        data: {
          id,
          tenantId,
          email,
          phoneNumber,
          isActive,
          twoFactorEnabled,
          workerTypeId,
          workerType: workerType
            ? {
                id: workerType.id,
                code: workerType.code,
                label: workerType.label,
                description: workerType.description ?? null,
                isActive: workerType.isActive ?? true,
              }
            : null,
          partyId,
          party: null,
          createdAt,
          updatedAt,
        },
      });
      return;
    }

    throw new ApiError(404, 'Route introuvable.');
  } catch (error) {
    if (error instanceof ApiError) {
      fail(response, error.status, error.message);
      return;
    }

    console.error('Mock API request failed:', error);
    fail(response, 500, 'Internal Server Error');
  }
}

const server = createServer(handleRequest);

server.on('error', (error) => {
  console.error(`Mock API could not listen on ${HOST}:${PORT}:`, error.message);
  process.exitCode = 1;
});

server.listen(PORT, HOST, () => {
  console.log(`Temporary AGI mock API listening on all interfaces at port ${PORT}${API_PREFIX}`);
});

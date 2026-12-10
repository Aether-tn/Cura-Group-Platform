export interface AccessTokenClaims {
  workerTypeCode: string | null;
  serviceCodes: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function readAccessTokenClaims(token: string): AccessTokenClaims {
  const payload = token.split('.')[1];
  if (!payload) {
    throw new Error('Le jeton d’accès reçu est invalide.');
  }

  let decoded: unknown;
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const binary = atob(paddedBase64);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    decoded = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new Error('Le jeton d’accès reçu est invalide.');
  }

  if (!isRecord(decoded)) {
    throw new Error('Le jeton d’accès reçu est invalide.');
  }

  const workerTypeCode = decoded.workerTypeCode;
  const serviceCodes = decoded.serviceCodes;

  if (
    (workerTypeCode !== undefined && typeof workerTypeCode !== 'string') ||
    (serviceCodes !== undefined &&
      (!Array.isArray(serviceCodes) || !serviceCodes.every((code) => typeof code === 'string')))
  ) {
    throw new Error('Les informations de rôle du jeton d’accès sont invalides.');
  }

  return {
    workerTypeCode: typeof workerTypeCode === 'string' ? workerTypeCode : null,
    serviceCodes: Array.isArray(serviceCodes) ? serviceCodes : [],
  };
}

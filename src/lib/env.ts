// src/lib/env.ts
// Validated access to Vite env vars.
//
// SECURITY: any variable prefixed with VITE_ is inlined into the
// client bundle at build time. Never put secrets here — see
// docs/CONFIG.md.
import { z } from 'zod';

const envSchema = z.object({
  // Empty string means "use the default relative path" (dev, goes
  // through the Vite proxy). A full URL is used in production.
  VITE_API_URL: z
    .string()
    .optional()
    .transform((v) => {
      const trimmed = v?.trim() ?? '';
      return trimmed === '' ? '/api/v1' : trimmed;
    })
    .refine((v) => v.startsWith('/') || /^https?:\/\//.test(v), {
      message:
        'VITE_API_URL must be empty, a relative path (/...), or an http(s) URL',
    }),

  VITE_APP_NAME: z.string().min(1).default('AGI'),
  VITE_APP_VERSION: z.string().min(1).default('0.0.0'),

  // Must match DEFAULT_TENANT_ID in the backend's .env.
  VITE_DEFAULT_TENANT_ID: z.string().min(1).default('dev-tenant'),
});

/**
 * Parse a Vite env object against the schema.
 * Exported for tests — the app consumes the resolved `env` below.
 */
export function parseEnv(raw: Record<string, string | undefined>) {
  return envSchema.safeParse(raw);
}

const parsed = parseEnv({
  VITE_API_URL: import.meta.env.VITE_API_URL,
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
  VITE_APP_VERSION: import.meta.env.VITE_APP_VERSION,
  VITE_DEFAULT_TENANT_ID: import.meta.env.VITE_DEFAULT_TENANT_ID,
});

if (!parsed.success) {
  console.error('❌ Invalid Vite environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`   • ${issue.path.join('.')}: ${issue.message}`);
  }
  // In dev, Vite shows this in the browser overlay. In prod, `vite build`
  // fails before deploy.
  throw new Error('Invalid Vite environment configuration');
}

export const env = {
  API_URL: parsed.data.VITE_API_URL,
  APP_NAME: parsed.data.VITE_APP_NAME,
  APP_VERSION: parsed.data.VITE_APP_VERSION,
  DEFAULT_TENANT_ID: parsed.data.VITE_DEFAULT_TENANT_ID,
  IS_DEV: import.meta.env.DEV,
  IS_PROD: import.meta.env.PROD,
  MODE: import.meta.env.MODE,
} as const;

export type Env = typeof env;
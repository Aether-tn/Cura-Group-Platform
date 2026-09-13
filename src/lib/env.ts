// Typed access to Vite env vars. Never read import.meta.env directly elsewhere.
export const env = {
  API_URL: import.meta.env.VITE_API_URL ?? '/api/v1',
  APP_NAME: import.meta.env.VITE_APP_NAME ?? 'AGI',
  APP_VERSION: import.meta.env.VITE_APP_VERSION ?? '0.0.0',
  DEFAULT_TENANT_ID: import.meta.env.VITE_DEFAULT_TENANT_ID ?? 'test-tenant',
  IS_DEV: import.meta.env.DEV,
  IS_PROD: import.meta.env.PROD,
} as const;
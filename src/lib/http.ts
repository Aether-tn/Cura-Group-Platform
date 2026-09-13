// src/lib/http.ts
// Single axios instance used by every API module.
// Does NOT import the auth store — that would create a cycle
// (store -> api -> http -> store). Instead, main.tsx registers
// a getter at boot via setAuthGetter().
import axios, { type AxiosRequestConfig } from 'axios';
import { env } from './env';

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface AuthSnapshot {
  token: string | null;
  tenantId: string | null;
}

type AuthGetter = () => AuthSnapshot;

let getAuth: AuthGetter = () => ({ token: null, tenantId: null });

/** Called once from main.tsx before rendering the app. */
export function setAuthGetter(fn: AuthGetter): void {
  getAuth = fn;
}

/** Called by the store's logout action — kept here to avoid reverse imports. */
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(fn: () => void): void {
  onUnauthorized = fn;
}

const axiosInstance = axios.create({
  baseURL: env.API_URL,
  headers: { 'Content-Type': 'application/json' },
});

axiosInstance.interceptors.request.use((config) => {
  const { token, tenantId } = getAuth();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const effectiveTenant = tenantId ?? env.DEFAULT_TENANT_ID;
  if (effectiveTenant) {
    config.headers['X-Tenant-Id'] = effectiveTenant;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response.data?.data,
  (error) => {
    const status: number = error.response?.status ?? 0;
    if (status === 401) {
      onUnauthorized?.();
    }
    const body = error.response?.data?.error;
    return Promise.reject(
      new ApiError(
        body?.code ?? 'UNKNOWN_ERROR',
        body?.message ?? 'Une erreur est survenue',
        status,
        body?.details,
      ),
    );
  },
);

/**
 * Typed wrapper. The response interceptor already unwraps the
 * `{ success, data }` envelope, so `get<T>()` resolves to `T` directly.
 */
export const api = {
  get: <T>(url: string, config?: AxiosRequestConfig) =>
    axiosInstance.get<unknown, T>(url, config),
  post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    axiosInstance.post<unknown, T>(url, data, config),
  patch: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    axiosInstance.patch<unknown, T>(url, data, config),
  put: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    axiosInstance.put<unknown, T>(url, data, config),
  delete: <T>(url: string, config?: AxiosRequestConfig) =>
    axiosInstance.delete<unknown, T>(url, config),
};

/** Raw instance — for the rare case where the envelope must be accessed. */
export { axiosInstance };
// src/lib/http.ts
// Single axios instance used by every API module.
// Does NOT import the auth store — that would create a cycle
// (store -> api -> http -> store). Instead, main.tsx registers
// a getter at boot via setAuthGetter().
import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import type { ApiSuccessEnvelope } from '@/types/api';
import { env } from './env';

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface AuthSnapshot {
  token: string | null;
  tenantCode: string | null;
}

export interface ApiRequestConfig extends AxiosRequestConfig {
  skipAuthRefresh?: boolean;
  preserveEnvelope?: boolean;
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _authRetry?: boolean;
  skipAuthRefresh?: boolean;
  preserveEnvelope?: boolean;
}

type AuthGetter = () => AuthSnapshot;

let getAuth: AuthGetter = () => ({ token: null, tenantCode: null });
let recoverSession: (() => Promise<string | null>) | null = null;
let refreshInFlight: Promise<string | null> | null = null;

/** Called once from main.tsx before rendering the app. */
export function setAuthGetter(fn: AuthGetter): void {
  getAuth = fn;
}

/** Called by the auth store without introducing an http/store import cycle. */
export function setSessionRecoveryHandler(fn: (() => Promise<string | null>) | null): void {
  recoverSession = fn;
}

/** Called by the store's logout action — kept here to avoid reverse imports. */
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(fn: () => void): void {
  onUnauthorized = fn;
}

const axiosInstance = axios.create({
  baseURL: env.API_URL,
  timeout: 15_000,
  withCredentials: false,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

function isTrustedApiUrl(url: string | undefined): boolean {
  if (!url) return false;

  const origin = globalThis.location?.origin ?? 'http://localhost';
  const apiRoot = new URL(env.API_URL, origin);
  const apiPath = apiRoot.pathname.endsWith('/') ? apiRoot.pathname : `${apiRoot.pathname}/`;
  const isAbsoluteUrl = /^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(url) || /^[a-z][a-z\d+.-]*:/i.test(url);
  const requestUrl = new URL(
    isAbsoluteUrl ? url : url.replace(/^\/+/, ''),
    `${apiRoot.origin}${apiPath}`
  );

  return (
    requestUrl.origin === apiRoot.origin &&
    (requestUrl.pathname === apiRoot.pathname || requestUrl.pathname.startsWith(apiPath))
  );
}

function isAuthExchange(url: string): boolean {
  return /\/identity\/auth\/(?:login|refresh|logout)(?:[/?#]|$)/i.test(url);
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  const responseError = axios.isAxiosError(error) ? error : null;
  const status = responseError?.response?.status ?? 0;
  const responseBody = responseError?.response?.data;
  const body = responseBody?.error;

  return new ApiError(
    body?.code ?? 'UNKNOWN_ERROR',
    body?.message ?? responseBody?.message ?? responseError?.message ?? 'Une erreur est survenue',
    status,
    body?.details
  );
}

axiosInstance.interceptors.request.use((config) => {
  if (!isTrustedApiUrl(config.url)) {
    throw new ApiError('UNTRUSTED_API_URL', 'Requête API refusée', 0);
  }

  const { token, tenantCode } = getAuth();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  } else {
    config.headers.delete('Authorization');
  }

  const effectiveTenant = tenantCode ?? (env.IS_DEV ? env.DEFAULT_TENANT_ID : null);
  if (effectiveTenant) {
    config.headers.set('X-Tenant-Id', effectiveTenant);
  } else {
    config.headers.delete('X-Tenant-Id');
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => {
    const config = response.config as RetryableRequestConfig;
    return config.preserveEnvelope ? response.data : (response.data?.data ?? response.data);
  },
  async (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const config = error.config as RetryableRequestConfig | undefined;
      const requestUrl = config?.url ?? '';

      if (!isAuthExchange(requestUrl)) {
        if (config && !config._authRetry && !config.skipAuthRefresh && recoverSession) {
          config._authRetry = true;

          try {
            const currentToken = getAuth().token;
            const requestToken = config.headers.get('Authorization');
            let refreshedToken =
              currentToken && requestToken !== `Bearer ${currentToken}` ? currentToken : null;

            if (!refreshedToken) {
              if (!refreshInFlight) {
                refreshInFlight = recoverSession().finally(() => {
                  refreshInFlight = null;
                });
              }

              refreshedToken = await refreshInFlight;
            }

            if (refreshedToken) {
              config.headers.set('Authorization', `Bearer ${refreshedToken}`);
              return await axiosInstance.request(config);
            }
          } catch (refreshError) {
            onUnauthorized?.();
            return Promise.reject(toApiError(refreshError));
          }
        }

        onUnauthorized?.();
      }
    }

    return Promise.reject(toApiError(error));
  }
);

/**
 * Typed wrapper. The response interceptor already unwraps the
 * `{ success, data }` envelope, so `get<T>()` resolves to `T` directly.
 */
export const api = {
  get: <T>(url: string, config?: ApiRequestConfig) => axiosInstance.get<unknown, T>(url, config),
  getWithMeta: <T>(url: string, config?: ApiRequestConfig) => {
    const requestConfig: ApiRequestConfig = {
      ...config,
      preserveEnvelope: true,
    };
    return axiosInstance.get<unknown, ApiSuccessEnvelope<T>>(url, requestConfig);
  },
  post: <T>(url: string, data?: unknown, config?: ApiRequestConfig) =>
    axiosInstance.post<unknown, T>(url, data, config),
  patch: <T>(url: string, data?: unknown, config?: ApiRequestConfig) =>
    axiosInstance.patch<unknown, T>(url, data, config),
  put: <T>(url: string, data?: unknown, config?: ApiRequestConfig) =>
    axiosInstance.put<unknown, T>(url, data, config),
  delete: <T>(url: string, config?: ApiRequestConfig) =>
    axiosInstance.delete<unknown, T>(url, config),
};

/** Raw instance — for the rare case where the envelope must be accessed. */
export { axiosInstance };

import axios, { type AxiosAdapter, type AxiosResponse } from 'axios';
import { afterEach, describe, expect, it } from 'vitest';
import { authApi } from '@/services/auth.api';
import { serviceCatalogApi } from '@/services/serviceCatalog.api';
import { usersApi } from '@/services/users.api';
import { api, ApiError, axiosInstance, setAuthGetter, setSessionRecoveryHandler } from '@/lib/http';

describe('auth API transport', () => {
  const originalAdapter = axiosInstance.defaults.adapter;

  afterEach(() => {
    axiosInstance.defaults.adapter = originalAdapter;
    setAuthGetter(() => ({ token: null, tenantCode: null }));
    setSessionRecoveryHandler(null);
  });

  it('sends the tenant code in the request header, not the strict login body', async () => {
    let requestUrl = '';
    let tenantHeader = '';
    let requestBody: unknown;

    const adapter: AxiosAdapter = async (config) => {
      requestUrl = config.url ?? '';
      tenantHeader = String(config.headers.get('X-Tenant-Id') ?? '');
      requestBody = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;

      const response: AxiosResponse = {
        data: {
          success: true,
          data: {
            accessToken: 'access-token',
            refreshToken: 'refresh-token',
            tokenType: 'Bearer',
            expiresIn: '15m',
            user: {
              id: 'user-id',
              email: 'staff@cura.example',
              tenantId: 'tenant-uuid',
            },
          },
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };

      return response;
    };

    axiosInstance.defaults.adapter = adapter;
    setAuthGetter(() => ({ token: null, tenantCode: 'cura-west' }));

    await authApi.login({ email: 'staff@cura.example', password: 'StrongPass1!' });

    expect(requestUrl).toBe('/identity/auth/login');
    expect(tenantHeader).toBe('cura-west');
    expect(requestBody).toEqual({
      email: 'staff@cura.example',
      password: 'StrongPass1!',
    });
  });

  it('uses the backend auth error message from the success-envelope format', async () => {
    const adapter: AxiosAdapter = async (config) => {
      const response: AxiosResponse = {
        data: { success: false, message: 'Identifiants invalides.' },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config,
      };

      throw new axios.AxiosError(
        'Request failed with status code 401',
        axios.AxiosError.ERR_BAD_REQUEST,
        config,
        undefined,
        response
      );
    };

    axiosInstance.defaults.adapter = adapter;
    setAuthGetter(() => ({ token: null, tenantCode: 'dev-tenant' }));

    await expect(
      authApi.login({ email: 'dev@aetherit.tn', password: 'wrong-password' })
    ).rejects.toMatchObject({
      message: 'Identifiants invalides.',
      status: 401,
    });
  });

  it('posts the refresh token to the logout endpoint and unwraps its success envelope', async () => {
    let requestUrl = '';
    let requestBody: unknown;
    let tenantHeader = '';
    let authorizationHeader = '';

    const adapter: AxiosAdapter = async (config) => {
      requestUrl = config.url ?? '';
      requestBody = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
      tenantHeader = String(config.headers.get('X-Tenant-Id') ?? '');
      authorizationHeader = String(config.headers.get('Authorization') ?? '');

      return {
        data: {
          success: true,
          data: { message: 'Déconnexion réussie.' },
          meta: { message: 'string' },
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    axiosInstance.defaults.adapter = adapter;
    setAuthGetter(() => ({ token: null, tenantCode: 'dev-tenant' }));

    await expect(authApi.logout('refresh-token')).resolves.toEqual({
      message: 'Déconnexion réussie.',
    });
    expect(requestUrl).toBe('/identity/auth/logout');
    expect(requestBody).toEqual({ refreshToken: 'refresh-token' });
    expect(tenantHeader).toBe('dev-tenant');
    expect(authorizationHeader).toBe('');
  });

  it('keeps pagination metadata for the admin user summary request', async () => {
    let requestUrl = '';
    let requestParams: unknown;

    const adapter: AxiosAdapter = async (config) => {
      requestUrl = config.url ?? '';
      requestParams = config.params;

      return {
        data: {
          success: true,
          data: [],
          meta: { pagination: { page: 1, limit: 5, total: 12, totalPages: 3 } },
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    axiosInstance.defaults.adapter = adapter;
    setAuthGetter(() => ({ token: 'access-token', tenantCode: 'dev-tenant' }));

    const response = await usersApi.listRecent();

    expect(requestUrl).toBe('/identity/users');
    expect(requestParams).toEqual({ page: 1, limit: 5, sort: 'createdAt:desc' });
    expect(response.meta?.pagination?.total).toBe(12);
  });

  it('loads the service hierarchy from the single tree endpoint', async () => {
    let requestUrl = '';

    const adapter: AxiosAdapter = async (config) => {
      requestUrl = config.url ?? '';
      return {
        data: { success: true, data: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    axiosInstance.defaults.adapter = adapter;
    setAuthGetter(() => ({ token: 'access-token', tenantCode: 'dev-tenant' }));

    await expect(serviceCatalogApi.getTree()).resolves.toEqual([]);
    expect(requestUrl).toBe('/service-catalog/services/tree');
  });

  it('refreshes a rejected bearer token once and retries the protected request', async () => {
    let token = 'expired-token';
    let attempts = 0;
    const requestTokens: string[] = [];

    const adapter: AxiosAdapter = async (config) => {
      attempts += 1;
      requestTokens.push(String(config.headers.get('Authorization') ?? ''));

      if (attempts === 1) {
        const response: AxiosResponse = {
          data: { error: { code: 'UNAUTHORIZED', message: 'Expired' } },
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config,
        };
        throw new axios.AxiosError(
          'Unauthorized',
          axios.AxiosError.ERR_BAD_REQUEST,
          config,
          undefined,
          response
        );
      }

      return {
        data: { success: true, data: { id: 'property-1' } },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    axiosInstance.defaults.adapter = adapter;
    setAuthGetter(() => ({ token, tenantCode: 'cura-west' }));
    setSessionRecoveryHandler(async () => {
      token = 'fresh-token';
      return token;
    });

    await expect(api.get<{ id: string }>('/properties')).resolves.toEqual({
      id: 'property-1',
    });
    expect(attempts).toBe(2);
    expect(requestTokens).toEqual(['Bearer expired-token', 'Bearer fresh-token']);
  });

  it('shares one refresh across concurrent unauthorized requests', async () => {
    let token = 'expired-token';
    let refreshCalls = 0;
    const attempts = new Map<string, number>();

    const adapter: AxiosAdapter = async (config) => {
      const path = config.url ?? '';
      const attempt = (attempts.get(path) ?? 0) + 1;
      attempts.set(path, attempt);

      if (attempt === 1) {
        const response: AxiosResponse = {
          data: { error: { code: 'UNAUTHORIZED', message: 'Expired' } },
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config,
        };
        throw new axios.AxiosError(
          'Unauthorized',
          axios.AxiosError.ERR_BAD_REQUEST,
          config,
          undefined,
          response
        );
      }

      return {
        data: { success: true, data: { path } },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    axiosInstance.defaults.adapter = adapter;
    setAuthGetter(() => ({ token, tenantCode: 'cura-west' }));
    setSessionRecoveryHandler(async () => {
      refreshCalls += 1;
      await new Promise((resolve) => setTimeout(resolve, 5));
      token = 'fresh-token';
      return token;
    });

    await expect(Promise.all([api.get('/properties'), api.get('/parties')])).resolves.toEqual([
      { path: '/properties' },
      { path: '/parties' },
    ]);
    expect(refreshCalls).toBe(1);
    expect(attempts).toEqual(
      new Map([
        ['/properties', 2],
        ['/parties', 2],
      ])
    );
  });

  it('blocks API requests outside the configured API origin and path', async () => {
    let requestCount = 0;
    const adapter: AxiosAdapter = async (config) => {
      requestCount += 1;
      return {
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    axiosInstance.defaults.adapter = adapter;
    setAuthGetter(() => ({ token: 'private-token', tenantCode: 'cura-west' }));

    for (const url of [
      'https://untrusted.example/collect',
      '//untrusted.example/collect',
      `${globalThis.location.origin}/admin`,
    ]) {
      const error = await api.get(url).then(
        () => null,
        (requestError: unknown) => requestError
      );

      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({ code: 'UNTRUSTED_API_URL', status: 0 });
    }

    expect(requestCount).toBe(0);
  });
});

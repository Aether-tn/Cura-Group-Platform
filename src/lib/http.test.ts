import axios, { type AxiosAdapter, type AxiosResponse } from 'axios';
import { afterEach, describe, expect, it } from 'vitest';
import { authApi } from '@/api/auth.api';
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

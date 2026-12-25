import { beforeEach, describe, expect, it, vi } from 'vitest';

const { loginMock, getMeMock, logoutMock } = vi.hoisted(() => ({
  loginMock: vi.fn(),
  getMeMock: vi.fn(),
  logoutMock: vi.fn(),
}));

vi.mock('@/services/auth.api', () => ({
  authApi: {
    login: loginMock,
    getMe: getMeMock,
    logout: logoutMock,
    refreshToken: vi.fn(),
  },
}));

import { useAuthStore } from './store';
import type { AuthResponse, User } from '@/types/auth';

describe('authStore login', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    loginMock.mockReset();
    getMeMock.mockReset();
    logoutMock.mockReset();
    useAuthStore.setState({
      user: null,
      token: null,
      refreshToken: null,
      workerTypeCode: null,
      serviceCodes: [],
      tenantId: null,
      tenantCode: null,
      isLoading: false,
      isAuthenticated: false,
      rememberMe: true,
    });
  });

  it('does not set the route-level loading state while the login request is pending', async () => {
    const tokenPayload = btoa(
      JSON.stringify({
        workerTypeCode: 'MAINTENANCE_STAFF',
        serviceCodes: ['GARDEN'],
      })
    )
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    let resolveLogin!: (response: AuthResponse) => void;
    loginMock.mockReturnValue(
      new Promise<AuthResponse>((resolve) => {
        resolveLogin = resolve;
      })
    );
    const user: User = {
      id: 'user-id',
      tenantId: 'tenant-id',
      email: 'user@example.com',
      isActive: true,
      twoFactorEnabled: false,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    getMeMock.mockResolvedValue(user);

    const loginPromise = useAuthStore
      .getState()
      .login({ email: user.email, password: 'password' }, 'tenant-code');

    expect(useAuthStore.getState().isLoading).toBe(false);

    resolveLogin({
      accessToken: `header.${tokenPayload}.signature`,
      refreshToken: 'refresh-token',
      tokenType: 'Bearer',
      expiresIn: '1h',
      user: { id: user.id, email: user.email, tenantId: user.tenantId },
    });
    await loginPromise;

    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().isLoading).toBe(false);
    expect(useAuthStore.getState().workerTypeCode).toBe('MAINTENANCE_STAFF');
    expect(useAuthStore.getState().serviceCodes).toEqual(['GARDEN']);
  });

  it('keeps the session in memory when browser storage cannot persist it', async () => {
    const tokenPayload = btoa(
      JSON.stringify({
        workerTypeCode: 'GARDEN_WORKER',
        serviceCodes: ['GARDEN'],
      })
    )
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    const user: User = {
      id: 'user-id',
      tenantId: 'tenant-id',
      email: 'jardinier@example.com',
      isActive: true,
      twoFactorEnabled: false,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    loginMock.mockResolvedValue({
      accessToken: `header.${tokenPayload}.signature`,
      refreshToken: 'refresh-token',
      tokenType: 'Bearer',
      expiresIn: '15m',
      user: { id: user.id, email: user.email, tenantId: user.tenantId },
    });
    getMeMock.mockResolvedValue(user);
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError');
    });

    await useAuthStore.getState().login({ email: user.email, password: 'password' }, 'tenant-code');

    try {
      await useAuthStore.getState().login({ email: user.email, password: 'password' }, 'tenant-code');

      expect(useAuthStore.getState().isAuthenticated).toBe(true);
      expect(useAuthStore.getState().token).toContain(tokenPayload);
    } finally {
      setItem.mockRestore();
    }
  });

  it('revokes the refresh token and clears local auth state even if the API rejects logout', async () => {
    logoutMock.mockRejectedValue(new Error('Refresh token invalide.'));
    useAuthStore.setState({
      user: {
        id: 'user-id',
        tenantId: 'tenant-id',
        email: 'user@example.com',
        isActive: true,
        twoFactorEnabled: false,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      token: 'access-token',
      refreshToken: 'refresh-token',
      tenantId: 'tenant-id',
      tenantCode: 'tenant-code',
      isLoading: false,
      isAuthenticated: true,
      rememberMe: true,
    });

    await expect(useAuthStore.getState().logout()).rejects.toThrow('Refresh token invalide.');

    expect(logoutMock).toHaveBeenCalledWith('refresh-token');
    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      tenantCode: 'tenant-code',
    });
  });
});

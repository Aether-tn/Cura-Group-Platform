import { beforeEach, describe, expect, it, vi } from 'vitest';

const { loginMock, getMeMock } = vi.hoisted(() => ({
  loginMock: vi.fn(),
  getMeMock: vi.fn(),
}));

vi.mock('@/api/auth.api', () => ({
  authApi: {
    login: loginMock,
    getMe: getMeMock,
    logout: vi.fn(),
    refreshToken: vi.fn(),
  },
}));

import { useAuthStore } from './authStore';
import type { AuthResponse, User } from '@/types/auth';

describe('authStore login', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    loginMock.mockReset();
    getMeMock.mockReset();
    useAuthStore.setState({
      user: null,
      token: null,
      refreshToken: null,
      tenantId: null,
      tenantCode: null,
      isLoading: false,
      isAuthenticated: false,
      rememberMe: true,
    });
  });

  it('does not set the route-level loading state while the login request is pending', async () => {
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
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      tokenType: 'Bearer',
      expiresIn: '1h',
      user: { id: user.id, email: user.email, tenantId: user.tenantId },
    });
    await loginPromise;

    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().isLoading).toBe(false);
  });
});

import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { authApi } from '@/services/auth.api';
import { setUnauthorizedHandler } from '@/lib/http';
import { queryClient } from '@/lib/queryClient';
import type { AuthResponse, LoginCredentials, User } from '@/types/auth';
import { readAccessTokenClaims } from '@/utils/accessToken';

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  workerTypeCode: string | null;
  serviceCodes: string[];
  tenantId: string | null;
  tenantCode: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  rememberMe: boolean;

  login: (credentials: LoginCredentials, tenantCode: string, rememberMe?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  refreshSession: () => Promise<string | null>;
}

const emptySession = {
  user: null,
  token: null,
  refreshToken: null,
  workerTypeCode: null,
  serviceCodes: [],
  tenantId: null,
  tenantCode: null,
  isAuthenticated: false,
  isLoading: false,
  rememberMe: true,
} satisfies Pick<
  AuthState,
  | 'user'
  | 'token'
  | 'refreshToken'
  | 'workerTypeCode'
  | 'serviceCodes'
  | 'tenantId'
  | 'tenantCode'
  | 'isAuthenticated'
  | 'isLoading'
  | 'rememberMe'
>;

const authStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name) ?? sessionStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      const storedState = JSON.parse(value) as { state?: { rememberMe?: boolean } };
      const storage = storedState.state?.rememberMe === false ? sessionStorage : localStorage;
      const otherStorage = storage === localStorage ? sessionStorage : localStorage;
      storage.setItem(name, value);
      otherStorage.removeItem(name);
    } catch {
      // Keep the in-memory session when the browser cannot persist it.
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
      sessionStorage.removeItem(name);
    } catch {
      // Ignore storage cleanup failures during sign-out.
    }
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      ...emptySession,
      isLoading: true,

      login: async (credentials, tenantCode, rememberMe = true) => {
        const normalizedTenantCode = tenantCode.trim();
        queryClient.clear();
        set({
          ...emptySession,
          tenantCode: normalizedTenantCode,
          rememberMe,
        });

        try {
          const response: AuthResponse = await authApi.login(credentials);
          const claims = readAccessTokenClaims(response.accessToken);
          set({
            token: response.accessToken,
            refreshToken: response.refreshToken,
            workerTypeCode: claims.workerTypeCode,
            serviceCodes: claims.serviceCodes,
            tenantId: response.user.tenantId,
          });

          const user = await authApi.getMe();
          set({
            user,
            tenantId: user.tenantId,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ ...emptySession, tenantCode: normalizedTenantCode });
          throw error;
        }
      },

      logout: async () => {
        const { refreshToken, tenantCode } = get();
        set({ ...emptySession, tenantCode });
        queryClient.clear();

        try {
          if (refreshToken) {
            await authApi.logout(refreshToken);
          }
        } finally {
          set({ ...emptySession, tenantCode });
        }
      },

      checkAuth: async () => {
        const { token, refreshToken, tenantCode } = get();

        if (!tenantCode) {
          set(emptySession);
          queryClient.clear();
          return;
        }

        set({ isLoading: true });
        if (token) {
          try {
            const claims = readAccessTokenClaims(token);
            const user = await authApi.getMe();
            set({
              user,
              workerTypeCode: claims.workerTypeCode,
              serviceCodes: claims.serviceCodes,
              tenantId: user.tenantId,
              isAuthenticated: true,
              isLoading: false,
            });
          } catch {
            if (refreshToken) {
              await get().refreshSession();
            } else {
              set(emptySession);
            }
          }
        } else if (refreshToken) {
          await get().refreshSession();
        } else {
          set(emptySession);
        }
      },

      refreshSession: async () => {
        const { refreshToken, tenantCode } = get();
        if (!refreshToken || !tenantCode) {
          set(emptySession);
          queryClient.clear();
          return null;
        }

        set({ isLoading: true });
        try {
          const tokens = await authApi.refreshToken(refreshToken);
          const claims = readAccessTokenClaims(tokens.accessToken);
          set({
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            workerTypeCode: claims.workerTypeCode,
            serviceCodes: claims.serviceCodes,
          });

          const user = await authApi.getMe({ skipAuthRefresh: true });
          set({
            user,
            tenantId: user.tenantId,
            isAuthenticated: true,
            isLoading: false,
          });
          return tokens.accessToken;
        } catch {
          set(emptySession);
          queryClient.clear();
          return null;
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => authStorage),
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        workerTypeCode: state.workerTypeCode,
        serviceCodes: state.serviceCodes,
        user: state.user,
        tenantId: state.tenantId,
        tenantCode: state.tenantCode,
        rememberMe: state.rememberMe,
      }),
    }
  )
);

setUnauthorizedHandler(() => {
  void useAuthStore
    .getState()
    .logout()
    .catch((error: unknown) => {
      console.error('Unable to revoke the session during sign-out.', error);
    });
});

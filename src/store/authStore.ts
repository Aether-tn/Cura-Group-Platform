import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { authApi } from '@/api/auth.api';
import { setUnauthorizedHandler } from '@/lib/http';
import { queryClient } from '@/lib/queryClient';
import type { AuthResponse, LoginCredentials, User } from '@/types/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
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
  | 'tenantId'
  | 'tenantCode'
  | 'isAuthenticated'
  | 'isLoading'
  | 'rememberMe'
>;

const authStorage: StateStorage = {
  getItem: (name) => localStorage.getItem(name) ?? sessionStorage.getItem(name),
  setItem: (name, value) => {
    const storedState = JSON.parse(value) as { state?: { rememberMe?: boolean } };
    const storage = storedState.state?.rememberMe === false ? sessionStorage : localStorage;
    const otherStorage = storage === localStorage ? sessionStorage : localStorage;
    storage.setItem(name, value);
    otherStorage.removeItem(name);
  },
  removeItem: (name) => {
    localStorage.removeItem(name);
    sessionStorage.removeItem(name);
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
          isLoading: true,
          tenantCode: normalizedTenantCode,
          rememberMe,
        });

        try {
          const response: AuthResponse = await authApi.login(credentials);
          set({
            token: response.accessToken,
            refreshToken: response.refreshToken,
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
            const user = await authApi.getMe();
            set({
              user,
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
          set({
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken,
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

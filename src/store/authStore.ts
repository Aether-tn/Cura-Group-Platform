import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '@/api/auth.api';
import { setUnauthorizedHandler } from '@/lib/http';
import type { AuthResponse, LoginCredentials, RegisterData, User } from '@/types/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  tenantId: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  setAuth: (data: AuthResponse) => void;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      tenantId: null,
      isLoading: true,
      isAuthenticated: false,

      setAuth: (data) =>
        set({
          user: data.user,
          token: data.token,
          refreshToken: data.refreshToken,
          tenantId: data.user.tenantId,
          isAuthenticated: true,
          isLoading: false,
        }),

      login: async (credentials) => {
        set({ isLoading: true });
        try {
          const response = await authApi.login(credentials);
          get().setAuth(response);
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (data) => {
        set({ isLoading: true });
        try {
          const response = await authApi.register(data);
          get().setAuth(response);
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch {
          // best-effort — clear local state regardless
        }
        set({
          user: null,
          token: null,
          refreshToken: null,
          tenantId: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      checkAuth: async () => {
        const { token, refreshToken } = get();
        if (token) {
          try {
            await authApi.getMe();
            set({ isAuthenticated: true, isLoading: false });
          } catch {
            if (refreshToken) {
              await get().refreshSession();
            } else {
              set({ isAuthenticated: false, isLoading: false });
            }
          }
        } else if (refreshToken) {
          await get().refreshSession();
        } else {
          set({ isLoading: false });
        }
      },

      refreshSession: async () => {
        const { refreshToken } = get();
        if (!refreshToken) {
          set({ isAuthenticated: false, isLoading: false });
          return;
        }
        try {
          const response = await authApi.refreshToken(refreshToken);
          set({ token: response.token });
        } catch {
          set({ isAuthenticated: false, isLoading: false });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        user: state.user,
        tenantId: state.tenantId,
      }),
    },
  ),
);

// Wire the HTTP client's 401 handler to the store's logout action.
// This is done here (not in lib/http.ts) to keep the store → http
// dependency one-directional.
setUnauthorizedHandler(() => {
  void useAuthStore.getState().logout();
});
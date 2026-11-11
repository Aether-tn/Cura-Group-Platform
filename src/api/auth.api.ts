import type { AuthResponse, LoginCredentials, RefreshResponse, User } from '@/types/auth';
import { api, type ApiRequestConfig } from '@/lib/http';

export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>('/identity/auth/login', credentials),

  refreshToken: (refreshToken: string) =>
    api.post<RefreshResponse>('/identity/auth/refresh', { refreshToken }),

  logout: (refreshToken: string) =>
    api.post<{ message: string }>('/identity/auth/logout', { refreshToken }),

  getMe: (config?: ApiRequestConfig) => api.get<User>('/identity/users/me', config),
};

import type { AuthResponse, LoginCredentials, RegisterData } from '@/types/auth';
import { api } from '@/lib/http';

export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>('/auth/login', credentials),

  register: (data: RegisterData) =>
    api.post<AuthResponse>('/auth/register', data),

  refreshToken: (refreshToken: string) =>
    api.post<{ token: string }>('/auth/refresh', { refreshToken }),

  logout: () => api.post<void>('/auth/logout'),

  getMe: () => api.get<AuthResponse['user']>('/auth/me'),
};
// src/types/auth.ts
// Aligned with the backend User model (see agi-backend/prisma/schema.prisma).
// `role` was removed by AGI-8; worker classification is `workerType`.

export interface WorkerTypeSummary {
  id: string;
  code: string;
  label: string;
  description?: string | null;
  isActive: boolean;
}

export interface User {
  id: string;
  tenantId: string;
  email: string;
  phoneNumber?: string | null;
  isActive: boolean;
  twoFactorEnabled: boolean;
  workerTypeId?: string | null;
  workerType?: WorkerTypeSummary | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  phoneNumber?: string;
}

import type { User } from '@/types/auth';
import { api } from '@/lib/http';

export interface AdminRole {
  id: string;
  code: string;
  label: string;
  description?: string | null;
  isActive: boolean;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPermission {
  id: string;
  resource: string;
  action: string;
  description: string;
}

export interface UserRoleAssignment {
  id: string;
  assignedAt: string;
  role: Pick<AdminRole, 'id' | 'code' | 'label' | 'description' | 'isActive' | 'tenantId'>;
}

export interface RolePermissionAssignment {
  id: string;
  assignedAt: string;
  permission: AdminPermission;
}

export interface RoleUserAssignment {
  id: string;
  assignedAt: string;
  user: Pick<User, 'id' | 'email' | 'isActive' | 'tenantId'>;
}

export interface IdentityListParams {
  page: number;
  limit: number;
  sort?: string;
  email?: string;
  isActive?: boolean;
  code?: string;
  label?: string;
  resource?: string;
  action?: string;
}

export interface CreateAdminUserInput {
  email: string;
  password: string;
  phoneNumber?: string;
  isActive?: boolean;
}

export interface UpdateAdminUserInput {
  email?: string;
  phoneNumber?: string;
  isActive?: boolean;
  password?: string;
  currentPassword?: string;
}

export interface CreateRoleInput {
  code: string;
  label: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdateRoleInput {
  label?: string;
  description?: string;
  isActive?: boolean;
}

export interface CreatePermissionInput {
  resource: string;
  action: string;
  description: string;
}

export interface UpdatePermissionInput {
  resource?: string;
  action?: string;
  description?: string;
}

export const identityAdminApi = {
  getCurrentUser: () => api.get<User>('/identity/users/me'),
  listUsers: (params: IdentityListParams) => api.getWithMeta<User[]>('/identity/users', { params }),
  getUser: (id: string) => api.get<User>(`/identity/users/${encodeURIComponent(id)}`),
  createUser: (input: CreateAdminUserInput) => api.post<User>('/identity/users', input),
  updateUser: (id: string, input: UpdateAdminUserInput) =>
    api.patch<User>(`/identity/users/${encodeURIComponent(id)}`, input),
  deactivateUser: (id: string) => api.delete<User>(`/identity/users/${encodeURIComponent(id)}`),
  activateUser: (id: string) =>
    api.post<User>(`/identity/users/${encodeURIComponent(id)}/activate`),

  listRoles: (params: IdentityListParams) =>
    api.getWithMeta<AdminRole[]>('/identity/roles', { params }),
  getRole: (id: string) => api.get<AdminRole>(`/identity/roles/${encodeURIComponent(id)}`),
  getRoleByCode: (code: string) =>
    api.get<AdminRole>(`/identity/roles/code/${encodeURIComponent(code)}`),
  createRole: (input: CreateRoleInput) => api.post<AdminRole>('/identity/roles', input),
  updateRole: (id: string, input: UpdateRoleInput) =>
    api.patch<AdminRole>(`/identity/roles/${encodeURIComponent(id)}`, input),
  deactivateRole: (id: string) =>
    api.delete<AdminRole>(`/identity/roles/${encodeURIComponent(id)}`),
  activateRole: (id: string) =>
    api.post<AdminRole>(`/identity/roles/${encodeURIComponent(id)}/activate`),

  listPermissions: (params: IdentityListParams) =>
    api.getWithMeta<AdminPermission[]>('/identity/permissions', { params }),
  getPermission: (id: string) =>
    api.get<AdminPermission>(`/identity/permissions/${encodeURIComponent(id)}`),
  createPermission: (input: CreatePermissionInput) =>
    api.post<AdminPermission>('/identity/permissions', input),
  updatePermission: (id: string, input: UpdatePermissionInput) =>
    api.patch<AdminPermission>(`/identity/permissions/${encodeURIComponent(id)}`, input),
  deletePermission: (id: string) =>
    api.delete<null>(`/identity/permissions/${encodeURIComponent(id)}`),

  listUserRoles: (userId: string) =>
    api.get<UserRoleAssignment[]>(`/identity/users/${encodeURIComponent(userId)}/roles`),
  assignUserRole: (userId: string, roleId: string) =>
    api.post<{ id: string; userId: string; roleId: string; assignedAt: string }>(
      `/identity/users/${encodeURIComponent(userId)}/roles`,
      { roleId }
    ),
  revokeUserRole: (userId: string, roleId: string) =>
    api.delete<null>(
      `/identity/users/${encodeURIComponent(userId)}/roles/${encodeURIComponent(roleId)}`
    ),
  listRoleUsers: (roleId: string) =>
    api.get<RoleUserAssignment[]>(`/identity/roles/${encodeURIComponent(roleId)}/users`),

  listRolePermissions: (roleId: string) =>
    api.get<RolePermissionAssignment[]>(
      `/identity/roles/${encodeURIComponent(roleId)}/permissions`
    ),
  assignRolePermission: (roleId: string, permissionId: string) =>
    api.post<{ id: string; roleId: string; permissionId: string; assignedAt: string }>(
      `/identity/roles/${encodeURIComponent(roleId)}/permissions`,
      { permissionId }
    ),
  revokeRolePermission: (roleId: string, permissionId: string) =>
    api.delete<null>(
      `/identity/roles/${encodeURIComponent(roleId)}/permissions/${encodeURIComponent(permissionId)}`
    ),
  listPermissionRoles: (permissionId: string) =>
    api.get<
      Array<{
        id: string;
        assignedAt: string;
        role: Pick<AdminRole, 'id' | 'code' | 'label' | 'description' | 'isActive' | 'tenantId'>;
      }>
    >(`/identity/permissions/${encodeURIComponent(permissionId)}/roles`),
  listEffectivePermissions: (userId: string) =>
    api.get<AdminPermission[]>(`/identity/users/${encodeURIComponent(userId)}/permissions`),
};

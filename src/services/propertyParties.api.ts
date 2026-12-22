import { api } from '@/lib/http';
import type { PartyStatus, PartyType } from '@/services/parties.api';

export interface PropertyPartyPartyRef {
  id: string;
  tenantId: string;
  type: PartyType;
  displayName: string;
  email: string;
  phone: string;
  status: PartyStatus;
}

export interface PropertyPartyRole {
  id: string;
  tenantId: string;
  code: string;
  label: string;
  description?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PropertyParty {
  id: string;
  tenantId: string;
  propertyId: string;
  partyId: string;
  roleId: string;
  startDate?: string | null;
  endDate?: string | null;
  isActive: boolean;
  archivedAt: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  party: PropertyPartyPartyRef;
  role: PropertyPartyRole;
}

export interface PropertyPartyListParams {
  page: number;
  limit: number;
  sort?: string;
  propertyId?: string;
  partyId?: string;
  roleId?: string;
  isActive?: boolean;
  includeArchived?: boolean;
  search?: string;
}

export interface CreatePropertyPartyInput {
  propertyId: string;
  partyId: string;
  roleId: string;
  startDate?: string;
  endDate?: string;
  notes?: string;
}

export interface UpdatePropertyPartyInput {
  startDate?: string | null;
  endDate?: string | null;
  notes?: string | null;
  isActive?: boolean;
}

const basePath = '/property/property-parties';

export const propertyPartiesApi = {
  list: (params: PropertyPartyListParams) =>
    api.getWithMeta<PropertyParty[]>(basePath, {
      params: {
        ...params,
        ...(params.isActive !== undefined ? { isActive: String(params.isActive) } : {}),
        ...(params.includeArchived !== undefined
          ? { includeArchived: String(params.includeArchived) }
          : {}),
      },
    }),
  get: (id: string) => api.get<PropertyParty>(`${basePath}/${encodeURIComponent(id)}`),
  create: (input: CreatePropertyPartyInput) => api.post<PropertyParty>(basePath, input),
  update: (id: string, input: UpdatePropertyPartyInput) =>
    api.patch<PropertyParty>(`${basePath}/${encodeURIComponent(id)}`, input),
  archive: (id: string) => api.delete<PropertyParty>(`${basePath}/${encodeURIComponent(id)}`),
  activate: (id: string) =>
    api.post<PropertyParty>(`${basePath}/${encodeURIComponent(id)}/activate`),
};

export interface PropertyPartyRoleListParams {
  page?: number;
  limit?: number;
  sort?: string;
  code?: string;
  label?: string;
  isActive?: boolean;
}

export interface CreatePropertyPartyRoleInput {
  code: string;
  label: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdatePropertyPartyRoleInput {
  label?: string;
  description?: string;
  isActive?: boolean;
}

const rolesPath = '/property/property-party-roles';

export const propertyPartyRolesApi = {
  list: (params: PropertyPartyRoleListParams = {}) =>
    api.getWithMeta<PropertyPartyRole[]>(rolesPath, {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 100,
        sort: params.sort ?? 'code:asc',
        ...(params.code ? { code: params.code } : {}),
        ...(params.label ? { label: params.label } : {}),
        ...(params.isActive !== undefined ? { isActive: String(params.isActive) } : {}),
      },
    }),
  get: (id: string) => api.get<PropertyPartyRole>(`${rolesPath}/${encodeURIComponent(id)}`),
  getByCode: (code: string) =>
    api.get<PropertyPartyRole>(`${rolesPath}/code/${encodeURIComponent(code)}`),
  create: (input: CreatePropertyPartyRoleInput) => api.post<PropertyPartyRole>(rolesPath, input),
  update: (id: string, input: UpdatePropertyPartyRoleInput) =>
    api.patch<PropertyPartyRole>(`${rolesPath}/${encodeURIComponent(id)}`, input),
  deactivate: (id: string) => api.delete<PropertyPartyRole>(`${rolesPath}/${encodeURIComponent(id)}`),
  activate: (id: string) =>
    api.post<PropertyPartyRole>(`${rolesPath}/${encodeURIComponent(id)}/activate`),
};

import { api } from '@/lib/http';

export interface ServiceCatalogNode {
  id: string;
  tenantId: string;
  parentId: string | null;
  code: string;
  name: string;
  description: string | null;
  billingUnit: string | null;
  unitPrice: string | null;
  currency: string | null;
  taxRate: string | null;
  isActive: boolean;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  children: ServiceCatalogNode[];
}

export interface ServiceCatalogListParams {
  page?: number;
  limit?: number;
  sort?: string;
  parentId?: string;
  isActive?: boolean;
  code?: string;
  name?: string;
}

export interface CreateServiceCatalogInput {
  parentId?: string | null;
  code: string;
  name: string;
  description?: string;
  billingUnit?: string;
  unitPrice?: number;
  currency?: string;
  taxRate?: number;
  isActive?: boolean;
}

export interface UpdateServiceCatalogInput {
  parentId?: string | null;
  code?: string;
  name?: string;
  description?: string | null;
  billingUnit?: string | null;
  unitPrice?: number | null;
  currency?: string | null;
  taxRate?: number | null;
  isActive?: boolean;
}

export const serviceCatalogApi = {
  getTree: () => api.get<ServiceCatalogNode[]>('/service-catalog/services/tree'),
  list: (params: ServiceCatalogListParams = {}) =>
    api.getWithMeta<ServiceCatalogNode[]>('/service-catalog/services', { params }),
  getByCode: (code: string) =>
    api.get<ServiceCatalogNode>(`/service-catalog/services/code/${encodeURIComponent(code)}`),
  getById: (id: string) =>
    api.get<ServiceCatalogNode>(`/service-catalog/services/${encodeURIComponent(id)}`),
  create: (input: CreateServiceCatalogInput) =>
    api.post<ServiceCatalogNode>('/service-catalog/services', input),
  update: (id: string, input: UpdateServiceCatalogInput) =>
    api.patch<ServiceCatalogNode>(`/service-catalog/services/${encodeURIComponent(id)}`, input),
  archive: (id: string) => api.delete<null>(`/service-catalog/services/${encodeURIComponent(id)}`),
  deactivate: (id: string) =>
    api.post<ServiceCatalogNode>(`/service-catalog/services/${encodeURIComponent(id)}/deactivate`),
  activate: (id: string) =>
    api.post<ServiceCatalogNode>(`/service-catalog/services/${encodeURIComponent(id)}/activate`),
};

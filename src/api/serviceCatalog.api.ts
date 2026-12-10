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

export const serviceCatalogApi = {
  getTree: () => api.get<ServiceCatalogNode[]>('/service-catalog/services/tree'),
};

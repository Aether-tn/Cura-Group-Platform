import { api } from '@/lib/http';

export interface ServiceAgreement {
  id: string;
  agreementNumber: string;
  title: string;
  description: string | null;
  status: 'DRAFT' | 'ACTIVE' | 'EXPIRED' | 'TERMINATED';
  archivedAt: string | null;
}

export interface ServiceAgreementProperty {
  id: string;
  serviceAgreementId: string;
  propertyId: string;
  property: {
    id: string;
    reference: string;
    name: string;
    isActive: boolean;
    archivedAt: string | null;
  };
}

export interface ServiceAgreementService {
  id: string;
  serviceAgreementId: string;
  serviceCatalogItemId: string | null;
  serviceCode: string;
  serviceName: string;
  description: string | null;
}

export interface CreateServiceAgreementInput {
  partyId: string;
  title: string;
  description?: string;
  startDate?: string | null;
  endDate?: string | null;
  notes?: string;
}

export interface AddServiceAgreementServiceInput {
  serviceCatalogItemId: string;
  quantity: string;
  description?: string | null;
}

export const serviceAgreementsApi = {
  list: () =>
    api.getWithMeta<ServiceAgreement[]>('/commercial/agreements', {
      params: { page: 1, limit: 100, status: 'ACTIVE', sort: 'agreementNumber:asc' },
    }),
  listAll: () =>
    api.getWithMeta<ServiceAgreement[]>('/commercial/agreements', {
      params: { page: 1, limit: 100, sort: 'agreementNumber:asc' },
    }),
  create: (input: CreateServiceAgreementInput) =>
    api.post<ServiceAgreement>('/commercial/agreements', input),
  addProperty: (agreementId: string, propertyId: string) =>
    api.post<ServiceAgreementProperty>(
      `/commercial/agreements/${encodeURIComponent(agreementId)}/properties`,
      { propertyId }
    ),
  addService: (agreementId: string, input: AddServiceAgreementServiceInput) =>
    api.post<ServiceAgreementService>(
      `/commercial/agreements/${encodeURIComponent(agreementId)}/services`,
      input
    ),
  activate: (agreementId: string) =>
    api.post<ServiceAgreement>(`/commercial/agreements/${encodeURIComponent(agreementId)}/status`, {
      status: 'ACTIVE',
    }),
  listProperties: (agreementId: string) =>
    api.get<ServiceAgreementProperty[]>(
      `/commercial/agreements/${encodeURIComponent(agreementId)}/properties`
    ),
  listServices: (agreementId: string) =>
    api.get<ServiceAgreementService[]>(
      `/commercial/agreements/${encodeURIComponent(agreementId)}/services`
    ),
};

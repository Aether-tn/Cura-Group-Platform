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
  serviceCode: string;
  serviceName: string;
  description: string | null;
}

export const serviceAgreementsApi = {
  list: () =>
    api.getWithMeta<ServiceAgreement[]>('/commercial/agreements', {
      params: { page: 1, limit: 100, status: 'ACTIVE', sort: 'agreementNumber:asc' },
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

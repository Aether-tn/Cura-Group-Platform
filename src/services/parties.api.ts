import { api } from '@/lib/http';

export type PartyType = 'PERSON' | 'ORGANIZATION';
export type PartyStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
export type PartyContactChannel =
  | 'EMAIL'
  | 'PHONE'
  | 'WHATSAPP'
  | 'WEBSITE'
  | 'FACEBOOK'
  | 'INSTAGRAM'
  | 'LINKEDIN'
  | 'TWITTER'
  | 'TELEGRAM';

export interface Party {
  id: string;
  tenantId: string;
  type: PartyType;
  displayName: string;
  email: string;
  phone: string;
  status: PartyStatus;
  statusUpdatedAt: string;
  createdAt: string;
  updatedAt: string;
  firstName?: string;
  lastName?: string;
  legalName?: string;
  registrationNumber?: string;
  taxId?: string | null;
}

export interface PartyContact {
  id: string;
  tenantId: string;
  partyId: string;
  channel: PartyContactChannel;
  value: string;
  label: string | null;
  isPrimary: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PartyUser {
  id: string;
  tenantId: string;
  email: string;
  phoneNumber: string | null;
  isActive: boolean;
  twoFactorEnabled: boolean;
  workerTypeId: string | null;
  workerType: {
    id: string;
    code: string;
    label: string;
    description: string | null;
    isActive: boolean;
  } | null;
  partyId: string;
  party: {
    id: string;
    type: PartyType;
    displayName: string;
    status: PartyStatus;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreatePersonPartyInput {
  type: 'PERSON';
  displayName: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
}

export interface CreateOrganizationPartyInput {
  type: 'ORGANIZATION';
  displayName: string;
  email: string;
  phone: string;
  legalName: string;
  registrationNumber: string;
  taxId?: string;
}

export type CreatePartyInput = CreatePersonPartyInput | CreateOrganizationPartyInput;

export interface UpdatePartyInput {
  displayName?: string;
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  legalName?: string;
  registrationNumber?: string;
  taxId?: string;
}

export interface CreatePartyContactInput {
  channel: PartyContactChannel;
  value: string;
  label?: string;
  isPrimary?: boolean;
}

export interface UpdatePartyContactInput {
  value?: string;
  label?: string;
  isPrimary?: boolean;
}

export interface CreatePartyUserInput {
  email: string;
  password: string;
  phoneNumber?: string;
}

export interface PartyListParams {
  page: number;
  limit: number;
  sort?: string;
  type?: PartyType;
  status?: PartyStatus;
  email?: string;
  displayName?: string;
}

const basePath = '/parties';

export const partiesApi = {
  list: (params: PartyListParams) =>
    api.getWithMeta<Party[]>(basePath, { params }),
  get: (id: string) => api.get<Party>(`${basePath}/${encodeURIComponent(id)}`),
  create: (input: CreatePartyInput) => api.post<Party>(basePath, input),
  update: (id: string, input: UpdatePartyInput) =>
    api.patch<Party>(`${basePath}/${encodeURIComponent(id)}`, input),
  deactivate: (id: string) =>
    api.delete<Party>(`${basePath}/${encodeURIComponent(id)}`),
  archive: (id: string) =>
    api.post<Party>(`${basePath}/${encodeURIComponent(id)}/archive`),
  activate: (id: string) =>
    api.post<Party>(`${basePath}/${encodeURIComponent(id)}/activate`),
  permanentDelete: (id: string) =>
    api.post<null>(`${basePath}/${encodeURIComponent(id)}/delete`),
  listContacts: (partyId: string, includeInactive = false) =>
    api.get<PartyContact[]>(`${basePath}/${encodeURIComponent(partyId)}/contacts`, {
      params: { includeInactive },
    }),
  createContact: (partyId: string, input: CreatePartyContactInput) =>
    api.post<PartyContact>(
      `${basePath}/${encodeURIComponent(partyId)}/contacts`,
      input
    ),
  updateContact: (
    partyId: string,
    contactId: string,
    input: UpdatePartyContactInput
  ) =>
    api.patch<PartyContact>(
      `${basePath}/${encodeURIComponent(partyId)}/contacts/${encodeURIComponent(contactId)}`,
      input
    ),
  deactivateContact: (partyId: string, contactId: string) =>
    api.delete<PartyContact>(
      `${basePath}/${encodeURIComponent(partyId)}/contacts/${encodeURIComponent(contactId)}`
    ),
  activateContact: (partyId: string, contactId: string) =>
    api.post<PartyContact>(
      `${basePath}/${encodeURIComponent(partyId)}/contacts/${encodeURIComponent(contactId)}/activate`
    ),
  listUsers: (partyId: string, page = 1, limit = 100) =>
    api.getWithMeta<PartyUser[]>(`${basePath}/${encodeURIComponent(partyId)}/users`, {
      params: { page, limit, sort: 'createdAt:desc' },
    }),
  createUser: (partyId: string, input: CreatePartyUserInput) =>
    api.post<PartyUser>(`${basePath}/${encodeURIComponent(partyId)}/users`, input),
};

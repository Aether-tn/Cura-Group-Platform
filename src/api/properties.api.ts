import { api } from '@/lib/http';

export interface ActiveProperty {
  id: string;
  reference: string;
  name: string;
  address?: string | null;
  isActive: boolean;
}

export const propertiesApi = {
  listActive: () =>
    api.getWithMeta<ActiveProperty[]>('/property/properties', {
      params: { page: 1, limit: 100, isActive: true, sort: 'reference:asc' },
    }),
};

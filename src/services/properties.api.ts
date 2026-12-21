import { api } from '@/lib/http';

export interface ActiveProperty {
  id: string;
  tenantId?: string;
  reference: string;
  name: string;
  propertyTypeId?: string;
  description?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  isActive: boolean;
  archivedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PropertyType {
  id: string;
  tenantId: string;
  code: string;
  label: string;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyListParams {
  page: number;
  limit: number;
  sort?: string;
  search?: string;
  propertyTypeId?: string;
  isActive?: boolean;
  includeArchived?: boolean;
}

export interface CreatePropertyInput {
  reference: string;
  name: string;
  propertyTypeId: string;
  description?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  isActive?: boolean;
}

export interface UpdatePropertyInput {
  name?: string;
  propertyTypeId?: string;
  description?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  isActive?: boolean;
}

export interface PropertyLocation {
  id: string;
  propertyId: string;
  parentId: string | null;
  name: string;
  tenantId?: string;
  description?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  isActive: boolean;
  archivedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  resolved?: {
    address: string | null;
    latitude: number | null;
    longitude: number | null;
  };
}

export interface CreatePropertyLocationInput {
  name: string;
  parentId?: string | null;
  description?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  isActive?: boolean;
}

export interface UpdatePropertyLocationInput {
  name?: string;
  parentId?: string | null;
  description?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  isActive?: boolean;
}

export interface GeocodedProperty {
  id: string;
  latitude: number;
  longitude: number;
  geocodedAt: string;
  geocodedAddress: string;
}

export interface GeocodedLocation {
  locationId: string;
  latitude: number;
  longitude: number;
  source: 'INHERITED' | 'PROVIDER';
  persisted: false;
  resolvedAddress: string;
}

export const propertiesApi = {
  list: (params: PropertyListParams) =>
    api.getWithMeta<ActiveProperty[]>('/property/properties', {
      params: {
        ...params,
        ...(params.isActive !== undefined ? { isActive: String(params.isActive) } : {}),
        ...(params.includeArchived !== undefined
          ? { includeArchived: String(params.includeArchived) }
          : {}),
      },
    }),
  get: (id: string) =>
    api.get<ActiveProperty>(`/property/properties/${encodeURIComponent(id)}`),
  create: (input: CreatePropertyInput) =>
    api.post<ActiveProperty>('/property/properties', input),
  update: (id: string, input: UpdatePropertyInput) =>
    api.patch<ActiveProperty>(`/property/properties/${encodeURIComponent(id)}`, input),
  archive: (id: string) =>
    api.delete<ActiveProperty>(`/property/properties/${encodeURIComponent(id)}`),
  activate: (id: string) =>
    api.post<ActiveProperty>(`/property/properties/${encodeURIComponent(id)}/activate`),
  listTypes: (params: { page: number; limit: number; isActive?: boolean } = { page: 1, limit: 100 }) =>
    api.getWithMeta<PropertyType[]>('/property/property-types', {
      params: {
        ...params,
        sort: 'code:asc',
        ...(params.isActive !== undefined ? { isActive: String(params.isActive) } : {}),
      },
    }),
  listActive: () =>
    api.getWithMeta<ActiveProperty[]>('/property/properties', {
      params: { page: 1, limit: 100, isActive: true, sort: 'reference:asc' },
    }),
  listLocations: (propertyId: string) =>
    api.getWithMeta<PropertyLocation[]>(
      `/property/properties/${encodeURIComponent(propertyId)}/locations`,
      { params: { page: 1, limit: 100, isActive: true, sort: 'name:asc' } }
    ),
  listLocationsWithArchived: (propertyId: string, includeArchived = true) =>
    api.getWithMeta<PropertyLocation[]>(
      `/property/properties/${encodeURIComponent(propertyId)}/locations`,
      {
        params: {
          page: 1,
          limit: 100,
          includeArchived: String(includeArchived),
          sort: 'name:asc',
        },
      }
    ),
  getLocation: (id: string) =>
    api.get<PropertyLocation>(`/property/locations/${encodeURIComponent(id)}`),
  createLocation: (propertyId: string, input: CreatePropertyLocationInput) =>
    api.post<PropertyLocation>(
      `/property/properties/${encodeURIComponent(propertyId)}/locations`,
      input
    ),
  updateLocation: (id: string, input: UpdatePropertyLocationInput) =>
    api.patch<PropertyLocation>(`/property/locations/${encodeURIComponent(id)}`, input),
  archiveLocation: (id: string) =>
    api.delete<PropertyLocation>(`/property/locations/${encodeURIComponent(id)}`),
  permanentlyDeleteLocation: (id: string) =>
    api.post<null>(`/property/locations/${encodeURIComponent(id)}/delete`),
  activateLocation: (id: string) =>
    api.post<PropertyLocation>(`/property/locations/${encodeURIComponent(id)}/activate`),
  geocodeProperty: (id: string) =>
    api.post<GeocodedProperty>(
      `/property/properties/${encodeURIComponent(id)}/geocode`
    ),
  geocodeLocation: (id: string) =>
    api.post<GeocodedLocation>(
      `/property/locations/${encodeURIComponent(id)}/geocode`
    ),
};

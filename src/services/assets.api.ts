import { api } from '@/lib/http';

export type AssetStatus = 'IN_SERVICE' | 'UNDER_MAINTENANCE' | 'OUT_OF_SERVICE' | 'RETIRED';

export interface AssetType {
  id: string;
  tenantId: string;
  code: string;
  label: string;
  description: string | null;
  configuration: Record<string, unknown>;
  isActive: boolean;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Asset {
  id: string;
  tenantId: string;
  propertyId: string;
  locationId: string | null;
  assetTypeId: string;
  assetTypeTenantId: string;
  reference: string;
  name: string;
  description: string | null;
  serialNumber: string | null;
  manufacturer: string | null;
  model: string | null;
  status: AssetStatus;
  isActive: boolean;
  archivedAt: string | null;
  purchaseDate: string | null;
  warrantyEndDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AssetListParams {
  page?: number;
  limit?: number;
  sort?: string;
  propertyId?: string;
  locationId?: string;
  assetTypeId?: string;
  reference?: string;
  search?: string;
  status?: AssetStatus;
  isActive?: boolean;
  includeArchived?: boolean;
}

export interface AssetTypeListParams {
  page?: number;
  limit?: number;
  sort?: string;
  code?: string;
  label?: string;
  search?: string;
  isActive?: boolean;
  includeArchived?: boolean;
}

export interface CreateAssetInput {
  propertyId: string;
  locationId?: string | null;
  assetTypeId: string;
  reference: string;
  name: string;
  description?: string | null;
  serialNumber?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  status?: Exclude<AssetStatus, 'RETIRED'>;
  purchaseDate?: string | null;
  warrantyEndDate?: string | null;
}

export type UpdateAssetInput = Partial<CreateAssetInput>;

export interface CreateAssetTypeInput {
  code: string;
  label: string;
  description?: string;
  configuration?: Record<string, unknown>;
}

export interface UpdateAssetTypeInput {
  label?: string;
  description?: string | null;
  configuration?: Record<string, unknown>;
}

const assetsPath = '/assets';
const assetTypesPath = `${assetsPath}/types`;

export const assetsApi = {
  list: (params: AssetListParams = {}) => api.getWithMeta<Asset[]>(assetsPath, { params }),
  getByReference: (reference: string) =>
    api.get<Asset>(`${assetsPath}/reference/${encodeURIComponent(reference)}`),
  getById: (id: string) => api.get<Asset>(`${assetsPath}/${encodeURIComponent(id)}`),
  create: (input: CreateAssetInput) => api.post<Asset>(assetsPath, input),
  update: (id: string, input: UpdateAssetInput) =>
    api.patch<Asset>(`${assetsPath}/${encodeURIComponent(id)}`, input),
  archive: (id: string) => api.delete<Asset>(`${assetsPath}/${encodeURIComponent(id)}`),
  assignLocation: (id: string, locationId: string | null) =>
    api.patch<Asset>(`${assetsPath}/${encodeURIComponent(id)}/location`, { locationId }),
  changeStatus: (id: string, status: AssetStatus) =>
    api.patch<Asset>(`${assetsPath}/${encodeURIComponent(id)}/status`, { status }),
  deactivate: (id: string) => api.post<Asset>(`${assetsPath}/${encodeURIComponent(id)}/deactivate`),
  activate: (id: string) => api.post<Asset>(`${assetsPath}/${encodeURIComponent(id)}/activate`),
  listTypes: (params: AssetTypeListParams = {}) =>
    api.getWithMeta<AssetType[]>(assetTypesPath, { params }),
  getTypeByCode: (code: string) =>
    api.get<AssetType>(`${assetTypesPath}/code/${encodeURIComponent(code)}`),
  getTypeById: (id: string) => api.get<AssetType>(`${assetTypesPath}/${encodeURIComponent(id)}`),
  createType: (input: CreateAssetTypeInput) => api.post<AssetType>(assetTypesPath, input),
  updateType: (id: string, input: UpdateAssetTypeInput) =>
    api.patch<AssetType>(`${assetTypesPath}/${encodeURIComponent(id)}`, input),
  archiveType: (id: string) => api.delete<AssetType>(`${assetTypesPath}/${encodeURIComponent(id)}`),
  deactivateType: (id: string) =>
    api.post<AssetType>(`${assetTypesPath}/${encodeURIComponent(id)}/deactivate`),
  activateType: (id: string) =>
    api.post<AssetType>(`${assetTypesPath}/${encodeURIComponent(id)}/activate`),
};

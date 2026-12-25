import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  assetsApi,
  type Asset,
  type AssetStatus,
  type AssetType,
  type CreateAssetInput,
  type CreateAssetTypeInput,
  type UpdateAssetInput,
  type UpdateAssetTypeInput,
} from '@/services/assets.api';
import { EquipmentIcon, CheckIcon, EyeIcon, AddressIcon, EditIcon, PlusIcon, SearchIcon, SettingsIcon, CloseIcon, ArchiveIcon } from '@/components/ui/icons';
import { propertiesApi } from '@/services/properties.api';
import { ApiError } from '@/lib/http';
import { useAuthStore } from '@/app/store';
import FormField from '@/components/ui/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

type AssetTab = 'equipment' | 'types';
type ConfigurationFieldType = 'text' | 'number' | 'boolean' | 'json';
interface ConfigurationField {
  key: string;
  type: ConfigurationFieldType;
  value: string | boolean;
}

type SaveAssetCommand =
  | { kind: 'create'; input: CreateAssetInput }
  | { kind: 'update'; id: string; input: UpdateAssetInput };
type SaveTypeCommand =
  | { kind: 'create'; input: CreateAssetTypeInput }
  | { kind: 'update'; id: string; input: UpdateAssetTypeInput };

const ASSET_STATUS_LABELS: Record<AssetStatus, string> = {
  IN_SERVICE: 'En service',
  UNDER_MAINTENANCE: 'En maintenance',
  OUT_OF_SERVICE: 'Hors service',
  RETIRED: 'Retiré',
};

const ASSET_STATUS_CLASS: Record<AssetStatus, string> = {
  IN_SERVICE: 'bg-[#f0f0f0] text-[#111111] dark:text-[#f4f4f4]',
  UNDER_MAINTENANCE: 'bg-[#fbf2df] text-[#84692f]',
  OUT_OF_SERVICE: 'bg-[#fde8e8] text-[#dc2626]',
  RETIRED: 'bg-[#fde8e8] text-[#dc2626]',
};

const emptyStateClass =
  'm-0 rounded-xl border border-dashed border-[#e5e5e5] px-3.5 py-[18px] text-center text-[13px] text-[#737373] dark:border-[#2e2e2e] dark:text-[#a3a3a3]';
const errorClass = 'm-0 text-[11px] text-[#dc2626]';
const fieldClass = 'grid flex-1 gap-1.5 text-[11px] font-bold text-[#171717] dark:text-[#f4f4f4]';
const actionRowClass =
  'flex min-w-0 flex-wrap items-center gap-1.5 max-[760px]:w-full';
const overlayClass = 'fixed inset-0 z-40 grid place-items-center p-5';
const backdropClass = 'absolute inset-0 border-0 bg-[rgb(17_17_17_/_42%)]';
const dialogClass =
  'relative grid w-[min(100%,680px)] max-h-[min(90dvh,820px)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden shadow-[0_20px_70px_rgb(17_17_17_/_22%)]';
const compactDialogClass = `${dialogClass} w-[min(100%,520px)]`;
const dialogHeaderClass =
  'flex items-center justify-between gap-3 border-b border-[#e5e5e5] px-[22px] py-[18px] dark:border-[#2e2e2e] max-[760px]:p-[15px]';
const eyebrowClass =
  'mb-1.5 block text-[10px] font-[750] tracking-[0.12em] text-[#111111] uppercase dark:text-[#f4f4f4]';
const formClass =
  'grid grid-cols-2 gap-3 overflow-y-auto px-[22px] py-[18px] max-[760px]:grid-cols-1 max-[760px]:p-[15px]';
const wideClass = 'col-span-full max-[760px]:col-auto';
const footerClass =
  'col-span-full flex flex-wrap justify-end gap-2 pt-1.5 max-[760px]:col-auto max-[760px]:grid max-[760px]:grid-cols-2';
const pillClass = 'rounded-full px-2 py-[5px] text-[9px] font-bold';

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return 'Une erreur est survenue. Veuillez réessayer.';
}

function nullable(value: string): string | null {
  return value.trim() || null;
}

function isAssetStatus(value: string): value is AssetStatus {
  return Object.prototype.hasOwnProperty.call(ASSET_STATUS_LABELS, value);
}

function isConfigurationFieldType(value: string): value is ConfigurationFieldType {
  return value === 'text' || value === 'number' || value === 'boolean' || value === 'json';
}

function getConfigurationFields(configuration: Record<string, unknown>): ConfigurationField[] {
  return Object.entries(configuration).map(([key, value]) => {
    if (typeof value === 'boolean') return { key, type: 'boolean', value };
    if (typeof value === 'number') return { key, type: 'number', value: String(value) };
    if (typeof value === 'string') return { key, type: 'text', value };
    return { key, type: 'json', value: JSON.stringify(value, null, 2) };
  });
}

function buildConfiguration(fields: ConfigurationField[]): Record<string, unknown> {
  return fields.reduce<Record<string, unknown>>((configuration, field) => {
    const key = field.key.trim();
    if (!key) throw new Error('Donnez un nom à chaque propriété de configuration.');
    if (Object.prototype.hasOwnProperty.call(configuration, key)) {
      throw new Error(`La propriété « ${key} » est présente plusieurs fois.`);
    }

    if (field.type === 'boolean') {
      configuration[key] = field.value === true;
    } else if (field.type === 'number') {
      const value = Number(field.value);
      if (String(field.value).trim() === '' || !Number.isFinite(value)) {
        throw new Error(`La valeur de « ${key} » doit être un nombre.`);
      }
      configuration[key] = value;
    } else if (field.type === 'json') {
      try {
        configuration[key] = JSON.parse(String(field.value)) as unknown;
      } catch {
        throw new Error(`La valeur de « ${key} » doit être du JSON valide.`);
      }
    } else {
      configuration[key] = String(field.value);
    }
    return configuration;
  }, {});
}

function getTypeName(assetType: AssetType | undefined): string {
  return assetType ? `${assetType.label} (${assetType.code})` : 'Type inconnu';
}

function getConfigurationLabel(key: string): string {
  const knownLabels: Record<string, string> = {
    requiresSafetyCheck: 'Contrôle de sécurité',
    requiresWaterTesting: 'Analyse de l’eau',
    maintenanceIntervalDays: 'Intervalle de maintenance',
  };
  return (
    knownLabels[key] ??
    key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^./, (letter) => letter.toUpperCase())
  );
}

function getConfigurationValue(key: string, value: unknown): string {
  if (typeof value === 'number') {
    const formattedValue = new Intl.NumberFormat('fr-FR').format(value);
    return /days$/i.test(key) ? `${formattedValue} jours` : formattedValue;
  }
  if (typeof value === 'string') return value || 'Non renseigné';
  if (value === null) return 'Non renseigné';
  return JSON.stringify(value) ?? String(value);
}

export default function ManagerAssetsSection() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((state) => state.tenantId);
  const [activeTab, setActiveTab] = useState<AssetTab>('equipment');
  const [includeArchived, setIncludeArchived] = useState(false);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [assetPage, setAssetPage] = useState(1);
  const [typePage, setTypePage] = useState(1);
  const [lookupReference, setLookupReference] = useState('');
  const [lookupCode, setLookupCode] = useState('');
  const [editingAsset, setEditingAsset] = useState<Asset | null | undefined>();
  const [editingType, setEditingType] = useState<AssetType | null | undefined>();
  const [configurationFields, setConfigurationFields] = useState<ConfigurationField[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [selectedType, setSelectedType] = useState<AssetType | null>(null);
  const [movingAsset, setMovingAsset] = useState<Asset | null>(null);
  const [formPropertyId, setFormPropertyId] = useState('');
  const [formLocationId, setFormLocationId] = useState('');
  const [moveLocationId, setMoveLocationId] = useState('');
  const [statusSelections, setStatusSelections] = useState<Record<string, AssetStatus>>({});
  const [formError, setFormError] = useState('');
  const [typeFormError, setTypeFormError] = useState('');

  const assetsQuery = useQuery({
    queryKey: ['manager-assets', includeArchived, search, assetPage],
    queryFn: () =>
      assetsApi.list({
        page: assetPage,
        limit: 100,
        sort: 'reference:asc',
        ...(includeArchived ? { includeArchived: true } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      }),
  });
  const typesQuery = useQuery({
    queryKey: ['manager-asset-types', includeArchived, typePage],
    queryFn: () =>
      assetsApi.listTypes({
        page: typePage,
        limit: 100,
        sort: 'label:asc',
        ...(includeArchived ? { includeArchived: true } : {}),
      }),
  });
  const propertiesQuery = useQuery({
    queryKey: ['manager-work-order-properties'],
    queryFn: propertiesApi.listActive,
  });
  const locationsQuery = useQuery({
    queryKey: ['manager-asset-locations', formPropertyId],
    queryFn: () => propertiesApi.listLocations(formPropertyId),
    enabled: Boolean(formPropertyId) && editingAsset !== undefined,
  });
  const moveLocationsQuery = useQuery({
    queryKey: ['manager-asset-locations', movingAsset?.propertyId],
    queryFn: () => propertiesApi.listLocations(movingAsset!.propertyId),
    enabled: Boolean(movingAsset),
  });

  async function refreshAssets() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['manager-assets'] }),
      queryClient.invalidateQueries({ queryKey: ['manager-asset-types'] }),
    ]);
  }

  const saveAssetMutation = useMutation({
    mutationFn: (command: SaveAssetCommand) =>
      command.kind === 'update'
        ? assetsApi.update(command.id, command.input)
        : assetsApi.create(command.input),
    onSuccess: async () => {
      setEditingAsset(undefined);
      setFormError('');
      await refreshAssets();
    },
  });
  const saveTypeMutation = useMutation({
    mutationFn: (command: SaveTypeCommand) =>
      command.kind === 'update'
        ? assetsApi.updateType(command.id, command.input)
        : assetsApi.createType(command.input),
    onSuccess: async () => {
      setEditingType(undefined);
      setTypeFormError('');
      await refreshAssets();
    },
  });
  const assetDetailsMutation = useMutation({
    mutationFn: (asset: Asset) => assetsApi.getById(asset.id),
    onSuccess: setSelectedAsset,
  });
  const assetLookupMutation = useMutation({
    mutationFn: (reference: string) => assetsApi.getByReference(reference),
    onSuccess: setSelectedAsset,
  });
  const typeDetailsMutation = useMutation({
    mutationFn: (type: AssetType) => assetsApi.getTypeById(type.id),
    onSuccess: setSelectedType,
  });
  const typeLookupMutation = useMutation({
    mutationFn: (code: string) => assetsApi.getTypeByCode(code),
    onSuccess: setSelectedType,
  });
  const archiveAssetMutation = useMutation({
    mutationFn: (id: string) => assetsApi.archive(id),
    onSuccess: refreshAssets,
  });
  const assetActiveMutation = useMutation({
    mutationFn: ({ id, activate }: { id: string; activate: boolean }) =>
      activate ? assetsApi.activate(id) : assetsApi.deactivate(id),
    onSuccess: refreshAssets,
  });
  const assetStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AssetStatus }) =>
      assetsApi.changeStatus(id, status),
    onSuccess: refreshAssets,
  });
  const assetLocationMutation = useMutation({
    mutationFn: ({ id, locationId }: { id: string; locationId: string | null }) =>
      assetsApi.assignLocation(id, locationId),
    onSuccess: async () => {
      setMovingAsset(null);
      await refreshAssets();
    },
  });
  const archiveTypeMutation = useMutation({
    mutationFn: (id: string) => assetsApi.archiveType(id),
    onSuccess: refreshAssets,
  });
  const typeActiveMutation = useMutation({
    mutationFn: ({ id, activate }: { id: string; activate: boolean }) =>
      activate ? assetsApi.activateType(id) : assetsApi.deactivateType(id),
    onSuccess: refreshAssets,
  });

  const assets = assetsQuery.data?.data ?? [];
  const assetTypes = typesQuery.data?.data ?? [];
  const properties = propertiesQuery.data?.data ?? [];
  const assetTypeById = new Map(assetTypes.map((type) => [type.id, type]));
  const assetPagination = assetsQuery.data?.meta?.pagination;
  const typePagination = typesQuery.data?.meta?.pagination;
  const actionError =
    archiveAssetMutation.error ??
    assetActiveMutation.error ??
    assetStatusMutation.error ??
    assetLocationMutation.error ??
    archiveTypeMutation.error ??
    typeActiveMutation.error ??
    assetDetailsMutation.error ??
    assetLookupMutation.error ??
    typeDetailsMutation.error ??
    typeLookupMutation.error;

  function openCreateAsset() {
    setFormError('');
    setFormPropertyId('');
    setFormLocationId('');
    setEditingAsset(null);
  }

  function openEditAsset(asset: Asset) {
    setFormError('');
    setFormPropertyId(asset.propertyId);
    setFormLocationId(asset.locationId ?? '');
    setEditingAsset(asset);
  }

  function openCreateType() {
    setTypeFormError('');
    setConfigurationFields([]);
    setEditingType(null);
  }

  function openEditType(type: AssetType) {
    setTypeFormError('');
    setConfigurationFields(getConfigurationFields(type.configuration));
    setEditingType(type);
  }

  function submitAsset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (formError) setFormError('');
    const formData = new FormData(event.currentTarget);
    const input: CreateAssetInput = {
      propertyId: formPropertyId,
      locationId: formLocationId || null,
      assetTypeId: String(formData.get('assetTypeId') ?? ''),
      reference: String(formData.get('reference') ?? '')
        .trim()
        .toUpperCase(),
      name: String(formData.get('name') ?? '').trim(),
      description: nullable(String(formData.get('description') ?? '')),
      serialNumber: nullable(String(formData.get('serialNumber') ?? '')),
      manufacturer: nullable(String(formData.get('manufacturer') ?? '')),
      model: nullable(String(formData.get('model') ?? '')),
      ...(String(formData.get('purchaseDate') ?? '')
        ? { purchaseDate: String(formData.get('purchaseDate')) }
        : { purchaseDate: null }),
      ...(String(formData.get('warrantyEndDate') ?? '')
        ? { warrantyEndDate: String(formData.get('warrantyEndDate')) }
        : { warrantyEndDate: null }),
    };
    saveAssetMutation.mutate(
      editingAsset ? { kind: 'update', id: editingAsset.id, input } : { kind: 'create', input }
    );
  }

  function submitType(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTypeFormError('');
    const formData = new FormData(event.currentTarget);
    try {
      const configuration = buildConfiguration(configurationFields);
      const input: CreateAssetTypeInput = {
        code: String(formData.get('code') ?? '')
          .trim()
          .toUpperCase(),
        label: String(formData.get('label') ?? '').trim(),
        description: String(formData.get('description') ?? '').trim(),
        configuration,
      };
      saveTypeMutation.mutate(
        editingType
          ? {
              kind: 'update',
              id: editingType.id,
              input: {
                label: input.label,
                description: input.description,
                configuration: input.configuration,
              },
            }
          : { kind: 'create', input }
      );
    } catch (error) {
      setTypeFormError(getErrorMessage(error));
    }
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAssetPage(1);
    setSearch(searchInput.trim());
  }

  function submitAssetLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reference = lookupReference.trim();
    if (reference) assetLookupMutation.mutate(reference);
  }

  function submitTypeLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = lookupCode.trim();
    if (code) typeLookupMutation.mutate(code);
  }

  function archiveAsset(asset: Asset) {
    if (window.confirm(`Archiver l’équipement « ${asset.name} » (${asset.reference}) ?`)) {
      archiveAssetMutation.mutate(asset.id);
    }
  }

  function archiveType(type: AssetType) {
    if (window.confirm(`Archiver le type « ${type.label} » ?`)) {
      archiveTypeMutation.mutate(type.id);
    }
  }

  return (
    <Card as="section" className="grid gap-[18px] p-[22px]" id="manager-assets">
      <div className="mb-[17px] flex items-center justify-between gap-5">
        <div>
          <span className={eyebrowClass}>Inventaire du tenant</span>
          <h2 className="m-0 text-lg tracking-[-0.04em]">Équipements</h2>
        </div>
        <EquipmentIcon size={20} aria-hidden="true" />
      </div>

      <div
        className="flex flex-wrap gap-2 border-b border-[#e5e5e5] dark:border-[#2e2e2e]"
        role="tablist"
        aria-label="Gestion des équipements"
      >
        <Button
          variant="tab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'equipment'}
          onClick={() => setActiveTab('equipment')}
        >
          Équipements
        </Button>
        <Button
          variant="tab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'types'}
          onClick={() => setActiveTab('types')}
        >
          Types d’équipement
        </Button>
      </div>

      {actionError && (
        <p className={errorClass} role="alert">
          {getErrorMessage(actionError)}
        </p>
      )}

      {activeTab === 'equipment' ? (
        <div role="tabpanel" className="grid gap-3.5">
          <div className="flex flex-wrap items-end gap-2.5">
            <form className="flex min-w-0 flex-[1_1_250px] flex-wrap items-end gap-[7px]" onSubmit={submitSearch}>
              <FormField className={`${fieldClass} min-w-0`} label="Rechercher un équipement">
                <Input
                  
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Nom, référence ou numéro de série"
                />
              </FormField>
              <Button variant="secondary" size="sm" type="submit" aria-label="Rechercher">
                <SearchIcon size={16} aria-hidden="true" />
              </Button>
            </form>
            <label className="inline-flex min-h-[38px] items-center gap-[7px] text-[11px] text-[#737373] dark:text-[#a3a3a3]">
              <Input
                className="accent-[#111111] dark:accent-[#f4f4f4]"
                type="checkbox"
                checked={includeArchived}
                onChange={(event) => {
                  setIncludeArchived(event.target.checked);
                  setAssetPage(1);
                  setTypePage(1);
                }}
              />
              Afficher les éléments archivés
            </label>
            <Button variant="primary" className="max-[760px]:w-full" type="button" onClick={openCreateAsset}>
              <PlusIcon size={16} aria-hidden="true" />
              Ajouter un équipement
            </Button>
          </div>

          <Card as="form" className="flex flex-wrap items-end gap-2.5 bg-[#fafafa] p-3" onSubmit={submitAssetLookup}>
            <FormField className={`${fieldClass} min-w-0 max-w-[360px] flex-[1_1_220px]`} label="Lire par référence">
              <Input
                
                value={lookupReference}
                onChange={(event) => setLookupReference(event.target.value)}
                placeholder="Ex. POMPE-001"
              />
            </FormField>
            <Button
              variant="secondary" size="sm" className="max-[760px]:w-full"
              type="submit"
              disabled={assetLookupMutation.isPending}
            >
              Rechercher
            </Button>
          </Card>

          {assetsQuery.isPending ? (
            <p className={emptyStateClass} role="status">
              Chargement des équipements…
            </p>
          ) : assetsQuery.isError ? (
            <p className={errorClass} role="alert">
              {getErrorMessage(assetsQuery.error)}
            </p>
          ) : assets.length === 0 ? (
            <p className={emptyStateClass}>
              Aucun équipement à afficher. Ajoutez votre premier équipement.
            </p>
          ) : (
            <div className="grid gap-[9px]">
              {assets.map((asset) => (
                <Card as="article" className="flex min-w-0 flex-wrap items-center gap-2.5 p-[13px] max-[760px]:items-start" key={asset.id}>
                  <div className="grid min-w-[180px] flex-1 gap-1 max-[760px]:min-w-0">
                    <strong className="text-xs">{asset.name}</strong>
                    <small className="text-[10px] text-[#737373] [overflow-wrap:anywhere] dark:text-[#a3a3a3]">
                      {asset.reference} · {getTypeName(assetTypeById.get(asset.assetTypeId))}
                    </small>
                    <small className="text-[10px] text-[#737373] [overflow-wrap:anywhere] dark:text-[#a3a3a3]">
                      {properties.find((property) => property.id === asset.propertyId)?.name ??
                        `Bien ${asset.propertyId.slice(0, 8)}`}
                      {asset.locationId ? ` · ${asset.locationId}` : ''}
                    </small>
                  </div>
                  <span className={`${pillClass} ${ASSET_STATUS_CLASS[asset.status]}`}>
                    {ASSET_STATUS_LABELS[asset.status]}
                  </span>
                  <span
                    className={`${pillClass} ${
                      asset.isActive
                        ? 'bg-[#f0f0f0] text-[#111111] dark:text-[#f4f4f4]'
                        : 'bg-[#f2f2f2] text-[#737373] dark:text-[#a3a3a3]'
                    }`}
                  >
                    {asset.isActive ? 'Actif' : 'Inactif'}
                    {asset.archivedAt ? ' · Archivé' : ''}
                  </span>
                  <div className={actionRowClass}>
                    <Button
                      variant="secondary" size="sm"
                      type="button"
                      onClick={() => assetDetailsMutation.mutate(asset)}
                      disabled={assetDetailsMutation.isPending}
                    >
                      <EyeIcon size={14} aria-hidden="true" />
                      Voir
                    </Button>
                    {!asset.archivedAt && (
                      <>
                        <Button
                          variant="secondary" size="sm"
                          type="button"
                          onClick={() => openEditAsset(asset)}
                        >
                          <EditIcon size={14} aria-hidden="true" />
                          Modifier
                        </Button>
                        <Button
                          variant="secondary" size="sm"
                          type="button"
                          onClick={() => {
                            setMovingAsset(asset);
                            setMoveLocationId(asset.locationId ?? '');
                          }}
                        >
                          <AddressIcon size={14} aria-hidden="true" />
                          Déplacer
                        </Button>
                        <Select
                          inputSize="sm" className="w-auto min-w-[132px] max-w-full shrink-0 max-[760px]:w-full max-[760px]:min-w-0"
                          aria-label={`Statut de ${asset.name}`}
                          value={statusSelections[asset.id] ?? asset.status}
                          onChange={(event) =>
                            setStatusSelections((current) => {
                              const status = event.target.value;
                              return isAssetStatus(status)
                                ? { ...current, [asset.id]: status }
                                : current;
                            })
                          }
                          disabled={asset.status === 'RETIRED'}
                        >
                          {Object.entries(ASSET_STATUS_LABELS).map(([status, label]) => (
                            <option key={status} value={status}>
                              {label}
                            </option>
                          ))}
                        </Select>
                        <Button
                          variant="secondary" size="sm"
                          type="button"
                          disabled={
                            assetStatusMutation.isPending ||
                            asset.status === 'RETIRED' ||
                            (statusSelections[asset.id] ?? asset.status) === asset.status
                          }
                          onClick={() =>
                            assetStatusMutation.mutate({
                              id: asset.id,
                              status: statusSelections[asset.id] ?? asset.status,
                            })
                          }
                        >
                          Changer le statut
                        </Button>
                        <Button
                          variant="secondary" size="sm"
                          type="button"
                          disabled={assetActiveMutation.isPending}
                          onClick={() =>
                            assetActiveMutation.mutate({
                              id: asset.id,
                              activate: !asset.isActive,
                            })
                          }
                        >
                          {asset.isActive ? 'Désactiver' : 'Activer'}
                        </Button>
                        <Button
                          variant="danger" size="sm"
                          type="button"
                          disabled={archiveAssetMutation.isPending}
                          onClick={() => archiveAsset(asset)}
                        >
                          <ArchiveIcon size={14} aria-hidden="true" />
                          Archiver
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
          {assetPagination && assetPagination.totalPages > 1 && (
            <div
              className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-[#737373] dark:text-[#a3a3a3]"
              aria-label="Pagination des équipements"
            >
              <Button
                variant="secondary" size="sm"
                type="button"
                disabled={assetPage <= 1}
                onClick={() => setAssetPage((page) => page - 1)}
              >
                Précédent
              </Button>
              <span>
                Page {assetPagination.page} sur {assetPagination.totalPages}
              </span>
              <Button
                variant="secondary" size="sm"
                type="button"
                disabled={assetPage >= assetPagination.totalPages}
                onClick={() => setAssetPage((page) => page + 1)}
              >
                Suivant
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div role="tabpanel" className="grid gap-3.5">
          <div className="flex flex-wrap items-end gap-2.5">
            <label className="inline-flex min-h-[38px] items-center gap-[7px] text-[11px] text-[#737373] dark:text-[#a3a3a3]">
              <Input
                className="accent-[#111111] dark:accent-[#f4f4f4]"
                type="checkbox"
                checked={includeArchived}
                onChange={(event) => {
                  setIncludeArchived(event.target.checked);
                  setAssetPage(1);
                  setTypePage(1);
                }}
              />
              Afficher les éléments archivés
            </label>
            <Button variant="primary" className="max-[760px]:w-full" type="button" onClick={openCreateType}>
              <PlusIcon size={16} aria-hidden="true" />
              Créer un type
            </Button>
          </div>
          <Card as="form" className="flex flex-wrap items-end gap-2.5 bg-[#fafafa] p-3" onSubmit={submitTypeLookup}>
            <FormField className={`${fieldClass} min-w-0 max-w-[360px] flex-[1_1_220px]`} label="Lire par code">
              <Input
                
                value={lookupCode}
                onChange={(event) => setLookupCode(event.target.value.toUpperCase())}
                placeholder="Ex. PUMP"
              />
            </FormField>
            <Button
              variant="secondary" size="sm" className="max-[760px]:w-full"
              type="submit"
              disabled={typeLookupMutation.isPending}
            >
              Rechercher
            </Button>
          </Card>
          {typesQuery.isPending ? (
            <p className={emptyStateClass} role="status">
              Chargement des types…
            </p>
          ) : typesQuery.isError ? (
            <p className={errorClass} role="alert">
              {getErrorMessage(typesQuery.error)}
            </p>
          ) : assetTypes.length === 0 ? (
            <p className={emptyStateClass}>Aucun type d’équipement à afficher.</p>
          ) : (
            <div className="grid gap-[9px]">
              {assetTypes.map((type) => (
                <Card as="article" className="flex min-w-0 flex-wrap items-center gap-2.5 p-[13px] max-[760px]:items-start" key={type.id}>
                  <div className="grid min-w-[180px] flex-1 gap-1 max-[760px]:min-w-0">
                    <strong className="text-xs">{type.label}</strong>
                    <small className="text-[10px] text-[#737373] [overflow-wrap:anywhere] dark:text-[#a3a3a3]">
                      {type.code}
                    </small>
                    <small className="text-[10px] text-[#737373] [overflow-wrap:anywhere] dark:text-[#a3a3a3]">
                      {type.description || 'Aucune description'}
                    </small>
                  </div>
                  <span
                    className={`${pillClass} ${
                      type.isActive
                        ? 'bg-[#f0f0f0] text-[#111111] dark:text-[#f4f4f4]'
                        : 'bg-[#f2f2f2] text-[#737373] dark:text-[#a3a3a3]'
                    }`}
                  >
                    {type.isActive ? 'Actif' : 'Inactif'}
                    {type.archivedAt ? ' · Archivé' : ''}
                  </span>
                  <div className={actionRowClass}>
                    <Button
                      variant="secondary" size="sm"
                      type="button"
                      onClick={() => typeDetailsMutation.mutate(type)}
                      disabled={typeDetailsMutation.isPending}
                    >
                      <EyeIcon size={14} aria-hidden="true" />
                      Voir
                    </Button>
                    {!type.archivedAt && type.tenantId === tenantId && (
                      <>
                        <Button
                          variant="secondary" size="sm"
                          type="button"
                          onClick={() => openEditType(type)}
                        >
                          <EditIcon size={14} aria-hidden="true" />
                          Modifier
                        </Button>
                        <Button
                          variant="secondary" size="sm"
                          type="button"
                          disabled={typeActiveMutation.isPending}
                          onClick={() =>
                            typeActiveMutation.mutate({
                              id: type.id,
                              activate: !type.isActive,
                            })
                          }
                        >
                          {type.isActive ? 'Désactiver' : 'Activer'}
                        </Button>
                        <Button
                          variant="danger" size="sm"
                          type="button"
                          disabled={archiveTypeMutation.isPending}
                          onClick={() => archiveType(type)}
                        >
                          <ArchiveIcon size={14} aria-hidden="true" />
                          Archiver
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
          {typePagination && typePagination.totalPages > 1 && (
            <div
              className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-[#737373] dark:text-[#a3a3a3]"
              aria-label="Pagination des types"
            >
              <Button
                variant="secondary" size="sm"
                type="button"
                disabled={typePage <= 1}
                onClick={() => setTypePage((page) => page - 1)}
              >
                Précédent
              </Button>
              <span>
                Page {typePagination.page} sur {typePagination.totalPages}
              </span>
              <Button
                variant="secondary" size="sm"
                type="button"
                disabled={typePage >= typePagination.totalPages}
                onClick={() => setTypePage((page) => page + 1)}
              >
                Suivant
              </Button>
            </div>
          )}
        </div>
      )}

      {editingAsset !== undefined && (
        <div className={overlayClass}>
          <Button
            variant="plain"
            className={backdropClass}
            type="button"
            aria-label="Fermer le formulaire équipement"
            onClick={() => setEditingAsset(undefined)}
          />
          <Card
            as="section"
            className={dialogClass}
            role="dialog"
            aria-modal="true"
            aria-labelledby="manager-asset-form-title"
          >
            <header className={dialogHeaderClass}>
              <div>
                <span className={eyebrowClass}>Inventaire</span>
                <h2 id="manager-asset-form-title" className="m-0 text-[17px]">
                  {editingAsset ? 'Modifier un équipement' : 'Ajouter un équipement'}
                </h2>
              </div>
              <Button
                variant="icon"
                type="button"
                aria-label="Fermer"
                onClick={() => setEditingAsset(undefined)}
              >
                <CloseIcon size={18} aria-hidden="true" />
              </Button>
            </header>
            <form className={formClass} onSubmit={submitAsset}>
              <FormField className={fieldClass} label="Bien immobilier">
                <Select
                  
                  required
                  value={formPropertyId}
                  onChange={(event) => {
                    setFormPropertyId(event.target.value);
                    setFormLocationId('');
                  }}
                  disabled={propertiesQuery.isPending}
                >
                  <option value="">Sélectionner un bien</option>
                  {properties.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.reference} — {property.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField className={fieldClass} label="Type d’équipement">
                <Select name="assetTypeId"
                  required
                  defaultValue={editingAsset?.assetTypeId ?? ''}
                >
                  <option value="">Sélectionner un type</option>
                  {assetTypes
                    .filter((type) => type.isActive && !type.archivedAt)
                    .map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.label} ({type.code})
                      </option>
                    ))}
                </Select>
                {typesQuery.isError && (
                  <small className={errorClass}>{getErrorMessage(typesQuery.error)}</small>
                )}
              </FormField>
              <FormField className={fieldClass} label="Localisation (facultative)">
                <Select
                  
                  value={formLocationId}
                  onChange={(event) => setFormLocationId(event.target.value)}
                  disabled={!formPropertyId || locationsQuery.isPending}
                >
                  <option value="">Aucune localisation</option>
                  {(locationsQuery.data?.data ?? [])
                    .filter((location) => location.isActive)
                    .map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.name}
                      </option>
                    ))}
                </Select>
                {locationsQuery.isError && (
                  <small className={errorClass}>{getErrorMessage(locationsQuery.error)}</small>
                )}
              </FormField>
              <FormField className={fieldClass} label="Référence">
                <Input name="reference"
                  required
                  minLength={2}
                  maxLength={50}
                  pattern="[A-Z][A-Z0-9_-]*"
                  title="Commencez par une majuscule, puis utilisez uniquement des lettres majuscules, chiffres, tirets ou soulignés."
                  defaultValue={editingAsset?.reference ?? ''}
                  onChange={(event) => {
                    event.target.value = event.target.value.toUpperCase();
                  }}
                />
              </FormField>
              <FormField className={fieldClass} label="Nom">
                <Input name="name"
                  required
                  minLength={2}
                  maxLength={150}
                  defaultValue={editingAsset?.name ?? ''}
                />
              </FormField>
              <FormField className={fieldClass} label="Numéro de série">
                <Input name="serialNumber"
                  maxLength={100}
                  defaultValue={editingAsset?.serialNumber ?? ''}
                />
              </FormField>
              <FormField className={fieldClass} label="Fabricant">
                <Input name="manufacturer"
                  maxLength={150}
                  defaultValue={editingAsset?.manufacturer ?? ''}
                />
              </FormField>
              <FormField className={fieldClass} label="Modèle">
                <Input name="model"
                  maxLength={150}
                  defaultValue={editingAsset?.model ?? ''}
                />
              </FormField>
              <FormField className={fieldClass} label="Date d’achat">
                <Input name="purchaseDate"
                  type="date"
                  defaultValue={editingAsset?.purchaseDate?.slice(0, 10) ?? ''}
                />
              </FormField>
              <FormField className={fieldClass} label="Fin de garantie">
                <Input name="warrantyEndDate"
                  type="date"
                  defaultValue={editingAsset?.warrantyEndDate?.slice(0, 10) ?? ''}
                />
              </FormField>
              <FormField className={`${fieldClass} ${wideClass}`} label="Description">
                <Textarea
                  className="resize-y"
                  name="description"
                  maxLength={1000}
                  rows={3}
                  defaultValue={editingAsset?.description ?? ''}
                />
              </FormField>
              {formError && (
                <p className={`${errorClass} ${wideClass}`} role="alert">
                  {formError}
                </p>
              )}
              {saveAssetMutation.isError && (
                <p className={`${errorClass} ${wideClass}`} role="alert">
                  {getErrorMessage(saveAssetMutation.error)}
                </p>
              )}
              {propertiesQuery.isError && (
                <p className={`${errorClass} ${wideClass}`} role="alert">
                  {getErrorMessage(propertiesQuery.error)}
                </p>
              )}
              <footer className={footerClass}>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => setEditingAsset(undefined)}
                >
                  Annuler
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  disabled={
                    saveAssetMutation.isPending ||
                    properties.length === 0 ||
                    assetTypes.filter((type) => type.isActive && !type.archivedAt).length === 0
                  }
                >
                  {saveAssetMutation.isPending
                    ? 'Enregistrement…'
                    : editingAsset
                      ? 'Enregistrer'
                      : 'Créer l’équipement'}
                </Button>
              </footer>
            </form>
          </Card>
        </div>
      )}

      {editingType !== undefined && (
        <div className={overlayClass}>
          <Button
            variant="plain"
            className={backdropClass}
            type="button"
            aria-label="Fermer le formulaire type"
            onClick={() => setEditingType(undefined)}
          />
          <Card
            as="section"
            className={dialogClass}
            role="dialog"
            aria-modal="true"
            aria-labelledby="manager-asset-type-form-title"
          >
            <header className={dialogHeaderClass}>
              <div>
                <span className={eyebrowClass}>Référentiel</span>
                <h2 id="manager-asset-type-form-title" className="m-0 text-[17px]">
                  {editingType ? 'Modifier un type' : 'Créer un type d’équipement'}
                </h2>
              </div>
              <Button
                variant="icon"
                type="button"
                aria-label="Fermer"
                onClick={() => setEditingType(undefined)}
              >
                <CloseIcon size={18} aria-hidden="true" />
              </Button>
            </header>
            <form className={formClass} onSubmit={submitType}>
              <FormField className={fieldClass} label="Code">
                <Input name="code"
                  required
                  minLength={2}
                  maxLength={50}
                  pattern="[A-Z][A-Z0-9_]*"
                  readOnly={Boolean(editingType)}
                  defaultValue={editingType?.code ?? ''}
                  onChange={(event) => {
                    event.target.value = event.target.value.toUpperCase();
                  }}
                />
              </FormField>
              <FormField className={fieldClass} label="Libellé">
                <Input name="label"
                  required
                  minLength={2}
                  maxLength={100}
                  defaultValue={editingType?.label ?? ''}
                />
              </FormField>
              <FormField className={`${fieldClass} ${wideClass}`} label="Description">
                <Textarea
                  className="resize-y"
                  name="description"
                  maxLength={500}
                  rows={3}
                  defaultValue={editingType?.description ?? ''}
                />
              </FormField>
              <fieldset
                className={`${wideClass} m-0 grid min-w-0 gap-3 rounded-[11px] border border-[#e5e5e5] p-3.5 dark:border-[#2e2e2e]`}
              >
                <legend className="px-[5px] text-xs font-bold text-[#171717] dark:text-[#f4f4f4]">
                  Configuration
                </legend>
                <p className="m-0 text-[10px] text-[#737373] dark:text-[#a3a3a3]">
                  Ajoutez les propriétés utiles à ce type. Choisissez « Oui / non » pour afficher
                  une case à cocher.
                </p>
                {configurationFields.map((field, index) => (
                  <div
                    className="grid grid-cols-[minmax(0,1fr)_150px_minmax(0,1fr)_auto] items-end gap-2.5 border-b border-[#e5e5e5] pb-2.5 dark:border-[#2e2e2e] max-[760px]:grid-cols-1"
                    key={`${index}-${field.key}`}
                  >
                    <FormField className={fieldClass} label="Nom de la propriété">
                      <Input
                        
                        aria-label={`Nom de propriété ${index + 1}`}
                        required
                        value={field.key}
                        onChange={(event) =>
                          setConfigurationFields((current) =>
                            current.map((item, itemIndex) =>
                              itemIndex === index ? { ...item, key: event.target.value } : item
                            )
                          )
                        }
                      />
                    </FormField>
                    <FormField className={fieldClass} label="Type">
                      <Select
                        
                        aria-label={`Type de propriété ${index + 1}`}
                        value={field.type}
                        onChange={(event) => {
                          const type = event.target.value;
                          if (!isConfigurationFieldType(type)) return;
                          setConfigurationFields((current) =>
                            current.map((item, itemIndex) => {
                              if (itemIndex !== index) return item;
                              if (type === 'boolean') {
                                return {
                                  ...item,
                                  type,
                                  value: item.value === true || item.value === 'true',
                                };
                              }
                              return { ...item, type, value: String(item.value) };
                            })
                          );
                        }}
                      >
                        <option value="text">Texte</option>
                        <option value="number">Nombre</option>
                        <option value="boolean">Oui / non</option>
                        <option value="json">JSON avancé</option>
                      </Select>
                    </FormField>
                    <FormField className={fieldClass} label="Valeur">
                      {field.type === 'boolean' ? (
                        <span className="flex min-h-[38px] items-center gap-[9px] text-xs font-medium text-[#737373] dark:text-[#a3a3a3]">
                          <Input
                            className="m-0 h-[18px] w-[18px] min-h-0 accent-[#111111] dark:accent-[#f4f4f4]"
                            aria-label={`Valeur booléenne ${index + 1}`}
                            type="checkbox"
                            checked={field.value === true}
                            onChange={(event) =>
                              setConfigurationFields((current) =>
                                current.map((item, itemIndex) =>
                                  itemIndex === index
                                    ? { ...item, value: event.target.checked }
                                    : item
                                )
                              )
                            }
                          />
                          {field.value === true ? 'Oui' : 'Non'}
                        </span>
                      ) : field.type === 'json' ? (
                        <Textarea
                          className="resize-y"
                          aria-label={`Valeur JSON ${index + 1}`}
                          rows={3}
                          value={String(field.value)}
                          onChange={(event) =>
                            setConfigurationFields((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, value: event.target.value } : item
                              )
                            )
                          }
                        />
                      ) : (
                        <Input
                          
                          aria-label={`Valeur ${index + 1}`}
                          type={field.type === 'number' ? 'number' : 'text'}
                          step={field.type === 'number' ? 'any' : undefined}
                          value={String(field.value)}
                          onChange={(event) =>
                            setConfigurationFields((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, value: event.target.value } : item
                              )
                            )
                          }
                        />
                      )}
                    </FormField>
                    <Button
                      variant="ghost" size="sm" className="max-[760px]:w-full"
                      type="button"
                      aria-label={`Supprimer la propriété ${field.key || index + 1}`}
                      onClick={() =>
                        setConfigurationFields((current) =>
                          current.filter((_, itemIndex) => itemIndex !== index)
                        )
                      }
                    >
                      <CloseIcon size={15} aria-hidden="true" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="secondary" size="sm" className="justify-self-start max-[760px]:w-full max-[760px]:justify-self-stretch"
                  type="button"
                  onClick={() =>
                    setConfigurationFields((current) => [
                      ...current,
                      { key: '', type: 'text', value: '' },
                    ])
                  }
                >
                  <PlusIcon size={14} aria-hidden="true" />
                  Ajouter une propriété
                </Button>
              </fieldset>
              {typeFormError && (
                <p className={`${errorClass} ${wideClass}`} role="alert">
                  {typeFormError}
                </p>
              )}
              {saveTypeMutation.isError && (
                <p className={`${errorClass} ${wideClass}`} role="alert">
                  {getErrorMessage(saveTypeMutation.error)}
                </p>
              )}
              <footer className={footerClass}>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => setEditingType(undefined)}
                >
                  Annuler
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  disabled={saveTypeMutation.isPending}
                >
                  {saveTypeMutation.isPending
                    ? 'Enregistrement…'
                    : editingType
                      ? 'Enregistrer'
                      : 'Créer le type'}
                </Button>
              </footer>
            </form>
          </Card>
        </div>
      )}

      {movingAsset && (
        <div className={overlayClass}>
          <Button
            variant="plain"
            className={backdropClass}
            type="button"
            aria-label="Fermer le déplacement"
            onClick={() => setMovingAsset(null)}
          />
          <Card
            as="section"
            className={compactDialogClass}
            role="dialog"
            aria-modal="true"
            aria-labelledby="manager-asset-location-title"
          >
            <header className={dialogHeaderClass}>
              <div>
                <span className={eyebrowClass}>{movingAsset.reference}</span>
                <h2 id="manager-asset-location-title" className="m-0 text-[17px]">
                  Déplacer l’équipement
                </h2>
              </div>
              <Button
                variant="icon"
                type="button"
                aria-label="Fermer"
                onClick={() => setMovingAsset(null)}
              >
                <CloseIcon size={18} aria-hidden="true" />
              </Button>
            </header>
            <form
              className={formClass}
              onSubmit={(event) => {
                event.preventDefault();
                assetLocationMutation.mutate({
                  id: movingAsset.id,
                  locationId: moveLocationId || null,
                });
              }}
            >
              <FormField className={`${fieldClass} ${wideClass}`} label="Localisation">
                <Select
                  
                  value={moveLocationId}
                  onChange={(event) => setMoveLocationId(event.target.value)}
                  disabled={moveLocationsQuery.isPending}
                >
                  <option value="">Libérer l’équipement (aucune localisation)</option>
                  {(moveLocationsQuery.data?.data ?? [])
                    .filter((location) => location.isActive)
                    .map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.name}
                      </option>
                    ))}
                </Select>
                {moveLocationsQuery.error && (
                  <small className={errorClass}>{getErrorMessage(moveLocationsQuery.error)}</small>
                )}
              </FormField>
              {assetLocationMutation.isError && (
                <p className={`${errorClass} ${wideClass}`} role="alert">
                  {getErrorMessage(assetLocationMutation.error)}
                </p>
              )}
              <footer className={footerClass}>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => setMovingAsset(null)}
                >
                  Annuler
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  disabled={assetLocationMutation.isPending || moveLocationsQuery.isPending}
                >
                  {assetLocationMutation.isPending ? 'Déplacement…' : 'Enregistrer'}
                </Button>
              </footer>
            </form>
          </Card>
        </div>
      )}

      {selectedAsset && (
        <div className={overlayClass}>
          <Button
            variant="plain"
            className={backdropClass}
            type="button"
            aria-label="Fermer les détails de l’équipement"
            onClick={() => setSelectedAsset(null)}
          />
          <Card
            as="section"
            className={compactDialogClass}
            role="dialog"
            aria-modal="true"
            aria-labelledby="manager-asset-details-title"
          >
            <header className={dialogHeaderClass}>
              <div>
                <span className={eyebrowClass}>{selectedAsset.reference}</span>
                <h2 id="manager-asset-details-title" className="m-0 text-[17px]">
                  {selectedAsset.name}
                </h2>
              </div>
              <Button
                variant="icon"
                type="button"
                aria-label="Fermer"
                onClick={() => setSelectedAsset(null)}
              >
                <CloseIcon size={18} aria-hidden="true" />
              </Button>
            </header>
            <dl className="m-0 grid gap-3 overflow-y-auto px-[22px] py-5">
              {[
                ['Type', getTypeName(assetTypeById.get(selectedAsset.assetTypeId))],
                ['Bien', selectedAsset.propertyId],
                ['Localisation', selectedAsset.locationId ?? 'Aucune'],
                ['Statut', ASSET_STATUS_LABELS[selectedAsset.status]],
                ['Numéro de série', selectedAsset.serialNumber ?? 'Non renseigné'],
                [
                  'Fabricant / modèle',
                  [selectedAsset.manufacturer, selectedAsset.model].filter(Boolean).join(' · ') ||
                    'Non renseigné',
                ],
                ['Description', selectedAsset.description ?? 'Aucune description'],
                [
                  'Garantie jusqu’au',
                  selectedAsset.warrantyEndDate?.slice(0, 10) ?? 'Non renseignée',
                ],
              ].map(([label, value]) => (
                <div
                  className="grid grid-cols-[minmax(110px,0.7fr)_1.3fr] gap-2.5 border-b border-[#e5e5e5] pb-2.5 text-xs dark:border-[#2e2e2e]"
                  key={label}
                >
                  <dt className="text-[#737373] dark:text-[#a3a3a3]">{label}</dt>
                  <dd className="m-0 [overflow-wrap:anywhere]">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      )}

      {selectedType && (
        <div className={overlayClass}>
          <Button
            variant="plain"
            className={backdropClass}
            type="button"
            aria-label="Fermer les détails du type"
            onClick={() => setSelectedType(null)}
          />
          <Card
            as="section"
            className={compactDialogClass}
            role="dialog"
            aria-modal="true"
            aria-labelledby="manager-asset-type-details-title"
          >
            <header className={dialogHeaderClass}>
              <div>
                <span className={eyebrowClass}>{selectedType.code}</span>
                <h2 id="manager-asset-type-details-title" className="m-0 text-[17px]">
                  {selectedType.label}
                </h2>
              </div>
              <Button
                variant="icon"
                type="button"
                aria-label="Fermer"
                onClick={() => setSelectedType(null)}
              >
                <CloseIcon size={18} aria-hidden="true" />
              </Button>
            </header>
            <div className="grid content-start gap-4 overflow-y-auto p-5 max-[760px]:p-3.5">
              <Card as="div" className="flex items-start justify-between gap-4 bg-[linear-gradient(135deg,#f4f4f4,#fff_75%)] p-4 max-[760px]:flex-col">
                <div>
                  <span className="text-[10px] font-[750] tracking-[0.08em] text-[#737373] uppercase dark:text-[#a3a3a3]">
                    Description
                  </span>
                  <p className="mt-1.5 mb-0 text-[13px] leading-[1.6] text-[#435249] dark:text-[#a3a3a3]">
                    {selectedType.description || 'Aucune description renseignée.'}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-[7px] rounded-full px-2.5 py-[7px] text-[11px] font-[750] ${
                    selectedType.isActive
                      ? 'bg-[#eeeeee] text-[#207346]'
                      : 'bg-[#f0f0f0] text-[#737373]'
                  }`}
                >
                  <span className="h-[7px] w-[7px] rounded-full bg-current" aria-hidden="true" />
                  {selectedType.isActive ? 'Actif' : 'Inactif'}
                </span>
              </Card>

              <Card as="section" className="grid gap-3.5 p-[17px] max-[760px]:p-[13px]" aria-labelledby="type-config-title">
                <header className="flex items-center gap-[11px]">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[#f0f0f0] text-[#111111] dark:bg-[#2a2a2a] dark:text-[#f4f4f4]">
                    <SettingsIcon size={17} aria-hidden="true" />
                  </span>
                  <div>
                    <h3
                      id="type-config-title"
                      className="m-0 text-sm text-[#171717] dark:text-[#f4f4f4]"
                    >
                      Configuration
                    </h3>
                    <small className="mt-[3px] block text-[10px] text-[#737373] dark:text-[#a3a3a3]">
                      {Object.keys(selectedType.configuration).length} propriété(s) définie(s)
                    </small>
                  </div>
                </header>
                {Object.entries(selectedType.configuration).length ? (
                  <div className="grid gap-2">
                    {Object.entries(selectedType.configuration).map(([key, value]) => (
                      <Card as="div" className="grid grid-cols-[30px_minmax(0,1fr)_auto] items-center gap-2.5 bg-[#fafafa] p-2.5 max-[760px]:grid-cols-[30px_minmax(0,1fr)]" key={key}>
                        <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[9px] bg-[#f0f0f0] text-[#111111] dark:bg-[#2a2a2a] dark:text-[#f4f4f4]">
                          {typeof value === 'boolean' ? (
                            <CheckIcon size={15} aria-hidden="true" />
                          ) : (
                            <SettingsIcon size={15} aria-hidden="true" />
                          )}
                        </span>
                        <div className="grid min-w-0 gap-[3px]">
                          <strong className="text-xs text-[#171717] dark:text-[#f4f4f4]">
                            {getConfigurationLabel(key)}
                          </strong>
                          <small className="overflow-hidden text-[10px] text-ellipsis text-[#737373] dark:text-[#a3a3a3]">
                            {key}
                          </small>
                        </div>
                        {typeof value === 'boolean' ? (
                          <span
                            className={`inline-flex items-center gap-[7px] text-[11px] font-[750] max-[760px]:col-start-2 ${
                              value ? 'text-[#207346]' : 'text-[#737373] dark:text-[#a3a3a3]'
                            }`}
                          >
                            <Input
                              className="m-0 h-[17px] w-[17px] accent-[#111111] dark:accent-[#f4f4f4]"
                              type="checkbox"
                              checked={value}
                              disabled
                              aria-label={`${getConfigurationLabel(key)} : ${value ? 'oui' : 'non'}`}
                            />
                            {value ? 'Oui' : 'Non'}
                          </span>
                        ) : (
                          <span className="max-w-[180px] rounded-lg bg-[#f2f2f2] px-[9px] py-1.5 text-right text-[11px] font-bold text-[#34463a] [overflow-wrap:anywhere] dark:bg-[#2a2a2a] dark:text-[#f4f4f4] max-[760px]:col-start-2">
                            {getConfigurationValue(key, value)}
                          </span>
                        )}
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="m-0 rounded-[10px] bg-[#f7f7f7] p-[13px] text-center text-xs text-[#737373] dark:bg-[#111111] dark:text-[#a3a3a3]">
                    Aucune propriété de configuration définie.
                  </p>
                )}
              </Card>
            </div>
          </Card>
        </div>
      )}
    </Card>
  );
}

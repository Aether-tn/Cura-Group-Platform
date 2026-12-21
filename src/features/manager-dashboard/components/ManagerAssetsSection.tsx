import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Archive,
  Boxes,
  Check,
  Eye,
  MapPin,
  Pencil,
  Plus,
  Search,
  Settings2,
  X,
} from 'lucide-react';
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
import { propertiesApi } from '@/services/properties.api';
import { ApiError } from '@/lib/http';
import { useAuthStore } from '@/app/store';
import FormField from '@/components/ui/FormField';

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
    <section className="manager-dashboard__panel manager-assets" id="manager-assets">
      <div className="manager-dashboard__section-heading">
        <div>
          <span className="manager-dashboard__eyebrow">Inventaire du tenant</span>
          <h2>Équipements</h2>
        </div>
        <Boxes size={20} aria-hidden="true" />
      </div>

      <div className="manager-assets__tabs" role="tablist" aria-label="Gestion des équipements">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'equipment'}
          onClick={() => setActiveTab('equipment')}
        >
          Équipements
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'types'}
          onClick={() => setActiveTab('types')}
        >
          Types d’équipement
        </button>
      </div>

      {actionError && (
        <p className="manager-assets__error" role="alert">
          {getErrorMessage(actionError)}
        </p>
      )}

      {activeTab === 'equipment' ? (
        <div role="tabpanel" className="manager-assets__panel">
          <div className="manager-assets__toolbar">
            <form className="manager-assets__search" onSubmit={submitSearch}>
              <FormField label="Rechercher un équipement">
                <input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Nom, référence ou numéro de série"
                />
              </FormField>
              <button type="submit" aria-label="Rechercher">
                <Search size={16} aria-hidden="true" />
              </button>
            </form>
            <label className="manager-assets__archived">
              <input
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
            <button className="manager-work-orders__create" type="button" onClick={openCreateAsset}>
              <Plus size={16} aria-hidden="true" />
              Ajouter un équipement
            </button>
          </div>

          <form className="manager-assets__lookup" onSubmit={submitAssetLookup}>
            <FormField label="Lire par référence">
              <input
                value={lookupReference}
                onChange={(event) => setLookupReference(event.target.value)}
                placeholder="Ex. POMPE-001"
              />
            </FormField>
            <button type="submit" disabled={assetLookupMutation.isPending}>
              Rechercher
            </button>
          </form>

          {assetsQuery.isPending ? (
            <p className="manager-dashboard__empty-state" role="status">
              Chargement des équipements…
            </p>
          ) : assetsQuery.isError ? (
            <p className="manager-assets__error" role="alert">
              {getErrorMessage(assetsQuery.error)}
            </p>
          ) : assets.length === 0 ? (
            <p className="manager-dashboard__empty-state">
              Aucun équipement à afficher. Ajoutez votre premier équipement.
            </p>
          ) : (
            <div className="manager-assets__list">
              {assets.map((asset) => (
                <article className="manager-assets__item" key={asset.id}>
                  <div className="manager-assets__identity">
                    <strong>{asset.name}</strong>
                    <small>
                      {asset.reference} · {getTypeName(assetTypeById.get(asset.assetTypeId))}
                    </small>
                    <small>
                      {properties.find((property) => property.id === asset.propertyId)?.name ??
                        `Bien ${asset.propertyId.slice(0, 8)}`}
                      {asset.locationId ? ` · ${asset.locationId}` : ''}
                    </small>
                  </div>
                  <span
                    className={`manager-assets__status manager-assets__status--${asset.status.toLowerCase()}`}
                  >
                    {ASSET_STATUS_LABELS[asset.status]}
                  </span>
                  <span className={`manager-assets__active ${asset.isActive ? 'is-active' : ''}`}>
                    {asset.isActive ? 'Actif' : 'Inactif'}
                    {asset.archivedAt ? ' · Archivé' : ''}
                  </span>
                  <div className="manager-assets__actions">
                    <button
                      type="button"
                      onClick={() => assetDetailsMutation.mutate(asset)}
                      disabled={assetDetailsMutation.isPending}
                    >
                      <Eye size={14} aria-hidden="true" />
                      Voir
                    </button>
                    {!asset.archivedAt && (
                      <>
                        <button type="button" onClick={() => openEditAsset(asset)}>
                          <Pencil size={14} aria-hidden="true" />
                          Modifier
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMovingAsset(asset);
                            setMoveLocationId(asset.locationId ?? '');
                          }}
                        >
                          <MapPin size={14} aria-hidden="true" />
                          Déplacer
                        </button>
                        <select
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
                        </select>
                        <button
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
                        </button>
                        <button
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
                        </button>
                        <button
                          className="manager-assets__danger"
                          type="button"
                          disabled={archiveAssetMutation.isPending}
                          onClick={() => archiveAsset(asset)}
                        >
                          <Archive size={14} aria-hidden="true" />
                          Archiver
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
          {assetPagination && assetPagination.totalPages > 1 && (
            <div className="manager-assets__pagination" aria-label="Pagination des équipements">
              <button
                type="button"
                disabled={assetPage <= 1}
                onClick={() => setAssetPage((page) => page - 1)}
              >
                Précédent
              </button>
              <span>
                Page {assetPagination.page} sur {assetPagination.totalPages}
              </span>
              <button
                type="button"
                disabled={assetPage >= assetPagination.totalPages}
                onClick={() => setAssetPage((page) => page + 1)}
              >
                Suivant
              </button>
            </div>
          )}
        </div>
      ) : (
        <div role="tabpanel" className="manager-assets__panel">
          <div className="manager-assets__toolbar">
            <label className="manager-assets__archived">
              <input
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
            <button className="manager-work-orders__create" type="button" onClick={openCreateType}>
              <Plus size={16} aria-hidden="true" />
              Créer un type
            </button>
          </div>
          <form className="manager-assets__lookup" onSubmit={submitTypeLookup}>
            <FormField label="Lire par code">
              <input
                value={lookupCode}
                onChange={(event) => setLookupCode(event.target.value.toUpperCase())}
                placeholder="Ex. PUMP"
              />
            </FormField>
            <button type="submit" disabled={typeLookupMutation.isPending}>
              Rechercher
            </button>
          </form>
          {typesQuery.isPending ? (
            <p className="manager-dashboard__empty-state" role="status">
              Chargement des types…
            </p>
          ) : typesQuery.isError ? (
            <p className="manager-assets__error" role="alert">
              {getErrorMessage(typesQuery.error)}
            </p>
          ) : assetTypes.length === 0 ? (
            <p className="manager-dashboard__empty-state">Aucun type d’équipement à afficher.</p>
          ) : (
            <div className="manager-assets__list">
              {assetTypes.map((type) => (
                <article className="manager-assets__item" key={type.id}>
                  <div className="manager-assets__identity">
                    <strong>{type.label}</strong>
                    <small>{type.code}</small>
                    <small>{type.description || 'Aucune description'}</small>
                  </div>
                  <span className={`manager-assets__active ${type.isActive ? 'is-active' : ''}`}>
                    {type.isActive ? 'Actif' : 'Inactif'}
                    {type.archivedAt ? ' · Archivé' : ''}
                  </span>
                  <div className="manager-assets__actions">
                    <button
                      type="button"
                      onClick={() => typeDetailsMutation.mutate(type)}
                      disabled={typeDetailsMutation.isPending}
                    >
                      <Eye size={14} aria-hidden="true" />
                      Voir
                    </button>
                    {!type.archivedAt && type.tenantId === tenantId && (
                      <>
                        <button type="button" onClick={() => openEditType(type)}>
                          <Pencil size={14} aria-hidden="true" />
                          Modifier
                        </button>
                        <button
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
                        </button>
                        <button
                          className="manager-assets__danger"
                          type="button"
                          disabled={archiveTypeMutation.isPending}
                          onClick={() => archiveType(type)}
                        >
                          <Archive size={14} aria-hidden="true" />
                          Archiver
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
          {typePagination && typePagination.totalPages > 1 && (
            <div className="manager-assets__pagination" aria-label="Pagination des types">
              <button
                type="button"
                disabled={typePage <= 1}
                onClick={() => setTypePage((page) => page - 1)}
              >
                Précédent
              </button>
              <span>
                Page {typePagination.page} sur {typePagination.totalPages}
              </span>
              <button
                type="button"
                disabled={typePage >= typePagination.totalPages}
                onClick={() => setTypePage((page) => page + 1)}
              >
                Suivant
              </button>
            </div>
          )}
        </div>
      )}

      {editingAsset !== undefined && (
        <div className="manager-assets__overlay">
          <button
            className="manager-assets__backdrop"
            type="button"
            aria-label="Fermer le formulaire équipement"
            onClick={() => setEditingAsset(undefined)}
          />
          <section
            className="manager-assets__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manager-asset-form-title"
          >
            <header>
              <div>
                <span className="manager-dashboard__eyebrow">Inventaire</span>
                <h2 id="manager-asset-form-title">
                  {editingAsset ? 'Modifier un équipement' : 'Ajouter un équipement'}
                </h2>
              </div>
              <button type="button" aria-label="Fermer" onClick={() => setEditingAsset(undefined)}>
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <form className="manager-assets__form" onSubmit={submitAsset}>
              <FormField label="Bien immobilier">
                <select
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
                </select>
              </FormField>
              <FormField label="Type d’équipement">
                <select name="assetTypeId" required defaultValue={editingAsset?.assetTypeId ?? ''}>
                  <option value="">Sélectionner un type</option>
                  {assetTypes
                    .filter((type) => type.isActive && !type.archivedAt)
                    .map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.label} ({type.code})
                      </option>
                    ))}
                </select>
                {typesQuery.isError && (
                  <small className="manager-assets__error">
                    {getErrorMessage(typesQuery.error)}
                  </small>
                )}
              </FormField>
              <FormField label="Localisation (facultative)">
                <select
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
                </select>
                {locationsQuery.isError && (
                  <small className="manager-assets__error">
                    {getErrorMessage(locationsQuery.error)}
                  </small>
                )}
              </FormField>
              <FormField label="Référence">
                <input
                  name="reference"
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
              <FormField label="Nom">
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={150}
                  defaultValue={editingAsset?.name ?? ''}
                />
              </FormField>
              <FormField label="Numéro de série">
                <input
                  name="serialNumber"
                  maxLength={100}
                  defaultValue={editingAsset?.serialNumber ?? ''}
                />
              </FormField>
              <FormField label="Fabricant">
                <input
                  name="manufacturer"
                  maxLength={150}
                  defaultValue={editingAsset?.manufacturer ?? ''}
                />
              </FormField>
              <FormField label="Modèle">
                <input name="model" maxLength={150} defaultValue={editingAsset?.model ?? ''} />
              </FormField>
              <FormField label="Date d’achat">
                <input
                  name="purchaseDate"
                  type="date"
                  defaultValue={editingAsset?.purchaseDate?.slice(0, 10) ?? ''}
                />
              </FormField>
              <FormField label="Fin de garantie">
                <input
                  name="warrantyEndDate"
                  type="date"
                  defaultValue={editingAsset?.warrantyEndDate?.slice(0, 10) ?? ''}
                />
              </FormField>
              <FormField className="manager-assets__wide" label="Description">
                <textarea
                  name="description"
                  maxLength={1000}
                  rows={3}
                  defaultValue={editingAsset?.description ?? ''}
                />
              </FormField>
              {formError && (
                <p className="manager-assets__error manager-assets__wide" role="alert">
                  {formError}
                </p>
              )}
              {saveAssetMutation.isError && (
                <p className="manager-assets__error manager-assets__wide" role="alert">
                  {getErrorMessage(saveAssetMutation.error)}
                </p>
              )}
              {propertiesQuery.isError && (
                <p className="manager-assets__error manager-assets__wide" role="alert">
                  {getErrorMessage(propertiesQuery.error)}
                </p>
              )}
              <footer>
                <button
                  className="manager-workflow__secondary"
                  type="button"
                  onClick={() => setEditingAsset(undefined)}
                >
                  Annuler
                </button>
                <button
                  className="manager-workflow__primary"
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
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {editingType !== undefined && (
        <div className="manager-assets__overlay">
          <button
            className="manager-assets__backdrop"
            type="button"
            aria-label="Fermer le formulaire type"
            onClick={() => setEditingType(undefined)}
          />
          <section
            className="manager-assets__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manager-asset-type-form-title"
          >
            <header>
              <div>
                <span className="manager-dashboard__eyebrow">Référentiel</span>
                <h2 id="manager-asset-type-form-title">
                  {editingType ? 'Modifier un type' : 'Créer un type d’équipement'}
                </h2>
              </div>
              <button type="button" aria-label="Fermer" onClick={() => setEditingType(undefined)}>
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <form className="manager-assets__form" onSubmit={submitType}>
              <FormField label="Code">
                <input
                  name="code"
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
              <FormField label="Libellé">
                <input
                  name="label"
                  required
                  minLength={2}
                  maxLength={100}
                  defaultValue={editingType?.label ?? ''}
                />
              </FormField>
              <FormField className="manager-assets__wide" label="Description">
                <textarea
                  name="description"
                  maxLength={500}
                  rows={3}
                  defaultValue={editingType?.description ?? ''}
                />
              </FormField>
              <fieldset className="manager-assets__config manager-assets__wide">
                <legend>Configuration</legend>
                <p>
                  Ajoutez les propriétés utiles à ce type. Choisissez « Oui / non » pour afficher
                  une case à cocher.
                </p>
                {configurationFields.map((field, index) => (
                  <div className="manager-assets__config-row" key={`${index}-${field.key}`}>
                    <FormField label="Nom de la propriété">
                      <input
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
                    <FormField label="Type">
                      <select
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
                      </select>
                    </FormField>
                    <FormField label="Valeur">
                      {field.type === 'boolean' ? (
                        <span className="manager-assets__boolean">
                          <input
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
                        <textarea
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
                        <input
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
                    <button
                      className="manager-assets__remove-config"
                      type="button"
                      aria-label={`Supprimer la propriété ${field.key || index + 1}`}
                      onClick={() =>
                        setConfigurationFields((current) =>
                          current.filter((_, itemIndex) => itemIndex !== index)
                        )
                      }
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </div>
                ))}
                <button
                  className="manager-assets__add-config"
                  type="button"
                  onClick={() =>
                    setConfigurationFields((current) => [
                      ...current,
                      { key: '', type: 'text', value: '' },
                    ])
                  }
                >
                  <Plus size={14} aria-hidden="true" />
                  Ajouter une propriété
                </button>
              </fieldset>
              {typeFormError && (
                <p className="manager-assets__error manager-assets__wide" role="alert">
                  {typeFormError}
                </p>
              )}
              {saveTypeMutation.isError && (
                <p className="manager-assets__error manager-assets__wide" role="alert">
                  {getErrorMessage(saveTypeMutation.error)}
                </p>
              )}
              <footer>
                <button
                  className="manager-workflow__secondary"
                  type="button"
                  onClick={() => setEditingType(undefined)}
                >
                  Annuler
                </button>
                <button
                  className="manager-workflow__primary"
                  type="submit"
                  disabled={saveTypeMutation.isPending}
                >
                  {saveTypeMutation.isPending
                    ? 'Enregistrement…'
                    : editingType
                      ? 'Enregistrer'
                      : 'Créer le type'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {movingAsset && (
        <div className="manager-assets__overlay">
          <button
            className="manager-assets__backdrop"
            type="button"
            aria-label="Fermer le déplacement"
            onClick={() => setMovingAsset(null)}
          />
          <section
            className="manager-assets__dialog manager-assets__dialog--compact"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manager-asset-location-title"
          >
            <header>
              <div>
                <span className="manager-dashboard__eyebrow">{movingAsset.reference}</span>
                <h2 id="manager-asset-location-title">Déplacer l’équipement</h2>
              </div>
              <button type="button" aria-label="Fermer" onClick={() => setMovingAsset(null)}>
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <form
              className="manager-assets__form"
              onSubmit={(event) => {
                event.preventDefault();
                assetLocationMutation.mutate({
                  id: movingAsset.id,
                  locationId: moveLocationId || null,
                });
              }}
            >
              <FormField className="manager-assets__wide" label="Localisation">
                <select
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
                </select>
                {moveLocationsQuery.error && (
                  <small className="manager-assets__error">
                    {getErrorMessage(moveLocationsQuery.error)}
                  </small>
                )}
              </FormField>
              {assetLocationMutation.isError && (
                <p className="manager-assets__error manager-assets__wide" role="alert">
                  {getErrorMessage(assetLocationMutation.error)}
                </p>
              )}
              <footer>
                <button
                  className="manager-workflow__secondary"
                  type="button"
                  onClick={() => setMovingAsset(null)}
                >
                  Annuler
                </button>
                <button
                  className="manager-workflow__primary"
                  type="submit"
                  disabled={assetLocationMutation.isPending || moveLocationsQuery.isPending}
                >
                  {assetLocationMutation.isPending ? 'Déplacement…' : 'Enregistrer'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {selectedAsset && (
        <div className="manager-assets__overlay">
          <button
            className="manager-assets__backdrop"
            type="button"
            aria-label="Fermer les détails de l’équipement"
            onClick={() => setSelectedAsset(null)}
          />
          <section
            className="manager-assets__dialog manager-assets__dialog--compact"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manager-asset-details-title"
          >
            <header>
              <div>
                <span className="manager-dashboard__eyebrow">{selectedAsset.reference}</span>
                <h2 id="manager-asset-details-title">{selectedAsset.name}</h2>
              </div>
              <button type="button" aria-label="Fermer" onClick={() => setSelectedAsset(null)}>
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <dl className="manager-assets__details">
              <div>
                <dt>Type</dt>
                <dd>{getTypeName(assetTypeById.get(selectedAsset.assetTypeId))}</dd>
              </div>
              <div>
                <dt>Bien</dt>
                <dd>{selectedAsset.propertyId}</dd>
              </div>
              <div>
                <dt>Localisation</dt>
                <dd>{selectedAsset.locationId ?? 'Aucune'}</dd>
              </div>
              <div>
                <dt>Statut</dt>
                <dd>{ASSET_STATUS_LABELS[selectedAsset.status]}</dd>
              </div>
              <div>
                <dt>Numéro de série</dt>
                <dd>{selectedAsset.serialNumber ?? 'Non renseigné'}</dd>
              </div>
              <div>
                <dt>Fabricant / modèle</dt>
                <dd>
                  {[selectedAsset.manufacturer, selectedAsset.model].filter(Boolean).join(' · ') ||
                    'Non renseigné'}
                </dd>
              </div>
              <div>
                <dt>Description</dt>
                <dd>{selectedAsset.description ?? 'Aucune description'}</dd>
              </div>
              <div>
                <dt>Garantie jusqu’au</dt>
                <dd>{selectedAsset.warrantyEndDate?.slice(0, 10) ?? 'Non renseignée'}</dd>
              </div>
            </dl>
          </section>
        </div>
      )}

      {selectedType && (
        <div className="manager-assets__overlay">
          <button
            className="manager-assets__backdrop"
            type="button"
            aria-label="Fermer les détails du type"
            onClick={() => setSelectedType(null)}
          />
          <section
            className="manager-assets__dialog manager-assets__dialog--compact"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manager-asset-type-details-title"
          >
            <header>
              <div>
                <span className="manager-dashboard__eyebrow">{selectedType.code}</span>
                <h2 id="manager-asset-type-details-title">{selectedType.label}</h2>
              </div>
              <button type="button" aria-label="Fermer" onClick={() => setSelectedType(null)}>
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <div className="manager-assets__type-details">
              <div className="manager-assets__type-overview">
                <div>
                  <span className="manager-assets__detail-label">Description</span>
                  <p>{selectedType.description || 'Aucune description renseignée.'}</p>
                </div>
                <span
                  className={`manager-assets__type-status ${
                    selectedType.isActive ? 'is-active' : ''
                  }`}
                >
                  <span aria-hidden="true" />
                  {selectedType.isActive ? 'Actif' : 'Inactif'}
                </span>
              </div>

              <section
                className="manager-assets__configuration"
                aria-labelledby="type-config-title"
              >
                <header>
                  <span className="manager-assets__configuration-icon">
                    <Settings2 size={17} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 id="type-config-title">Configuration</h3>
                    <small>
                      {Object.keys(selectedType.configuration).length} propriété(s) définie(s)
                    </small>
                  </div>
                </header>
                {Object.entries(selectedType.configuration).length ? (
                  <div className="manager-assets__configuration-list">
                    {Object.entries(selectedType.configuration).map(([key, value]) => (
                      <div className="manager-assets__configuration-item" key={key}>
                        <span className="manager-assets__configuration-item-icon">
                          {typeof value === 'boolean' ? (
                            <Check size={15} aria-hidden="true" />
                          ) : (
                            <Settings2 size={15} aria-hidden="true" />
                          )}
                        </span>
                        <div className="manager-assets__configuration-copy">
                          <strong>{getConfigurationLabel(key)}</strong>
                          <small>{key}</small>
                        </div>
                        {typeof value === 'boolean' ? (
                          <span
                            className={`manager-assets__boolean-value ${value ? 'is-true' : ''}`}
                          >
                            <input
                              type="checkbox"
                              checked={value}
                              disabled
                              aria-label={`${getConfigurationLabel(key)} : ${value ? 'oui' : 'non'}`}
                            />
                            {value ? 'Oui' : 'Non'}
                          </span>
                        ) : (
                          <span className="manager-assets__configuration-value">
                            {getConfigurationValue(key, value)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="manager-assets__configuration-empty">
                    Aucune propriété de configuration définie.
                  </p>
                )}
              </section>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

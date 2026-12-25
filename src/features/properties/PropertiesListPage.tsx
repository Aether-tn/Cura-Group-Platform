import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  propertiesApi,
  type ActiveProperty,
  type CreatePropertyInput,
  type UpdatePropertyInput,
} from '@/services/properties.api';
import { AddressIcon, EditIcon, PlusIcon, RetryIcon, TrashIcon, CloseIcon, PropertyIcon } from '@/components/ui/icons';
import { toast } from 'sonner';
import { ApiError } from '@/lib/http';
import PropertyLocationsSection from './components/PropertyLocationsSection';
import FormField from '@/components/ui/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return 'Une erreur est survenue. Veuillez réessayer.';
}

export default function PropertiesListPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);
  const [editingProperty, setEditingProperty] = useState<ActiveProperty | 'create' | null>(null);

  function openPropertyLocations(property: ActiveProperty) {
    setEditingProperty(property);
    requestAnimationFrame(() => {
      document
        .getElementById('property-locations')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  const propertiesQuery = useQuery({
    queryKey: ['properties', page, search, includeArchived],
    queryFn: () =>
      propertiesApi.list({
        page,
        limit: 20,
        sort: 'reference:asc',
        search: search.trim() || undefined,
        includeArchived,
      }),
  });
  const typesQuery = useQuery({
    queryKey: ['property-types'],
    queryFn: () => propertiesApi.listTypes({ page: 1, limit: 100, isActive: true }),
  });

  const saveMutation = useMutation({
    mutationFn: async (input: CreatePropertyInput | UpdatePropertyInput) => {
      if (editingProperty && editingProperty !== 'create') {
        return {
          property: await propertiesApi.update(editingProperty.id, input),
          created: false as const,
          geocoded: false,
        };
      }

      const created = await propertiesApi.create(input as CreatePropertyInput);
      if (!created.address?.trim()) {
        return { property: created, created: true, geocoded: false };
      }

      try {
        const geocoded = await propertiesApi.geocodeProperty(created.id);
        return {
          property: {
            ...created,
            latitude: geocoded.latitude,
            longitude: geocoded.longitude,
          },
          created: true,
          geocoded: true,
        };
      } catch (geocodeError) {
        return { property: created, created: true, geocoded: false, geocodeError };
      }
    },
    onSuccess: async ({ property, created, geocoded, geocodeError }) => {
      if (created) {
        toast.success(
          geocoded
            ? `Bien créé et géocodé : ${property.latitude}, ${property.longitude}`
            : 'Bien créé.'
        );
        if (geocodeError) {
          toast.error(
            geocodeError instanceof Error
              ? geocodeError.message
              : "Le bien a été créé, mais le géocodage a échoué."
          );
        }
        setEditingProperty(property);
      } else {
        toast.success('Bien mis à jour.');
        setEditingProperty(null);
      }
      await queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });
  const archiveMutation = useMutation({
    mutationFn: (id: string) => propertiesApi.archive(id),
    onSuccess: async () => {
      toast.success('Bien archivé.');
      await queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });
  const activateMutation = useMutation({
    mutationFn: (id: string) => propertiesApi.activate(id),
    onSuccess: async () => {
      toast.success('Bien restauré.');
      await queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });
  const geocodePropertyMutation = useMutation({
    mutationFn: (id: string) => propertiesApi.geocodeProperty(id),
    onSuccess: async (geocodedProperty) => {
      toast.success(`Bien géocodé : ${geocodedProperty.latitude}, ${geocodedProperty.longitude}`);
      setEditingProperty((current) =>
        current && current !== 'create' && current.id === geocodedProperty.id
          ? {
              ...current,
              latitude: geocodedProperty.latitude,
              longitude: geocodedProperty.longitude,
            }
          : current
      );
      await queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });

  function submitProperty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    const propertyTypeId = String(form.get('propertyTypeId') ?? '');

    if (editingProperty === 'create') {
      const input: CreatePropertyInput = {
        reference: String(form.get('reference') ?? '')
          .trim()
          .toUpperCase(),
        name,
        propertyTypeId,
        description: String(form.get('description') ?? '').trim() || undefined,
        address: String(form.get('address') ?? '').trim() || undefined,
        isActive: true,
      };
      const latitude = String(form.get('latitude') ?? '').trim();
      const longitude = String(form.get('longitude') ?? '').trim();
      if (latitude) input.latitude = Number(latitude);
      if (longitude) input.longitude = Number(longitude);
      saveMutation.mutate(input);
      return;
    }

    if (editingProperty) {
      const input: UpdatePropertyInput = {
        name,
        propertyTypeId,
        description: String(form.get('description') ?? '').trim() || null,
        address: String(form.get('address') ?? '').trim() || null,
        latitude: String(form.get('latitude') ?? '').trim() ? Number(form.get('latitude')) : null,
        longitude: String(form.get('longitude') ?? '').trim()
          ? Number(form.get('longitude'))
          : null,
      };
      saveMutation.mutate(input);
    }
  }

  const properties = propertiesQuery.data?.data ?? [];
  const propertyTypes = typesQuery.data?.data ?? [];
  const pagination = propertiesQuery.data?.meta?.pagination;
  const mutationError =
    saveMutation.error ??
    archiveMutation.error ??
    activateMutation.error ??
    geocodePropertyMutation.error;

  return (
    <section className="mx-auto w-full max-w-5xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Gestion immobilière
          </span>
          <h1 className="mt-1 text-2xl font-semibold">Biens</h1>
        </div>
        <Button
          type="button"
          variant="primary"
          onClick={() => setEditingProperty('create')}
        >
          <PlusIcon size={16} aria-hidden="true" />
          Ajouter un bien
        </Button>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          className="w-full sm:w-auto sm:min-w-64"
          type="search"
          value={search}
          placeholder="Rechercher un bien"
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <label className="inline-flex items-center gap-2 text-sm">
          <Input
            type="checkbox"
            checked={includeArchived}
            onChange={(event) => {
              setIncludeArchived(event.target.checked);
              setPage(1);
            }}
          />
          Afficher les biens archivés
        </label>
      </div>

      {mutationError && (
        <p className="mb-3 text-sm text-destructive" role="alert">
          {getErrorMessage(mutationError)}
        </p>
      )}
      {propertiesQuery.isPending ? (
        <p className="rounded-lg border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
          Chargement des biens…
        </p>
      ) : propertiesQuery.isError ? (
        <p className="text-sm text-destructive" role="alert">
          {getErrorMessage(propertiesQuery.error)}
        </p>
      ) : properties.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
          Aucun bien trouvé.
        </p>
      ) : (
        <div className="grid gap-3">
          {properties.map((property) => (
            <Card as="article" key={property.id} className="grid min-h-20 grid-cols-[40px_minmax(0,1fr)] items-start gap-x-3 gap-y-3 p-4 sm:grid-cols-[40px_minmax(0,1fr)_auto] sm:items-center">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary sm:row-start-1">
                <PropertyIcon size={18} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block truncate text-sm">{property.name}</strong>
                <small className="block break-words text-muted-foreground">
                  {property.reference}
                </small>
                {property.address && (
                  <small className="block break-words text-muted-foreground">
                    {property.address}
                  </small>
                )}
                {property.archivedAt && (
                  <small className="block text-muted-foreground">Archivé</small>
                )}
              </span>
              <div className="col-span-2 flex flex-wrap justify-end gap-2 sm:col-span-1 sm:col-start-3 sm:row-start-1">
                <Button
                  type="button"
                  variant="secondary" size="sm"
                  onClick={() => setEditingProperty(property)}
                >
                  <EditIcon size={14} aria-hidden="true" />
                  Modifier
                </Button>
                <Button
                  type="button"
                  variant="secondary" size="sm"
                  onClick={() => openPropertyLocations(property)}
                >
                  <PropertyIcon size={14} aria-hidden="true" />
                  Localisations
                </Button>
                <Button
                  type="button"
                  variant="secondary" size="sm"
                  disabled={geocodePropertyMutation.isPending}
                  onClick={() => geocodePropertyMutation.mutate(property.id)}
                >
                  <AddressIcon size={14} aria-hidden="true" />
                  Géocoder
                </Button>
                {property.archivedAt ? (
                  <Button
                    type="button"
                    variant="secondary" size="sm"
                    disabled={activateMutation.isPending}
                    onClick={() => activateMutation.mutate(property.id)}
                  >
                    <RetryIcon size={14} aria-hidden="true" />
                    Restaurer
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="danger" size="sm"
                    disabled={archiveMutation.isPending}
                    onClick={() => {
                      if (window.confirm(`Archiver le bien « ${property.name} » ?`)) {
                        archiveMutation.mutate(property.id);
                      }
                    }}
                  >
                    <TrashIcon size={14} aria-hidden="true" />
                    Archiver
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <Button
            type="button"
            variant="secondary" size="sm"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Précédent
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} sur {pagination.totalPages}
          </span>
          <Button
            type="button"
            variant="secondary" size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Suivant
          </Button>
        </div>
      )}

      {editingProperty && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 p-2 sm:p-4">
          <Card as="section" role="dialog" aria-modal="true" aria-labelledby="property-form-title" className="max-h-[94vh] w-full max-w-xl overflow-y-auto p-3 sm:max-h-[90vh] sm:p-5">
            <header className="mb-4 flex items-center justify-between">
              <h2 id="property-form-title" className="text-lg font-semibold">
                {editingProperty === 'create' ? 'Ajouter un bien' : 'Modifier le bien'}
              </h2>
              <Button
                type="button"
                aria-label="Fermer"
                variant="icon"
                onClick={() => setEditingProperty(null)}
              >
                <CloseIcon size={17} aria-hidden="true" />
              </Button>
            </header>
            <form
              key={
                editingProperty === 'create'
                  ? 'create'
                  : `${editingProperty.id}-${editingProperty.latitude ?? ''}-${editingProperty.longitude ?? ''}`
              }
              className="grid gap-3"
              onSubmit={submitProperty}
            >
              {editingProperty === 'create' && (
                <FormField className="grid gap-1 text-sm font-medium" label="Référence">
                  <Input name="reference"
                    required
                    minLength={2}
                    maxLength={50}
                    
                  />
                </FormField>
              )}
              <FormField className="grid gap-1 text-sm font-medium" label="Nom">
                <Input name="name"
                  required
                  minLength={2}
                  maxLength={150}
                  defaultValue={editingProperty === 'create' ? '' : editingProperty.name}
                  
                />
              </FormField>
              <FormField className="grid gap-1 text-sm font-medium" label="Type de bien">
                <Select name="propertyTypeId"
                  required
                  defaultValue={editingProperty === 'create' ? '' : editingProperty.propertyTypeId}
                  
                  disabled={typesQuery.isPending}
                >
                  <option value="">Sélectionner un type</option>
                  {propertyTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.label}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField className="grid gap-1 text-sm font-medium" label="Adresse">
                <Input name="address"
                  maxLength={500}
                  defaultValue={editingProperty === 'create' ? '' : (editingProperty.address ?? '')}
                  
                />
              </FormField>
              <FormField className="grid gap-1 text-sm font-medium" label="Description">
                <Textarea
                  name="description"
                  maxLength={500}
                  rows={3}
                  defaultValue={
                    editingProperty === 'create' ? '' : (editingProperty.description ?? '')
                  }
                  
                />
              </FormField>
              {editingProperty === 'create' && (
                <p className="text-xs text-muted-foreground">
                  Si une adresse est renseignée, le bien sera géocodé automatiquement après
                  l’enregistrement. Vous pourrez ensuite ajouter des localisations et prévisualiser
                  leur géocodage.
                </p>
              )}
              <div className="grid grid-cols-2 gap-3">
                <FormField className="grid gap-1 text-sm font-medium" label="Latitude">
                  <Input name="latitude"
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    defaultValue={
                      editingProperty === 'create' ? '' : (editingProperty.latitude ?? '')
                    }
                    
                  />
                </FormField>
                <FormField className="grid gap-1 text-sm font-medium" label="Longitude">
                  <Input name="longitude"
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    defaultValue={
                      editingProperty === 'create' ? '' : (editingProperty.longitude ?? '')
                    }
                    
                  />
                </FormField>
              </div>
              <footer className="mt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setEditingProperty(null)}
                >
                  Annuler
                </Button>
                {editingProperty !== 'create' && (
                  <Button
                    type="button"
                    disabled={geocodePropertyMutation.isPending}
                    variant="secondary"
                    onClick={() => geocodePropertyMutation.mutate(editingProperty.id)}
                  >
                    <AddressIcon size={15} aria-hidden="true" />
                    Géocoder le bien
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={saveMutation.isPending}
                  variant="primary"
                >
                  {saveMutation.isPending ? 'Enregistrement…' : 'Enregistrer'}
                </Button>
              </footer>
            </form>
            {editingProperty !== 'create' && (
              <div id="property-locations" className="mt-4">
                <PropertyLocationsSection propertyId={editingProperty.id} />
              </div>
            )}
          </Card>
        </div>
      )}
    </section>
  );
}

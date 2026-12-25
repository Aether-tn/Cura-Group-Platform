import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  propertiesApi,
  type CreatePropertyLocationInput,
  type PropertyLocation,
  type UpdatePropertyLocationInput,
} from '@/services/properties.api';
import { PlusIcon, RetryIcon, TrashIcon, CloseIcon, AddressIcon } from '@/components/ui/icons';
import { toast } from 'sonner';
import { ApiError } from '@/lib/http';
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

export default function PropertyLocationsSection({ propertyId }: { propertyId: string }) {
  const queryClient = useQueryClient();
  const [includeArchived, setIncludeArchived] = useState(true);
  const [editingLocation, setEditingLocation] = useState<PropertyLocation | 'create' | null>(null);
  const locationsQuery = useQuery({
    queryKey: ['property-locations', propertyId, includeArchived],
    queryFn: () => propertiesApi.listLocationsWithArchived(propertyId, includeArchived),
  });
  const locations = locationsQuery.data?.data ?? [];
  const orderedLocations = useMemo(() => {
    const byParent = new Map<string | null, PropertyLocation[]>();
    for (const location of locations) {
      const parentId = location.parentId ?? null;
      byParent.set(parentId, [...(byParent.get(parentId) ?? []), location]);
    }

    const ordered: Array<PropertyLocation & { depth: number }> = [];
    const visit = (parentId: string | null, depth: number) => {
      for (const location of byParent.get(parentId) ?? []) {
        ordered.push({ ...location, depth });
        visit(location.id, depth + 1);
      }
    };
    visit(null, 0);
    for (const location of locations) {
      if (!ordered.some((orderedLocation) => orderedLocation.id === location.id)) {
        ordered.push({ ...location, depth: 0 });
      }
    }
    return ordered;
  }, [locations]);

  const saveMutation = useMutation({
    mutationFn: async (input: CreatePropertyLocationInput | UpdatePropertyLocationInput) => {
      if (editingLocation && editingLocation !== 'create') {
        return {
          location: await propertiesApi.updateLocation(editingLocation.id, input),
          created: false,
        };
      }
      return {
        location: await propertiesApi.createLocation(
          propertyId,
          input as CreatePropertyLocationInput
        ),
        created: true,
      };
    },
    onSuccess: async ({ location, created }) => {
      toast.success(created ? 'Localisation créée.' : 'Localisation mise à jour.');
      setEditingLocation(null);
      await queryClient.invalidateQueries({ queryKey: ['property-locations', propertyId] });
      geocodeMutation.mutate(location.id);
    },
  });
  const archiveMutation = useMutation({
    mutationFn: propertiesApi.archiveLocation,
    onSuccess: async () => {
      toast.success('Localisation archivée.');
      await queryClient.invalidateQueries({ queryKey: ['property-locations', propertyId] });
    },
  });
  const activateMutation = useMutation({
    mutationFn: propertiesApi.activateLocation,
    onSuccess: async () => {
      toast.success('Localisation restaurée.');
      await queryClient.invalidateQueries({ queryKey: ['property-locations', propertyId] });
    },
  });
  const permanentDeleteMutation = useMutation({
    mutationFn: propertiesApi.permanentlyDeleteLocation,
    onSuccess: async () => {
      toast.success('Localisation supprimée définitivement.');
      await queryClient.invalidateQueries({ queryKey: ['property-locations', propertyId] });
    },
  });
  const geocodeMutation = useMutation({
    mutationFn: (id: string) => propertiesApi.geocodeLocation(id),
    onSuccess: (result) => {
      toast.success(
        `Prévisualisation : ${result.latitude}, ${result.longitude} · ${
          result.source === 'INHERITED' ? 'Hérité' : 'Fournisseur'
        }`
      );
    },
  });

  function submitLocationForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    const parentId = String(form.get('parentId') ?? '') || null;
    const address = String(form.get('address') ?? '').trim();
    const latitude = String(form.get('latitude') ?? '').trim();
    const longitude = String(form.get('longitude') ?? '').trim();

    if (editingLocation === 'create') {
      const input: CreatePropertyLocationInput = {
        name,
        parentId,
        description: String(form.get('description') ?? '').trim() || undefined,
        address: address || undefined,
        isActive: true,
      };
      if (latitude) input.latitude = Number(latitude);
      if (longitude) input.longitude = Number(longitude);
      saveMutation.mutate(input);
      return;
    }

    if (editingLocation) {
      const input: UpdatePropertyLocationInput = {
        name,
        parentId,
        description: String(form.get('description') ?? '').trim() || null,
        address: address || null,
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
      };
      saveMutation.mutate(input);
    }
  }

  const mutationError =
    saveMutation.error ??
    archiveMutation.error ??
    activateMutation.error ??
    permanentDeleteMutation.error ??
    geocodeMutation.error;

  return (
    <section className="grid gap-3 border-t border-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Hiérarchie intérieure
          </span>
          <h3 className="mt-1 text-base font-semibold">Localisations</h3>
        </div>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-2 text-xs">
            <Input
              type="checkbox"
              checked={includeArchived}
              onChange={(event) => setIncludeArchived(event.target.checked)}
            />
            Archivées
          </label>
          <Button
            type="button"
            variant="primary" size="sm"
            onClick={() => setEditingLocation('create')}
          >
            <PlusIcon size={14} aria-hidden="true" />
            Ajouter une localisation
          </Button>
        </div>
      </div>

      {mutationError && (
        <p className="text-xs text-destructive" role="alert">
          {getErrorMessage(mutationError)}
        </p>
      )}

      {locationsQuery.isPending ? (
        <p className="text-sm text-muted-foreground">Chargement des localisations…</p>
      ) : locations.length === 0 ? (
        <p className="rounded-md border border-dashed border-border p-3 text-sm text-muted-foreground">
          Aucune localisation.
        </p>
      ) : (
        <div className="grid gap-2">
          {orderedLocations.map((location) => (
            <Card as="article" key={location.id} className="flex flex-wrap items-center gap-2 p-3" style={{ marginLeft: `${location.depth * 20}px` }}>
              <AddressIcon size={15} className="text-primary" aria-hidden="true" />
              <span className="min-w-40 flex-1">
                <strong className="block text-sm">{location.name}</strong>
                <small className="text-muted-foreground">
                  {location.resolved?.address ?? location.address ?? 'Adresse héritée'}
                  {location.archivedAt ? ' · Archivée' : ''}
                </small>
              </span>
              <Button
                type="button"
                variant="secondary" size="sm"
                onClick={() => setEditingLocation(location)}
              >
                Modifier
              </Button>
              <Button
                type="button"
                variant="secondary" size="sm"
                disabled={geocodeMutation.isPending}
                onClick={() => geocodeMutation.mutate(location.id)}
              >
                Prévisualiser
              </Button>
              {location.archivedAt ? (
                <>
                  <Button
                    type="button"
                    variant="secondary" size="sm"
                    disabled={activateMutation.isPending}
                    onClick={() => activateMutation.mutate(location.id)}
                  >
                    <RetryIcon size={12} aria-hidden="true" />
                    Restaurer
                  </Button>
                  <Button
                    type="button"
                    variant="danger" size="sm"
                    disabled={permanentDeleteMutation.isPending}
                    onClick={() => {
                      if (window.confirm(`Supprimer définitivement « ${location.name} » ?`)) {
                        permanentDeleteMutation.mutate(location.id);
                      }
                    }}
                  >
                    <TrashIcon size={12} aria-hidden="true" />
                    Supprimer
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  variant="danger" size="sm"
                  disabled={archiveMutation.isPending}
                  onClick={() => {
                    if (window.confirm(`Archiver « ${location.name} » et ses descendants ?`)) {
                      archiveMutation.mutate(location.id);
                    }
                  }}
                >
                  Archiver
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}

      {geocodeMutation.data && (
        <p className="rounded-md bg-muted p-3 text-xs" role="status">
          Prévisualisation : {geocodeMutation.data.resolvedAddress} ·{' '}
          {geocodeMutation.data.latitude}, {geocodeMutation.data.longitude} ·{' '}
          {geocodeMutation.data.source === 'INHERITED' ? 'Hérité' : 'Fournisseur'}
        </p>
      )}

      {editingLocation && (
        <Card as="form" className="grid gap-3 p-3" onSubmit={submitLocationForm}>
          <div className="flex items-center justify-between">
            <strong className="text-sm">
              {editingLocation === 'create' ? 'Nouvelle localisation' : 'Modifier la localisation'}
            </strong>
            <Button
              type="button"
              aria-label="Fermer"
              variant="icon"
              onClick={() => setEditingLocation(null)}
            >
              <CloseIcon size={15} aria-hidden="true" />
            </Button>
          </div>
          <FormField className="grid gap-1 text-sm" label="Nom">
            <Input name="name"
              required
              maxLength={150}
              defaultValue={editingLocation === 'create' ? '' : editingLocation.name}
              inputSize="sm"
            />
          </FormField>
          <FormField className="grid gap-1 text-sm" label="Localisation parente">
            <Select name="parentId"
              defaultValue={editingLocation === 'create' ? '' : (editingLocation.parentId ?? '')}
              inputSize="sm"
            >
              <option value="">Aucune (racine)</option>
              {locations
                .filter(
                  (location) =>
                    location.id !== (editingLocation === 'create' ? '' : editingLocation.id)
                )
                .map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
            </Select>
          </FormField>
          <FormField className="grid gap-1 text-sm" label="Adresse propre (optionnelle)">
            <Input name="address"
              maxLength={500}
              defaultValue={editingLocation === 'create' ? '' : (editingLocation.address ?? '')}
              inputSize="sm"
            />
          </FormField>
          <FormField className="grid gap-1 text-sm" label="Description">
            <Textarea
              name="description"
              maxLength={500}
              rows={2}
              defaultValue={editingLocation === 'create' ? '' : (editingLocation.description ?? '')}
              
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField className="grid gap-1 text-sm" label="Latitude">
              <Input name="latitude"
                type="number"
                min="-90"
                max="90"
                step="any"
                defaultValue={editingLocation === 'create' ? '' : (editingLocation.latitude ?? '')}
                inputSize="sm"
              />
            </FormField>
            <FormField className="grid gap-1 text-sm" label="Longitude">
              <Input name="longitude"
                type="number"
                min="-180"
                max="180"
                step="any"
                defaultValue={editingLocation === 'create' ? '' : (editingLocation.longitude ?? '')}
                inputSize="sm"
              />
            </FormField>
          </div>
          <footer className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary" size="sm"
              onClick={() => setEditingLocation(null)}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={saveMutation.isPending}
              variant="primary" size="sm"
            >
              Enregistrer
            </Button>
          </footer>
        </Card>
      )}
    </section>
  );
}

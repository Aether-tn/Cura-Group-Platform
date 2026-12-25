import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  partiesApi,
  type CreatePartyInput,
  type Party,
  type PartyStatus,
  type PartyType,
  type UpdatePartyInput,
} from '@/services/parties.api';
import { EyeIcon, EditIcon, PlusIcon, RetryIcon, TrashIcon, UserIcon, CloseIcon, ArchiveIcon } from '@/components/ui/icons';
import { toast } from 'sonner';
import { ApiError } from '@/lib/http';
import PartyDetailsDialog from './components/PartyDetailsDialog';
import FormField from '@/components/ui/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';

const STATUS_LABELS: Record<PartyStatus, string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  ARCHIVED: 'Archivée',
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return 'Une erreur est survenue. Veuillez réessayer.';
}

export default function PartiesListPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<PartyStatus | ''>('');
  const [type, setType] = useState<PartyType | ''>('');
  const [editingParty, setEditingParty] = useState<Party | 'create' | null>(null);
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [createPartyType, setCreatePartyType] = useState<PartyType>('PERSON');

  const partiesQuery = useQuery({
    queryKey: ['parties', page, search, status, type],
    queryFn: () =>
      partiesApi.list({
        page,
        limit: 20,
        sort: 'updatedAt:desc',
        displayName: search.trim() || undefined,
        status: status || undefined,
        type: type || undefined,
      }),
  });

  const saveMutation = useMutation({
    mutationFn: (input: CreatePartyInput | UpdatePartyInput) =>
      editingParty && editingParty !== 'create'
        ? partiesApi.update(editingParty.id, input)
        : partiesApi.create(input as CreatePartyInput),
    onSuccess: async () => {
      toast.success(editingParty === 'create' ? 'Partie créée.' : 'Partie mise à jour.');
      setEditingParty(null);
      await queryClient.invalidateQueries({ queryKey: ['parties'] });
    },
  });
  const statusMutation = useMutation({
    mutationFn: ({
      party,
      action,
    }: {
      party: Party;
      action: 'deactivate' | 'archive' | 'activate';
    }) => partiesApi[action](party.id),
    onSuccess: async () => {
      toast.success('Statut de la partie mis à jour.');
      await queryClient.invalidateQueries({ queryKey: ['parties'] });
    },
  });
  const permanentDeleteMutation = useMutation({
    mutationFn: partiesApi.permanentDelete,
    onSuccess: async () => {
      toast.success('Partie supprimée définitivement.');
      await queryClient.invalidateQueries({ queryKey: ['parties'] });
    },
  });

  function submitParty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const common = {
      displayName: String(form.get('displayName') ?? '').trim(),
      email: String(form.get('email') ?? '').trim(),
      phone: String(form.get('phone') ?? '').trim(),
    };

    if (editingParty === 'create') {
      const partyType = String(form.get('type') ?? '') as PartyType;
      const input =
        partyType === 'PERSON'
          ? {
              type: 'PERSON' as const,
              ...common,
              firstName: String(form.get('firstName') ?? '').trim(),
              lastName: String(form.get('lastName') ?? '').trim(),
            }
          : {
              type: 'ORGANIZATION' as const,
              ...common,
              legalName: String(form.get('legalName') ?? '').trim(),
              registrationNumber: String(form.get('registrationNumber') ?? '').trim(),
              ...(String(form.get('taxId') ?? '').trim()
                ? { taxId: String(form.get('taxId') ?? '').trim() }
                : {}),
            };
      saveMutation.mutate(input);
      return;
    }

    if (editingParty) {
      const input: UpdatePartyInput = {
        ...common,
        ...(editingParty.type === 'PERSON'
          ? {
              firstName: String(form.get('firstName') ?? '').trim(),
              lastName: String(form.get('lastName') ?? '').trim(),
            }
          : {
              legalName: String(form.get('legalName') ?? '').trim(),
              registrationNumber: String(form.get('registrationNumber') ?? '').trim(),
              taxId: String(form.get('taxId') ?? '').trim(),
            }),
      };
      saveMutation.mutate(input);
    }
  }

  const parties = partiesQuery.data?.data ?? [];
  const pagination = partiesQuery.data?.meta?.pagination;
  const error =
    partiesQuery.error ??
    saveMutation.error ??
    statusMutation.error ??
    permanentDeleteMutation.error;

  return (
    <section className="mx-auto w-full max-w-5xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Gestion des relations
          </span>
          <h1 className="mt-1 text-2xl font-semibold">Parties</h1>
        </div>
        <Button
          type="button"
          variant="primary"
          onClick={() => setEditingParty('create')}
        >
          <PlusIcon size={16} aria-hidden="true" />
          Ajouter une partie
        </Button>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <Input
          type="search"
          value={search}
          placeholder="Rechercher une partie"
          
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <Select
          value={status}
          
          onChange={(event) => {
            setStatus(event.target.value as PartyStatus | '');
            setPage(1);
          }}
        >
          <option value="">Tous les statuts</option>
          <option value="ACTIVE">Actives</option>
          <option value="INACTIVE">Inactives</option>
          <option value="ARCHIVED">Archivées</option>
        </Select>
        <Select
          value={type}
          
          onChange={(event) => {
            setType(event.target.value as PartyType | '');
            setPage(1);
          }}
        >
          <option value="">Tous les types</option>
          <option value="PERSON">Personnes</option>
          <option value="ORGANIZATION">Organisations</option>
        </Select>
      </div>

      {error && (
        <p className="mb-3 text-sm text-destructive" role="alert">
          {getErrorMessage(error)}
        </p>
      )}
      {partiesQuery.isPending ? (
        <p className="rounded-lg border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
          Chargement des parties…
        </p>
      ) : parties.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
          Aucune partie trouvée.
        </p>
      ) : (
        <div className="grid gap-3">
          {parties.map((party) => (
            <Card as="article" key={party.id} className="grid min-h-20 grid-cols-[40px_minmax(0,1fr)] gap-3 p-4 sm:grid-cols-[40px_minmax(0,1fr)_auto] sm:items-center">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary">
                <UserIcon size={18} aria-hidden="true" />
              </span>
              <Button
                type="button"
                variant="plain" className="min-w-0 text-left"
                onClick={() => setSelectedParty(party)}
              >
                <strong className="block truncate text-sm">{party.displayName}</strong>
                <small className="block break-words text-muted-foreground">
                  {party.email} · {party.phone}
                </small>
                <small className="block text-muted-foreground">
                  {party.type === 'PERSON' ? 'Personne' : 'Organisation'} ·{' '}
                  {STATUS_LABELS[party.status]}
                </small>
              </Button>
              <div className="col-span-2 flex flex-wrap justify-end gap-2 sm:col-span-1 sm:col-start-3">
                <Button
                  type="button"
                  variant="secondary" size="sm"
                  onClick={() => setSelectedParty(party)}
                >
                  <EyeIcon size={14} aria-hidden="true" />
                  Détails
                </Button>
                <Button
                  type="button"
                  variant="secondary" size="sm"
                  onClick={() => setEditingParty(party)}
                >
                  <EditIcon size={14} aria-hidden="true" />
                  Modifier
                </Button>
                {party.status !== 'ACTIVE' && (
                  <Button
                    type="button"
                    variant="secondary" size="sm"
                    onClick={() => statusMutation.mutate({ party, action: 'activate' })}
                  >
                    <RetryIcon size={14} aria-hidden="true" />
                    Réactiver
                  </Button>
                )}
                {party.status === 'ACTIVE' && (
                  <>
                    <Button
                      type="button"
                      variant="secondary" size="sm"
                      onClick={() => statusMutation.mutate({ party, action: 'deactivate' })}
                    >
                      Désactiver
                    </Button>
                    <Button
                      type="button"
                      variant="secondary" size="sm"
                      onClick={() => statusMutation.mutate({ party, action: 'archive' })}
                    >
                      <ArchiveIcon size={14} aria-hidden="true" />
                      Archiver
                    </Button>
                  </>
                )}
                <Button
                  type="button"
                  variant="danger" size="sm"
                  onClick={() => {
                    if (window.confirm(`Supprimer définitivement « ${party.displayName} » ?`)) {
                      permanentDeleteMutation.mutate(party.id);
                    }
                  }}
                >
                  <TrashIcon size={14} aria-hidden="true" />
                  Supprimer
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <Button
            type="button"
            disabled={page <= 1}
            variant="secondary" size="sm"
            onClick={() => setPage((current) => current - 1)}
          >
            Précédent
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} sur {pagination.totalPages}
          </span>
          <Button
            type="button"
            disabled={page >= pagination.totalPages}
            variant="secondary" size="sm"
            onClick={() => setPage((current) => current + 1)}
          >
            Suivant
          </Button>
        </div>
      )}

      {editingParty && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 p-2 sm:p-4">
          <Card as="section" role="dialog" aria-modal="true" aria-labelledby="party-form-title" className="max-h-[94vh] w-full max-w-xl overflow-y-auto p-4 sm:p-5">
            <header className="mb-4 flex items-center justify-between">
              <h2 id="party-form-title" className="text-lg font-semibold">
                {editingParty === 'create' ? 'Ajouter une partie' : 'Modifier la partie'}
              </h2>
              <Button
                type="button"
                aria-label="Fermer"
                variant="icon"
                onClick={() => setEditingParty(null)}
              >
                <CloseIcon size={17} aria-hidden="true" />
              </Button>
            </header>
            <form className="grid gap-3" onSubmit={submitParty}>
              {editingParty === 'create' && (
                <FormField className="grid gap-1 text-sm font-medium" label="Type">
                  <Select name="type"
                    required
                    value={createPartyType}
                    
                    onChange={(event) => setCreatePartyType(event.target.value as PartyType)}
                  >
                    <option value="PERSON">Personne</option>
                    <option value="ORGANIZATION">Organisation</option>
                  </Select>
                </FormField>
              )}
              <FormField className="grid gap-1 text-sm font-medium" label="Nom affiché">
                <Input name="displayName"
                  required
                  minLength={2}
                  maxLength={200}
                  defaultValue={editingParty === 'create' ? '' : editingParty.displayName}
                  
                />
              </FormField>
              <FormField className="grid gap-1 text-sm font-medium" label="E-mail">
                <Input name="email"
                  type="email"
                  required
                  defaultValue={editingParty === 'create' ? '' : editingParty.email}
                  
                />
              </FormField>
              <FormField className="grid gap-1 text-sm font-medium" label="Téléphone">
                <Input name="phone"
                  required
                  minLength={5}
                  maxLength={30}
                  defaultValue={editingParty === 'create' ? '' : editingParty.phone}
                  
                />
              </FormField>
              {editingParty === 'create' && createPartyType === 'PERSON' ? (
                <>
                  <FormField className="grid gap-1 text-sm font-medium" label="Prénom">
                    <Input name="firstName" required  />
                  </FormField>
                  <FormField className="grid gap-1 text-sm font-medium" label="Nom">
                    <Input name="lastName" required  />
                  </FormField>
                </>
              ) : editingParty === 'create' && createPartyType === 'ORGANIZATION' ? (
                <>
                  <FormField className="grid gap-1 text-sm font-medium" label="Raison sociale">
                    <Input name="legalName" required  />
                  </FormField>
                  <FormField
                    className="grid gap-1 text-sm font-medium"
                    label="Numéro d’enregistrement"
                  >
                    <Input name="registrationNumber" required  />
                  </FormField>
                  <FormField className="grid gap-1 text-sm font-medium" label="Identifiant fiscal">
                    <Input name="taxId"  />
                  </FormField>
                </>
              ) : editingParty !== 'create' && editingParty.type === 'PERSON' ? (
                <>
                  <FormField className="grid gap-1 text-sm font-medium" label="Prénom">
                    <Input name="firstName"
                      required
                      defaultValue={editingParty.firstName}
                      
                    />
                  </FormField>
                  <FormField className="grid gap-1 text-sm font-medium" label="Nom">
                    <Input name="lastName"
                      required
                      defaultValue={editingParty.lastName}
                      
                    />
                  </FormField>
                </>
              ) : editingParty !== 'create' ? (
                <>
                  <FormField className="grid gap-1 text-sm font-medium" label="Raison sociale">
                    <Input name="legalName"
                      required
                      defaultValue={editingParty.legalName}
                      
                    />
                  </FormField>
                  <FormField
                    className="grid gap-1 text-sm font-medium"
                    label="Numéro d’enregistrement"
                  >
                    <Input name="registrationNumber"
                      required
                      defaultValue={editingParty.registrationNumber}
                      
                    />
                  </FormField>
                  <FormField className="grid gap-1 text-sm font-medium" label="Identifiant fiscal">
                    <Input name="taxId"
                      defaultValue={editingParty.taxId ?? ''}
                      
                    />
                  </FormField>
                </>
              ) : null}
              <footer className="mt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setEditingParty(null)}
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={saveMutation.isPending}
                  variant="primary"
                >
                  {saveMutation.isPending ? 'Enregistrement…' : 'Enregistrer'}
                </Button>
              </footer>
            </form>
          </Card>
        </div>
      )}

      {selectedParty && (
        <PartyDetailsDialog party={selectedParty} onClose={() => setSelectedParty(null)} />
      )}
    </section>
  );
}

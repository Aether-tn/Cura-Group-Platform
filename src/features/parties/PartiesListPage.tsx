import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, Eye, Pencil, Plus, RotateCcw, Trash2, UserRound, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  partiesApi,
  type CreatePartyInput,
  type Party,
  type PartyStatus,
  type PartyType,
  type UpdatePartyInput,
} from '@/services/parties.api';
import { ApiError } from '@/lib/http';
import PartyDetailsDialog from './components/PartyDetailsDialog';
import FormField from '@/components/ui/FormField';
import { formControlClass, partiesFilterClass } from '@/components/ui/formStyles';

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
        <button
          type="button"
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
          onClick={() => setEditingParty('create')}
        >
          <Plus size={16} aria-hidden="true" />
          Ajouter une partie
        </button>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <input
          type="search"
          value={search}
          placeholder="Rechercher une partie"
          className={partiesFilterClass}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <select
          value={status}
          className={partiesFilterClass}
          onChange={(event) => {
            setStatus(event.target.value as PartyStatus | '');
            setPage(1);
          }}
        >
          <option value="">Tous les statuts</option>
          <option value="ACTIVE">Actives</option>
          <option value="INACTIVE">Inactives</option>
          <option value="ARCHIVED">Archivées</option>
        </select>
        <select
          value={type}
          className={partiesFilterClass}
          onChange={(event) => {
            setType(event.target.value as PartyType | '');
            setPage(1);
          }}
        >
          <option value="">Tous les types</option>
          <option value="PERSON">Personnes</option>
          <option value="ORGANIZATION">Organisations</option>
        </select>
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
            <article
              key={party.id}
              className="grid min-h-20 grid-cols-[40px_minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[40px_minmax(0,1fr)_auto] sm:items-center"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary">
                <UserRound size={18} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <strong className="block truncate text-sm">{party.displayName}</strong>
                <small className="block break-words text-muted-foreground">
                  {party.email} · {party.phone}
                </small>
                <small className="block text-muted-foreground">
                  {party.type === 'PERSON' ? 'Personne' : 'Organisation'} ·{' '}
                  {STATUS_LABELS[party.status]}
                </small>
              </span>
              <div className="col-span-2 flex flex-wrap justify-end gap-2 sm:col-span-1 sm:col-start-3">
                <button
                  type="button"
                  className="inline-flex min-h-9 items-center gap-1 rounded-md border border-border px-3 text-xs font-semibold"
                  onClick={() => setSelectedParty(party)}
                >
                  <Eye size={14} aria-hidden="true" />
                  Contacts & comptes
                </button>
                <button
                  type="button"
                  className="inline-flex min-h-9 items-center gap-1 rounded-md border border-border px-3 text-xs font-semibold"
                  onClick={() => setEditingParty(party)}
                >
                  <Pencil size={14} aria-hidden="true" />
                  Modifier
                </button>
                {party.status !== 'ACTIVE' && (
                  <button
                    type="button"
                    className="inline-flex min-h-9 items-center gap-1 rounded-md border border-border px-3 text-xs font-semibold"
                    onClick={() => statusMutation.mutate({ party, action: 'activate' })}
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    Réactiver
                  </button>
                )}
                {party.status === 'ACTIVE' && (
                  <>
                    <button
                      type="button"
                      className="inline-flex min-h-9 items-center gap-1 rounded-md border border-border px-3 text-xs font-semibold"
                      onClick={() => statusMutation.mutate({ party, action: 'deactivate' })}
                    >
                      Désactiver
                    </button>
                    <button
                      type="button"
                      className="inline-flex min-h-9 items-center gap-1 rounded-md border border-border px-3 text-xs font-semibold"
                      onClick={() => statusMutation.mutate({ party, action: 'archive' })}
                    >
                      <Archive size={14} aria-hidden="true" />
                      Archiver
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="inline-flex min-h-9 items-center gap-1 rounded-md border border-border px-3 text-xs font-semibold text-destructive"
                  onClick={() => {
                    if (window.confirm(`Supprimer définitivement « ${party.displayName} » ?`)) {
                      permanentDeleteMutation.mutate(party.id);
                    }
                  }}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  Supprimer
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            disabled={page <= 1}
            className="min-h-9 rounded-md border border-border px-3 text-sm disabled:opacity-50"
            onClick={() => setPage((current) => current - 1)}
          >
            Précédent
          </button>
          <span className="text-sm text-muted-foreground">
            Page {page} sur {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.totalPages}
            className="min-h-9 rounded-md border border-border px-3 text-sm disabled:opacity-50"
            onClick={() => setPage((current) => current + 1)}
          >
            Suivant
          </button>
        </div>
      )}

      {editingParty && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 p-2 sm:p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="party-form-title"
            className="max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-xl border border-border bg-card p-4 sm:p-5"
          >
            <header className="mb-4 flex items-center justify-between">
              <h2 id="party-form-title" className="text-lg font-semibold">
                {editingParty === 'create' ? 'Ajouter une partie' : 'Modifier la partie'}
              </h2>
              <button
                type="button"
                aria-label="Fermer"
                className="grid h-9 w-9 place-items-center rounded-md border border-border"
                onClick={() => setEditingParty(null)}
              >
                <X size={17} aria-hidden="true" />
              </button>
            </header>
            <form className="grid gap-3" onSubmit={submitParty}>
              {editingParty === 'create' && (
                <FormField className="grid gap-1 text-sm font-medium" label="Type">
                  <select
                    name="type"
                    required
                    value={createPartyType}
                    className={formControlClass}
                    onChange={(event) => setCreatePartyType(event.target.value as PartyType)}
                  >
                    <option value="PERSON">Personne</option>
                    <option value="ORGANIZATION">Organisation</option>
                  </select>
                </FormField>
              )}
              <FormField className="grid gap-1 text-sm font-medium" label="Nom affiché">
                <input
                  name="displayName"
                  required
                  minLength={2}
                  maxLength={200}
                  defaultValue={editingParty === 'create' ? '' : editingParty.displayName}
                  className={formControlClass}
                />
              </FormField>
              <FormField className="grid gap-1 text-sm font-medium" label="E-mail">
                <input
                  name="email"
                  type="email"
                  required
                  defaultValue={editingParty === 'create' ? '' : editingParty.email}
                  className={formControlClass}
                />
              </FormField>
              <FormField className="grid gap-1 text-sm font-medium" label="Téléphone">
                <input
                  name="phone"
                  required
                  minLength={5}
                  maxLength={30}
                  defaultValue={editingParty === 'create' ? '' : editingParty.phone}
                  className={formControlClass}
                />
              </FormField>
              {editingParty === 'create' && createPartyType === 'PERSON' ? (
                <>
                  <FormField className="grid gap-1 text-sm font-medium" label="Prénom">
                    <input name="firstName" required className={formControlClass} />
                  </FormField>
                  <FormField className="grid gap-1 text-sm font-medium" label="Nom">
                    <input name="lastName" required className={formControlClass} />
                  </FormField>
                </>
              ) : editingParty === 'create' && createPartyType === 'ORGANIZATION' ? (
                <>
                  <FormField className="grid gap-1 text-sm font-medium" label="Raison sociale">
                    <input name="legalName" required className={formControlClass} />
                  </FormField>
                  <FormField
                    className="grid gap-1 text-sm font-medium"
                    label="Numéro d’enregistrement"
                  >
                    <input name="registrationNumber" required className={formControlClass} />
                  </FormField>
                  <FormField className="grid gap-1 text-sm font-medium" label="Identifiant fiscal">
                    <input name="taxId" className={formControlClass} />
                  </FormField>
                </>
              ) : editingParty !== 'create' && editingParty.type === 'PERSON' ? (
                <>
                  <FormField className="grid gap-1 text-sm font-medium" label="Prénom">
                    <input
                      name="firstName"
                      required
                      defaultValue={editingParty.firstName}
                      className={formControlClass}
                    />
                  </FormField>
                  <FormField className="grid gap-1 text-sm font-medium" label="Nom">
                    <input
                      name="lastName"
                      required
                      defaultValue={editingParty.lastName}
                      className={formControlClass}
                    />
                  </FormField>
                </>
              ) : editingParty !== 'create' ? (
                <>
                  <FormField className="grid gap-1 text-sm font-medium" label="Raison sociale">
                    <input
                      name="legalName"
                      required
                      defaultValue={editingParty.legalName}
                      className={formControlClass}
                    />
                  </FormField>
                  <FormField
                    className="grid gap-1 text-sm font-medium"
                    label="Numéro d’enregistrement"
                  >
                    <input
                      name="registrationNumber"
                      required
                      defaultValue={editingParty.registrationNumber}
                      className={formControlClass}
                    />
                  </FormField>
                  <FormField className="grid gap-1 text-sm font-medium" label="Identifiant fiscal">
                    <input
                      name="taxId"
                      defaultValue={editingParty.taxId ?? ''}
                      className={formControlClass}
                    />
                  </FormField>
                </>
              ) : null}
              <footer className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  className="min-h-10 rounded-md border border-border px-4 text-sm"
                  onClick={() => setEditingParty(null)}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="min-h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {saveMutation.isPending ? 'Enregistrement…' : 'Enregistrer'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {selectedParty && (
        <PartyDetailsDialog party={selectedParty} onClose={() => setSelectedParty(null)} />
      )}
    </section>
  );
}

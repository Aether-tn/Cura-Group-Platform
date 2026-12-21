import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, RotateCcw, Trash2, UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  partiesApi,
  type Party,
  type PartyContact,
  type PartyContactChannel,
} from '@/services/parties.api';
import { ApiError } from '@/lib/http';
import FormField from '@/components/ui/FormField';
import { compactFormControlClass } from '@/components/ui/formStyles';

const CONTACT_CHANNELS: PartyContactChannel[] = [
  'EMAIL',
  'PHONE',
  'WHATSAPP',
  'WEBSITE',
  'FACEBOOK',
  'INSTAGRAM',
  'LINKEDIN',
  'TWITTER',
  'TELEGRAM',
];

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return 'Une erreur est survenue. Veuillez réessayer.';
}

export default function PartyDetailsDialog({
  party,
  onClose,
}: {
  party: Party;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [showInactiveContacts, setShowInactiveContacts] = useState(false);
  const [editingContact, setEditingContact] = useState<PartyContact | 'create' | null>(null);
  const [showUserForm, setShowUserForm] = useState(false);

  const contactsQuery = useQuery({
    queryKey: ['party-contacts', party.id, showInactiveContacts],
    queryFn: () => partiesApi.listContacts(party.id, showInactiveContacts),
  });
  const usersQuery = useQuery({
    queryKey: ['party-users', party.id],
    queryFn: () => partiesApi.listUsers(party.id),
  });

  const contactMutation = useMutation({
    mutationFn: (input: {
      channel?: PartyContactChannel;
      value: string;
      label?: string;
      isPrimary?: boolean;
    }) =>
      editingContact && editingContact !== 'create'
        ? partiesApi.updateContact(party.id, editingContact.id, input)
        : partiesApi.createContact(party.id, {
            channel: input.channel!,
            value: input.value,
            label: input.label,
            isPrimary: input.isPrimary,
          }),
    onSuccess: async () => {
      toast.success(editingContact === 'create' ? 'Contact créé.' : 'Contact mis à jour.');
      setEditingContact(null);
      await queryClient.invalidateQueries({ queryKey: ['party-contacts', party.id] });
    },
  });
  const deactivateContactMutation = useMutation({
    mutationFn: (contactId: string) => partiesApi.deactivateContact(party.id, contactId),
    onSuccess: async () => {
      toast.success('Contact désactivé.');
      await queryClient.invalidateQueries({ queryKey: ['party-contacts', party.id] });
    },
  });
  const activateContactMutation = useMutation({
    mutationFn: (contactId: string) => partiesApi.activateContact(party.id, contactId),
    onSuccess: async () => {
      toast.success('Contact réactivé.');
      await queryClient.invalidateQueries({ queryKey: ['party-contacts', party.id] });
    },
  });
  const userMutation = useMutation({
    mutationFn: (input: { email: string; password: string; phoneNumber?: string }) =>
      partiesApi.createUser(party.id, input),
    onSuccess: async () => {
      toast.success('Compte client créé.');
      setShowUserForm(false);
      await queryClient.invalidateQueries({ queryKey: ['party-users', party.id] });
    },
  });

  function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = String(form.get('value') ?? '').trim();
    const label = String(form.get('label') ?? '').trim();
    const channel = String(form.get('channel') ?? '') as PartyContactChannel;
    contactMutation.mutate({
      ...(editingContact === 'create' ? { channel } : {}),
      value,
      label: label || undefined,
      isPrimary: form.has('isPrimary'),
    });
  }

  function submitUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const phoneNumber = String(form.get('phoneNumber') ?? '').trim();
    userMutation.mutate({
      email: String(form.get('email') ?? '').trim(),
      password: String(form.get('password') ?? ''),
      ...(phoneNumber ? { phoneNumber } : {}),
    });
  }

  const contacts = contactsQuery.data ?? [];
  const users = usersQuery.data?.data ?? [];
  const error =
    contactsQuery.error ??
    usersQuery.error ??
    contactMutation.error ??
    deactivateContactMutation.error ??
    activateContactMutation.error ??
    userMutation.error;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 p-2 sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="party-details-title"
        className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-border bg-card p-4 sm:p-5"
      >
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {party.type === 'PERSON' ? 'Personne' : 'Organisation'}
            </span>
            <h2 id="party-details-title" className="mt-1 text-xl font-semibold">
              {party.displayName}
            </h2>
            <p className="text-sm text-muted-foreground">
              {party.email} · {party.phone}
            </p>
          </div>
          <button
            type="button"
            aria-label="Fermer"
            className="grid h-9 w-9 place-items-center rounded-md border border-border"
            onClick={onClose}
          >
            <X size={17} aria-hidden="true" />
          </button>
        </header>

        {error && (
          <p className="mb-3 text-sm text-destructive" role="alert">
            {getErrorMessage(error)}
          </p>
        )}

        <section className="grid gap-3 border-t border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold">Contacts</h3>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={showInactiveContacts}
                  onChange={(event) => setShowInactiveContacts(event.target.checked)}
                />
                Inactifs
              </label>
              <button
                type="button"
                className="inline-flex min-h-9 items-center gap-1 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground"
                onClick={() => setEditingContact('create')}
              >
                <Plus size={14} aria-hidden="true" />
                Ajouter
              </button>
            </div>
          </div>

          {contactsQuery.isPending ? (
            <p className="text-sm text-muted-foreground">Chargement des contacts…</p>
          ) : contacts.length === 0 ? (
            <p className="rounded-md border border-dashed border-border p-3 text-sm text-muted-foreground">
              Aucun contact.
            </p>
          ) : (
            <div className="grid gap-2">
              {contacts.map((contact) => (
                <article
                  key={contact.id}
                  className="flex flex-wrap items-center gap-2 rounded-md border border-border p-3"
                >
                  <span className="min-w-40 flex-1">
                    <strong className="block text-sm">
                      {contact.channel} · {contact.value}
                    </strong>
                    <small className="text-muted-foreground">
                      {contact.label ?? 'Sans libellé'}
                      {contact.isPrimary ? ' · Principal' : ''}
                      {!contact.isActive ? ' · Inactif' : ''}
                    </small>
                  </span>
                  <button
                    type="button"
                    className="min-h-8 rounded-md border border-border px-2 text-xs"
                    onClick={() => setEditingContact(contact)}
                  >
                    Modifier
                  </button>
                  {contact.isActive ? (
                    <button
                      type="button"
                      className="inline-flex min-h-8 items-center gap-1 rounded-md border border-border px-2 text-xs text-destructive"
                      onClick={() => deactivateContactMutation.mutate(contact.id)}
                    >
                      <Trash2 size={12} aria-hidden="true" />
                      Désactiver
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="inline-flex min-h-8 items-center gap-1 rounded-md border border-border px-2 text-xs"
                      onClick={() => activateContactMutation.mutate(contact.id)}
                    >
                      <RotateCcw size={12} aria-hidden="true" />
                      Réactiver
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}

          {editingContact && (
            <form
              className="grid gap-3 rounded-md border border-border p-3"
              onSubmit={submitContact}
            >
              {editingContact === 'create' && (
                <FormField className="grid gap-1 text-sm" label="Canal">
                  <select name="channel" required className={compactFormControlClass}>
                    {CONTACT_CHANNELS.map((channel) => (
                      <option key={channel} value={channel}>
                        {channel}
                      </option>
                    ))}
                  </select>
                </FormField>
              )}
              <FormField className="grid gap-1 text-sm" label="Valeur">
                <input
                  name="value"
                  required
                  maxLength={500}
                  defaultValue={editingContact === 'create' ? '' : editingContact.value}
                  className={compactFormControlClass}
                />
              </FormField>
              <FormField className="grid gap-1 text-sm" label="Libellé">
                <input
                  name="label"
                  maxLength={50}
                  defaultValue={editingContact === 'create' ? '' : (editingContact.label ?? '')}
                  className={compactFormControlClass}
                />
              </FormField>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="isPrimary"
                  defaultChecked={editingContact !== 'create' && editingContact.isPrimary}
                />
                Contact principal
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="min-h-9 rounded-md border border-border px-3 text-sm"
                  onClick={() => setEditingContact(null)}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={contactMutation.isPending}
                  className="min-h-9 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          )}
        </section>

        <section className="mt-5 grid gap-3 border-t border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold">Comptes clients</h3>
            {party.status === 'ACTIVE' && (
              <button
                type="button"
                className="inline-flex min-h-9 items-center gap-1 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground"
                onClick={() => setShowUserForm((visible) => !visible)}
              >
                <UserPlus size={14} aria-hidden="true" />
                Ajouter un compte
              </button>
            )}
          </div>

          {showUserForm && (
            <form className="grid gap-3 rounded-md border border-border p-3" onSubmit={submitUser}>
              <FormField className="grid gap-1 text-sm" label="E-mail">
                <input name="email" type="email" required className={compactFormControlClass} />
              </FormField>
              <FormField className="grid gap-1 text-sm" label="Mot de passe temporaire">
                <input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  className={compactFormControlClass}
                />
              </FormField>
              <FormField className="grid gap-1 text-sm" label="Téléphone">
                <input name="phoneNumber" className={compactFormControlClass} />
              </FormField>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={userMutation.isPending}
                  className="min-h-9 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground"
                >
                  Créer le compte
                </button>
              </div>
            </form>
          )}

          {usersQuery.isPending ? (
            <p className="text-sm text-muted-foreground">Chargement des comptes…</p>
          ) : users.length === 0 ? (
            <p className="rounded-md border border-dashed border-border p-3 text-sm text-muted-foreground">
              Aucun compte client.
            </p>
          ) : (
            <div className="grid gap-2">
              {users.map((user) => (
                <article key={user.id} className="rounded-md border border-border p-3">
                  <strong className="block text-sm">{user.email}</strong>
                  <small className="text-muted-foreground">
                    {user.isActive ? 'Actif' : 'Inactif'}
                    {user.phoneNumber ? ` · ${user.phoneNumber}` : ''}
                  </small>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </div>
  );
}

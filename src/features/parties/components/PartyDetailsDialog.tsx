import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  partiesApi,
  type Party,
  type PartyContact,
  type PartyContactChannel,
  type PartyUser,
} from '@/services/parties.api';
import {
  propertyPartiesApi,
  propertyPartyRolesApi,
  type PropertyParty,
  type PropertyPartyRole,
} from '@/services/propertyParties.api';
import { PropertyIcon, PlusIcon, RetryIcon, TrashIcon, UserPlusIcon, CloseIcon, ArchiveIcon } from '@/components/ui/icons';
import { toast } from 'sonner';
import { propertiesApi, type ActiveProperty } from '@/services/properties.api';
import { ApiError } from '@/lib/http';
import FormField from '@/components/ui/FormField';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';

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

function unwrapList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object' && Array.isArray((payload as { data?: unknown }).data)) {
    return (payload as { data: T[] }).data;
  }
  return [];
}

function looksLikeOpaqueId(value: string): boolean {
  return value.length > 24 || /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(value);
}

function readableRoleCode(code?: string | null): string | null {
  const value = code?.trim() ?? '';
  if (!value || looksLikeOpaqueId(value)) return null;
  return value;
}

function roleDisplayName(role?: Pick<PropertyPartyRole, 'label' | 'code'> | null): string {
  const label = role?.label?.trim() ?? '';
  const code = readableRoleCode(role?.code);
  if (label && !looksLikeOpaqueId(label)) return label;
  return code || label || 'Rôle';
}

function propertyDisplayName(property?: Pick<ActiveProperty, 'reference' | 'name'> | null): string {
  if (property?.reference && property?.name) return `${property.reference} · ${property.name}`;
  if (property?.name) return property.name;
  if (property?.reference) return property.reference;
  return 'Bien';
}

function partyInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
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
  const [propertyPage, setPropertyPage] = useState(1);
  const [propertySearch, setPropertySearch] = useState('');
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState('');

  const contactsQuery = useQuery({
    queryKey: ['party-contacts', party.id, showInactiveContacts],
    queryFn: () => partiesApi.listContacts(party.id, showInactiveContacts),
  });
  const usersQuery = useQuery({
    queryKey: ['party-users', party.id],
    queryFn: () => partiesApi.listUsers(party.id),
  });
  const linkedPropertiesQuery = useQuery({
    queryKey: ['property-parties', 'party', party.id],
    queryFn: () =>
      propertyPartiesApi.list({
        page: 1,
        limit: 100,
        sort: 'createdAt:desc',
        partyId: party.id,
      }),
  });
  const propertiesQuery = useQuery({
    queryKey: ['properties', 'party-assign', propertyPage, propertySearch],
    queryFn: () =>
      propertiesApi.list({
        page: propertyPage,
        limit: 8,
        sort: 'reference:asc',
        search: propertySearch.trim() || undefined,
        isActive: true,
      }),
  });
  const propertyNamesQuery = useQuery({
    queryKey: ['properties', 'party-assign-names'],
    queryFn: () =>
      propertiesApi.list({
        page: 1,
        limit: 100,
        sort: 'reference:asc',
        isActive: true,
      }),
  });
  const rolesQuery = useQuery({
    queryKey: ['property-party-roles', 'options'],
    queryFn: () => propertyPartyRolesApi.list({ isActive: true, limit: 100, sort: 'code:asc' }),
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
  const savePropertiesMutation = useMutation({
    mutationFn: async () => {
      for (const propertyId of selectedPropertyIds) {
        await propertyPartiesApi.create({
          propertyId,
          partyId: party.id,
          roleId: selectedRoleId,
        });
      }
    },
    onSuccess: async () => {
      toast.success(
        selectedPropertyIds.length > 1 ? 'Biens liés à la partie.' : 'Bien lié à la partie.'
      );
      setSelectedPropertyIds([]);
      await queryClient.invalidateQueries({ queryKey: ['property-parties'] });
    },
  });
  const archiveRelationMutation = useMutation({
    mutationFn: (id: string) => propertyPartiesApi.archive(id),
    onSuccess: async () => {
      toast.success('Bien retiré de la partie.');
      await queryClient.invalidateQueries({ queryKey: ['property-parties'] });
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

  const contacts = unwrapList<PartyContact>(contactsQuery.data);
  const users = unwrapList<PartyUser>(usersQuery.data);
  const linkedRelations = unwrapList<PropertyParty>(linkedPropertiesQuery.data);
  const properties = unwrapList<ActiveProperty>(propertiesQuery.data);
  const propertyPagination = propertiesQuery.data?.meta?.pagination;
  const roles = unwrapList<PropertyPartyRole>(rolesQuery.data);
  const selectedRole = roles.find((role) => role.id === selectedRoleId) ?? null;
  const knownProperties = useMemo(() => {
    const catalog = new Map<string, ActiveProperty>();
    for (const property of [
      ...unwrapList<ActiveProperty>(propertyNamesQuery.data),
      ...properties,
    ]) {
      catalog.set(property.id, property);
    }
    return catalog;
  }, [propertyNamesQuery.data, properties]);
  const missingPropertyIds = useMemo(
    () =>
      [...new Set(linkedRelations.map((relation) => relation.propertyId))].filter(
        (propertyId) => !knownProperties.has(propertyId)
      ),
    [knownProperties, linkedRelations]
  );
  const missingPropertiesQuery = useQuery({
    queryKey: ['properties', 'party-linked', missingPropertyIds],
    queryFn: () => Promise.all(missingPropertyIds.map((propertyId) => propertiesApi.get(propertyId))),
    enabled: missingPropertyIds.length > 0,
  });
  const propertyCatalog = useMemo(() => {
    const catalog = new Map(knownProperties);
    for (const property of missingPropertiesQuery.data ?? []) {
      catalog.set(property.id, property);
    }
    return catalog;
  }, [knownProperties, missingPropertiesQuery.data]);
  const linkedPropertyIdsForRole = useMemo(() => {
    const ids = new Set<string>();
    for (const relation of linkedRelations) {
      if (!relation.archivedAt && relation.roleId === selectedRoleId) {
        ids.add(relation.propertyId);
      }
    }
    return ids;
  }, [linkedRelations, selectedRoleId]);
  const error =
    contactsQuery.error ??
    usersQuery.error ??
    linkedPropertiesQuery.error ??
    propertiesQuery.error ??
    rolesQuery.error ??
    missingPropertiesQuery.error ??
    contactMutation.error ??
    deactivateContactMutation.error ??
    activateContactMutation.error ??
    userMutation.error ??
    savePropertiesMutation.error ??
    archiveRelationMutation.error;

  function toggleProperty(propertyId: string) {
    setSelectedPropertyIds((current) =>
      current.includes(propertyId)
        ? current.filter((id) => id !== propertyId)
        : [...current, propertyId]
    );
  }

  function saveSelectedProperties() {
    if (!selectedRoleId) {
      toast.error('Choisissez un rôle avant d’enregistrer.');
      return;
    }
    if (selectedPropertyIds.length === 0) {
      toast.error('Sélectionnez au moins un bien.');
      return;
    }
    savePropertiesMutation.mutate();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center overflow-x-hidden bg-[#0a2e1f]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
      <Card as="section" role="dialog" aria-modal="true" aria-labelledby="party-details-title" className="flex h-[100dvh] w-full min-w-0 max-w-3xl flex-col overflow-hidden sm:h-auto sm:max-h-[94vh]">
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[#eef2ef] bg-[#f7faf8] px-3 py-3 sm:px-6 sm:py-4 dark:border-border dark:bg-muted/40">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#12614f] text-sm font-semibold text-white sm:h-12 sm:w-12">
              {partyInitials(party.displayName) || 'P'}
            </span>
            <div className="min-w-0">
              <span className="inline-flex rounded-full bg-[#e6f2ee] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#12614f] dark:bg-primary/15 dark:text-primary">
                {party.type === 'PERSON' ? 'Personne' : 'Organisation'}
              </span>
              <h2 id="party-details-title" className="mt-1 truncate text-lg font-semibold text-[#0a2e1f] sm:text-xl dark:text-foreground">
                {party.displayName}
              </h2>
              <p className="break-words text-sm text-[#5f6b66] dark:text-muted-foreground">
                {party.email} · {party.phone}
              </p>
            </div>
          </div>
          <Button
            type="button"
            aria-label="Fermer"
            variant="icon"
            onClick={onClose}
          >
            <CloseIcon size={17} aria-hidden="true" />
          </Button>
        </header>

        <div className="grid min-h-0 min-w-0 flex-1 gap-4 overflow-x-hidden overflow-y-auto px-3 py-4 sm:gap-5 sm:px-6 sm:py-5">
          {error && (
            <p className="rounded-xl bg-[#fdecea] px-3 py-2 text-sm text-[#b3261e]" role="alert">
              {getErrorMessage(error)}
            </p>
          )}

          <Card as="section" className="grid min-w-0 gap-4 bg-[#fbfcfb] p-3 sm:p-4 dark:bg-muted/20">
            <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-[#0a2e1f] dark:text-foreground">Biens</h3>
                <p className="text-xs text-[#5f6b66] dark:text-muted-foreground">
                  Choisissez un rôle, cochez les biens, puis enregistrez.
                </p>
              </div>
              {selectedRole && (
                <span className="max-w-full truncate rounded-full bg-[#12614f] px-3 py-1 text-xs font-semibold text-white">
                  {roleDisplayName(selectedRole)}
                </span>
              )}
            </div>

            {linkedPropertiesQuery.isPending ? (
              <p className="text-sm text-muted-foreground">Chargement des biens liés…</p>
            ) : linkedRelations.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#d5dfd9] bg-white p-3 text-sm text-[#5f6b66] dark:border-border dark:bg-card dark:text-muted-foreground">
                Aucun bien lié.
              </p>
            ) : (
              <div className="grid gap-2">
                {linkedRelations.map((relation) => {
                  const property = propertyCatalog.get(relation.propertyId);
                  const role =
                    relation.role ?? roles.find((item) => item.id === relation.roleId) ?? null;
                  return (
                    <Card as="article" key={relation.id} className="grid min-w-0 grid-cols-[40px_minmax(0,1fr)] items-center gap-3 p-3 sm:grid-cols-[40px_minmax(0,1fr)_auto]">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e6f2ee] text-[#12614f]">
                        <PropertyIcon size={18} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <strong className="block truncate text-sm text-[#0a2e1f] dark:text-foreground">
                          {propertyDisplayName(property)}
                        </strong>
                        <small className="text-[#5f6b66] dark:text-muted-foreground">
                          {roleDisplayName(role)}
                        </small>
                      </span>
                      <Button
                        type="button"
                        variant="danger" size="sm" className="col-span-2 w-full sm:col-span-1 sm:w-auto"
                        onClick={() => {
                          if (window.confirm('Retirer ce bien de la partie ?')) {
                            archiveRelationMutation.mutate(relation.id);
                          }
                        }}
                      >
                        <ArchiveIcon size={12} aria-hidden="true" />
                        Retirer
                      </Button>
                    </Card>
                  );
                })}
              </div>
            )}

            <Card as="div" className="grid min-w-0 gap-3 p-3 sm:p-4">
              <div>
                <p className="mb-2 text-sm font-semibold text-[#0a2e1f] dark:text-foreground">Rôle</p>
                {rolesQuery.isPending ? (
                  <p className="text-sm text-muted-foreground">Chargement des rôles…</p>
                ) : roles.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucun rôle disponible.</p>
                ) : (
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Rôle">
                    {roles.map((role) => {
                      const selected = selectedRoleId === role.id;
                      return (
                        <Button
                          key={role.id}
                          variant={selected ? 'primary' : 'secondary'}
                          size="sm"
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          className="h-auto max-w-full whitespace-normal py-1.5 text-left"
                          onClick={() => {
                            setSelectedRoleId(role.id);
                            setSelectedPropertyIds([]);
                          }}
                        >
                          <span className="block break-words font-semibold">{roleDisplayName(role)}</span>
                          {readableRoleCode(role.code) &&
                            role.label &&
                            readableRoleCode(role.code) !== roleDisplayName(role) && (
                            <span
                              className={cn(
                                'block text-[11px]',
                                selected ? 'text-white/80' : 'text-[#5f6b66] dark:text-muted-foreground'
                              )}
                            >
                              {readableRoleCode(role.code)}
                            </span>
                          )}
                        </Button>
                      );
                    })}
                  </div>
                )}
              </div>
              <Input
                type="search"
                value={propertySearch}
                placeholder="Rechercher un bien"
                
                onChange={(event) => {
                  setPropertySearch(event.target.value);
                  setPropertyPage(1);
                }}
              />

              {propertiesQuery.isPending ? (
                <p className="text-sm text-muted-foreground">Chargement des biens…</p>
              ) : properties.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucun bien trouvé.</p>
              ) : (
                <div className="grid gap-2">
                  {properties.map((property) => {
                    const alreadyLinked = linkedPropertyIdsForRole.has(property.id);
                    const checked = selectedPropertyIds.includes(property.id);
                    return (
                      <label
                        key={property.id}
                        className={cn(
                          'flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition',
                          alreadyLinked || checked
                            ? 'border-[#12614f] bg-[#e6f2ee] dark:bg-primary/10'
                            : 'border-[#e6ebe7] bg-[#fbfcfb] hover:border-[#12614f] dark:border-border dark:bg-muted/30',
                          (!selectedRoleId || alreadyLinked) && 'cursor-not-allowed opacity-70'
                        )}
                      >
                        <Input
                          type="checkbox"
                          className="mt-1 h-4 w-4 accent-[#12614f]"
                          checked={alreadyLinked || checked}
                          disabled={alreadyLinked || !selectedRoleId}
                          onChange={() => toggleProperty(property.id)}
                        />
                        <span className="min-w-0">
                          <strong className="block break-words text-[#0a2e1f] dark:text-foreground">
                            {propertyDisplayName(property)}
                          </strong>
                          <small className="break-words text-[#5f6b66] dark:text-muted-foreground">
                            {alreadyLinked
                              ? 'Déjà lié pour ce rôle'
                              : property.address || 'Bien actif'}
                          </small>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              {propertyPagination && propertyPagination.totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button
                    type="button"
                    disabled={propertyPage <= 1}
                    variant="secondary" size="sm"
                    onClick={() => setPropertyPage((current) => current - 1)}
                  >
                    Précédent
                  </Button>
                  <span className="text-xs text-[#5f6b66]">
                    Page {propertyPage} sur {propertyPagination.totalPages}
                  </span>
                  <Button
                    type="button"
                    disabled={propertyPage >= propertyPagination.totalPages}
                    variant="secondary" size="sm"
                    onClick={() => setPropertyPage((current) => current + 1)}
                  >
                    Suivant
                  </Button>
                </div>
              )}

              <div className="flex justify-stretch sm:justify-end">
                <Button
                  type="button"
                  disabled={savePropertiesMutation.isPending}
                  variant="primary" className="w-full sm:w-auto"
                  onClick={saveSelectedProperties}
                >
                  {savePropertiesMutation.isPending ? 'Enregistrement…' : 'Enregistrer'}
                </Button>
              </div>
            </Card>
          </Card>

          <Card as="section" className="grid min-w-0 gap-3 p-3 sm:p-4">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold">Contacts</h3>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 text-xs">
                  <Input
                    type="checkbox"
                    checked={showInactiveContacts}
                    onChange={(event) => setShowInactiveContacts(event.target.checked)}
                  />
                  Inactifs
                </label>
                <Button
                  type="button"
                  variant="primary" size="sm"
                  onClick={() => setEditingContact('create')}
                >
                  <PlusIcon size={14} aria-hidden="true" />
                  Ajouter
                </Button>
              </div>
            </div>

            {contactsQuery.isPending ? (
              <p className="text-sm text-muted-foreground">Chargement des contacts…</p>
            ) : contacts.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#d5dfd9] p-3 text-sm text-muted-foreground">
                Aucun contact.
              </p>
            ) : (
              <div className="grid gap-2">
                {contacts.map((contact) => (
                  <Card as="article" key={contact.id} className="grid min-w-0 gap-2 p-3 sm:flex sm:flex-wrap sm:items-center">
                    <span className="min-w-0 flex-1">
                      <strong className="block break-words text-sm">
                        {contact.channel} · {contact.value}
                      </strong>
                      <small className="text-muted-foreground">
                        {contact.label ?? 'Sans libellé'}
                        {contact.isPrimary ? ' · Principal' : ''}
                        {!contact.isActive ? ' · Inactif' : ''}
                      </small>
                    </span>
                    <Button
                      type="button"
                      variant="secondary" size="sm"
                      onClick={() => setEditingContact(contact)}
                    >
                      Modifier
                    </Button>
                    {contact.isActive ? (
                      <Button
                        type="button"
                        variant="danger" size="sm"
                        onClick={() => deactivateContactMutation.mutate(contact.id)}
                      >
                        <TrashIcon size={12} aria-hidden="true" />
                        Désactiver
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="secondary" size="sm"
                        onClick={() => activateContactMutation.mutate(contact.id)}
                      >
                        <RetryIcon size={12} aria-hidden="true" />
                        Réactiver
                      </Button>
                    )}
                  </Card>
                ))}
              </div>
            )}

            {editingContact && (
              <Card as="form" className="grid gap-3 p-3" onSubmit={submitContact}>
                {editingContact === 'create' && (
                  <FormField className="grid gap-1 text-sm" label="Canal">
                    <Select name="channel" required inputSize="sm">
                      {CONTACT_CHANNELS.map((channel) => (
                        <option key={channel} value={channel}>
                          {channel}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                )}
                <FormField className="grid gap-1 text-sm" label="Valeur">
                  <Input name="value"
                    required
                    maxLength={500}
                    defaultValue={editingContact === 'create' ? '' : editingContact.value}
                    inputSize="sm"
                  />
                </FormField>
                <FormField className="grid gap-1 text-sm" label="Libellé">
                  <Input name="label"
                    maxLength={50}
                    defaultValue={editingContact === 'create' ? '' : (editingContact.label ?? '')}
                    inputSize="sm"
                  />
                </FormField>
                <label className="inline-flex items-center gap-2 text-sm">
                  <Input
                    type="checkbox"
                    name="isPrimary"
                    defaultChecked={editingContact !== 'create' && editingContact.isPrimary}
                  />
                  Contact principal
                </label>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="secondary" size="sm"
                    onClick={() => setEditingContact(null)}
                  >
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    disabled={contactMutation.isPending}
                    variant="primary" size="sm"
                  >
                    Enregistrer
                  </Button>
                </div>
              </Card>
            )}
          </Card>

          <Card as="section" className="grid min-w-0 gap-3 p-3 sm:p-4">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold">Comptes clients</h3>
              {party.status === 'ACTIVE' && (
                <Button
                  type="button"
                  variant="primary" size="sm" className="w-full sm:w-auto"
                  onClick={() => setShowUserForm((visible) => !visible)}
                >
                  <UserPlusIcon size={14} aria-hidden="true" />
                  Ajouter un compte
                </Button>
              )}
            </div>

            {showUserForm && (
              <Card as="form" className="grid min-w-0 gap-3 p-3" onSubmit={submitUser}>
                <FormField className="grid gap-1 text-sm" label="E-mail">
                  <Input name="email" type="email" required inputSize="sm" />
                </FormField>
                <FormField className="grid gap-1 text-sm" label="Mot de passe temporaire">
                  <Input name="password"
                    type="password"
                    required
                    minLength={8}
                    inputSize="sm"
                  />
                </FormField>
                <FormField className="grid gap-1 text-sm" label="Téléphone">
                  <Input name="phoneNumber" inputSize="sm" />
                </FormField>
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={userMutation.isPending}
                    variant="primary" size="sm"
                  >
                    Créer le compte
                  </Button>
                </div>
              </Card>
            )}

            {usersQuery.isPending ? (
              <p className="text-sm text-muted-foreground">Chargement des comptes…</p>
            ) : users.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#d5dfd9] p-3 text-sm text-muted-foreground">
                Aucun compte client.
              </p>
            ) : (
              <div className="grid gap-2">
                {users.map((user) => (
                  <Card as="article" key={user.id} className="min-w-0 p-3">
                    <strong className="block break-words text-sm">{user.email}</strong>
                    <small className="text-muted-foreground">
                      {user.isActive ? 'Actif' : 'Inactif'}
                      {user.phoneNumber ? ` · ${user.phoneNumber}` : ''}
                    </small>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        </div>
      </Card>
    </div>
  );
}

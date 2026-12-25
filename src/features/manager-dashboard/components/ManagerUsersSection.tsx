import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { EditIcon, TeamIcon, CloseIcon, EyeIcon } from '@/components/ui/icons';
import { identityAdminApi } from '@/services/identityAdmin.api';
import { usersApi } from '@/services/users.api';
import type { User } from '@/types/auth';
import FormField from '@/components/ui/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

const fieldClass = 'grid gap-1.5 text-[11px] font-bold text-[#171717] dark:text-[#f4f4f4]';
const emptyStateClass =
  'm-0 rounded-xl border border-dashed border-[#e5e5e5] px-3.5 py-[18px] text-center text-[13px] text-[#737373] dark:border-[#2e2e2e] dark:text-[#a3a3a3]';
const errorClass = 'text-[#dc2626]';

function getInitials(email: string): string {
  return email
    .split('@', 1)[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase('fr-FR'))
    .join('');
}

export default function ManagerUsersSection() {
  const queryClient = useQueryClient();
  const [selectedUserId, setSelectedUserId] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const usersQuery = useQuery({
    queryKey: ['manager-dashboard', 'tenant-users'],
    queryFn: usersApi.listTenantUsers,
  });
  const selectedUserQuery = useQuery({
    queryKey: ['manager-dashboard', 'tenant-user', selectedUserId],
    queryFn: () => identityAdminApi.getUser(selectedUserId),
    enabled: Boolean(selectedUserId),
  });
  const updateUserMutation = useMutation({
    mutationFn: ({ id, email, phoneNumber }: { id: string; email: string; phoneNumber: string }) =>
      identityAdminApi.updateUser(id, {
        email,
        phoneNumber: phoneNumber || undefined,
      }),
    onSuccess: async () => {
      setEditingUser(null);
      await queryClient.invalidateQueries({ queryKey: ['manager-dashboard', 'tenant-users'] });
    },
  });
  const deactivateUserMutation = useMutation({
    mutationFn: (id: string) => identityAdminApi.deactivateUser(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['manager-dashboard', 'tenant-users'] }),
  });
  const activateUserMutation = useMutation({
    mutationFn: (id: string) => identityAdminApi.activateUser(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['manager-dashboard', 'tenant-users'] }),
  });
  const users = usersQuery.data?.data ?? [];
  const isStatusMutationPending =
    deactivateUserMutation.isPending || activateUserMutation.isPending;

  function submitEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingUser) return;

    const formData = new FormData(event.currentTarget);
    updateUserMutation.mutate({
      id: editingUser.id,
      email: String(formData.get('email') ?? '').trim(),
      phoneNumber: String(formData.get('phoneNumber') ?? '').trim(),
    });
  }

  return (
    <Card as="section" className="p-[22px]" id="manager-users">
      <div className="mb-[17px] flex items-center justify-between gap-5">
        <div>
          <span className="mb-1.5 block text-[10px] font-[750] tracking-[0.12em] text-[#111111] uppercase dark:text-[#f4f4f4]">
            Équipe du tenant
          </span>
          <h2 className="m-0 text-lg tracking-[-0.04em]">Utilisateurs</h2>
        </div>
        <TeamIcon size={19} aria-hidden="true" />
      </div>

      {usersQuery.isPending ? (
        <p className={emptyStateClass} role="status">
          Chargement des utilisateurs...
        </p>
      ) : usersQuery.isError ? (
        <p
          className="m-0 rounded-xl border border-dashed border-[#f5c2c2] px-3.5 py-[18px] text-center text-[13px] text-[#dc2626]"
          role="alert"
        >
          Impossible de charger les utilisateurs.
        </p>
      ) : users.length === 0 ? (
        <p className={emptyStateClass}>Aucun utilisateur trouvé.</p>
      ) : (
        <div className="grid gap-2.5">
          {users.map((user) => (
            <Card as="article" className="flex min-h-16 flex-wrap items-center gap-3 px-[13px] py-[11px]" key={user.id}>
              <span
                className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full bg-[#f0f0f0] text-[11px] font-[750] text-[#111111] dark:text-[#f4f4f4]"
                aria-hidden="true"
              >
                {getInitials(user.email)}
              </span>
              <span className="grid min-w-0 flex-1 gap-1">
                <strong className="overflow-hidden text-xs text-ellipsis whitespace-nowrap">
                  {user.email}
                </strong>
                <small className="text-[10px] text-[#737373] dark:text-[#a3a3a3]">
                  {user.workerType?.label ?? user.workerType?.code ?? 'Utilisateur'}
                </small>
              </span>
              <span
                className={`shrink-0 rounded-full px-[9px] py-[5px] text-[9px] font-bold ${
                  user.isActive
                    ? 'bg-[#f0f0f0] text-[#111111] dark:text-[#f4f4f4]'
                    : 'bg-[#f4f4f4] text-[#737373] dark:text-[#a3a3a3]'
                }`}
              >
                {user.isActive ? 'Actif' : 'Inactif'}
              </span>
              <div className="flex w-full flex-wrap gap-2 border-t border-[#e5e5e5] pt-2.5 dark:border-[#2e2e2e]">
                <Button
                  variant="secondary" size="sm"
                  type="button"
                  onClick={() => setSelectedUserId(user.id)}
                >
                  <EyeIcon size={15} aria-hidden="true" />
                  Voir
                </Button>
                <Button
                  variant="secondary" size="sm"
                  type="button"
                  onClick={() => setEditingUser(user)}
                >
                  <EditIcon size={15} aria-hidden="true" />
                  Modifier
                </Button>
                <Button
                  variant={user.isActive ? 'danger' : 'secondary'}
                  size="sm"
                  type="button"
                  disabled={isStatusMutationPending}
                  onClick={() =>
                    (user.isActive ? deactivateUserMutation : activateUserMutation).mutate(user.id)
                  }
                >
                  {user.isActive ? 'Désactiver' : 'Activer'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {selectedUserId && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <Button
            variant="plain"
            className="absolute inset-0 border-0 bg-[rgb(17_17_17_/_58%)] backdrop-blur-[4px]"
            type="button"
            aria-label="Fermer les détails"
            onClick={() => setSelectedUserId('')}
          />
          <Card as="section" className="relative w-[min(100%,480px)] p-5" role="dialog" aria-modal="true" aria-labelledby="manager-user-details-title">
            <header className="mb-[18px] flex items-start justify-between gap-4">
              <div>
                <span className="mb-1.5 block text-[10px] font-[750] tracking-[0.12em] text-[#111111] uppercase dark:text-[#f4f4f4]">
                  Détails utilisateur
                </span>
                <h2
                  id="manager-user-details-title"
                  className="m-0 text-lg [overflow-wrap:anywhere]"
                >
                  Informations du compte
                </h2>
              </div>
              <Button
                variant="icon"
                type="button"
                aria-label="Fermer"
                onClick={() => setSelectedUserId('')}
              >
                <CloseIcon size={18} aria-hidden="true" />
              </Button>
            </header>
            {selectedUserQuery.isPending ? (
              <p role="status">Chargement...</p>
            ) : selectedUserQuery.isError ? (
              <p className={errorClass} role="alert">
                Impossible de charger cet utilisateur.
              </p>
            ) : (
              <dl className="m-0 grid gap-2.5">
                <div className="grid gap-1 rounded-[10px] bg-[#f5f5f5] px-3 py-[11px] dark:bg-[#111111]">
                  <dt className="text-[10px] font-bold text-[#737373] uppercase dark:text-[#a3a3a3]">
                    E-mail
                  </dt>
                  <dd className="m-0 text-xs [overflow-wrap:anywhere]">
                    {selectedUserQuery.data?.email}
                  </dd>
                </div>
                <div className="grid gap-1 rounded-[10px] bg-[#f5f5f5] px-3 py-[11px] dark:bg-[#111111]">
                  <dt className="text-[10px] font-bold text-[#737373] uppercase dark:text-[#a3a3a3]">
                    Téléphone
                  </dt>
                  <dd className="m-0 text-xs [overflow-wrap:anywhere]">
                    {selectedUserQuery.data?.phoneNumber || 'Non renseigné'}
                  </dd>
                </div>
                <div className="grid gap-1 rounded-[10px] bg-[#f5f5f5] px-3 py-[11px] dark:bg-[#111111]">
                  <dt className="text-[10px] font-bold text-[#737373] uppercase dark:text-[#a3a3a3]">
                    Type de travailleur
                  </dt>
                  <dd className="m-0 text-xs [overflow-wrap:anywhere]">
                    {selectedUserQuery.data?.workerType?.label ??
                      selectedUserQuery.data?.workerType?.code ??
                      'Non renseigné'}
                  </dd>
                </div>
                <div className="grid gap-1 rounded-[10px] bg-[#f5f5f5] px-3 py-[11px] dark:bg-[#111111]">
                  <dt className="text-[10px] font-bold text-[#737373] uppercase dark:text-[#a3a3a3]">
                    Statut
                  </dt>
                  <dd className="m-0 text-xs [overflow-wrap:anywhere]">
                    {selectedUserQuery.data?.isActive ? 'Actif' : 'Inactif'}
                  </dd>
                </div>
              </dl>
            )}
          </Card>
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <Button
            variant="plain"
            className="absolute inset-0 border-0 bg-[rgb(17_17_17_/_58%)] backdrop-blur-[4px]"
            type="button"
            aria-label="Fermer le formulaire"
            onClick={() => setEditingUser(null)}
          />
          <Card as="section" className="relative w-[min(100%,480px)] p-5" role="dialog" aria-modal="true" aria-labelledby="manager-user-edit-title">
            <header className="mb-[18px] flex items-start justify-between gap-4">
              <div>
                <span className="mb-1.5 block text-[10px] font-[750] tracking-[0.12em] text-[#111111] uppercase dark:text-[#f4f4f4]">
                  Modifier l’utilisateur
                </span>
                <h2 id="manager-user-edit-title" className="m-0 text-lg [overflow-wrap:anywhere]">
                  {editingUser.email}
                </h2>
              </div>
              <Button
                variant="icon"
                type="button"
                aria-label="Fermer"
                onClick={() => setEditingUser(null)}
              >
                <CloseIcon size={18} aria-hidden="true" />
              </Button>
            </header>
            <form className="grid gap-3.5" onSubmit={submitEdit}>
              <FormField className={fieldClass} label="E-mail">
                <Input name="email"
                  type="email"
                  required
                  defaultValue={editingUser.email}
                />
              </FormField>
              <FormField className={fieldClass} label="Téléphone">
                <Input name="phoneNumber"
                  type="tel"
                  defaultValue={editingUser.phoneNumber ?? ''}
                />
              </FormField>
              {updateUserMutation.isError && (
                <p className={errorClass} role="alert">
                  Impossible de modifier cet utilisateur.
                </p>
              )}
              <Button
                variant="primary" className="w-full"
                type="submit"
                disabled={updateUserMutation.isPending}
              >
                {updateUserMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </form>
          </Card>
        </div>
      )}

      {(deactivateUserMutation.isError || activateUserMutation.isError) && (
        <p className={errorClass} role="alert">
          Impossible de modifier le statut de cet utilisateur.
        </p>
      )}
    </Card>
  );
}

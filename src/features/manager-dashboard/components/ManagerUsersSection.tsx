import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, Pencil, UsersRound, X } from 'lucide-react';
import { identityAdminApi } from '@/services/identityAdmin.api';
import { usersApi } from '@/services/users.api';
import type { User } from '@/types/auth';
import FormField from '@/components/ui/FormField';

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
    <section className="manager-dashboard__panel manager-users" id="manager-users">
      <div className="manager-dashboard__section-heading">
        <div>
          <span className="manager-dashboard__eyebrow">Équipe du tenant</span>
          <h2>Utilisateurs</h2>
        </div>
        <UsersRound size={19} aria-hidden="true" />
      </div>

      {usersQuery.isPending ? (
        <p className="manager-dashboard__empty-state" role="status">
          Chargement des utilisateurs...
        </p>
      ) : usersQuery.isError ? (
        <p className="manager-dashboard__empty-state manager-users__error" role="alert">
          Impossible de charger les utilisateurs.
        </p>
      ) : users.length === 0 ? (
        <p className="manager-dashboard__empty-state">Aucun utilisateur trouvé.</p>
      ) : (
        <div className="manager-users__list">
          {users.map((user) => (
            <article className="manager-users__item" key={user.id}>
              <span className="manager-users__avatar" aria-hidden="true">
                {getInitials(user.email)}
              </span>
              <span className="manager-users__identity">
                <strong>{user.email}</strong>
                <small>{user.workerType?.label ?? user.workerType?.code ?? 'Utilisateur'}</small>
              </span>
              <span
                className={`manager-users__status ${
                  user.isActive ? 'manager-users__status--active' : ''
                }`}
              >
                {user.isActive ? 'Actif' : 'Inactif'}
              </span>
              <div className="manager-users__actions">
                <button type="button" onClick={() => setSelectedUserId(user.id)}>
                  <Eye size={15} aria-hidden="true" />
                  Voir
                </button>
                <button type="button" onClick={() => setEditingUser(user)}>
                  <Pencil size={15} aria-hidden="true" />
                  Modifier
                </button>
                <button
                  className={user.isActive ? 'manager-users__deactivate' : ''}
                  type="button"
                  disabled={isStatusMutationPending}
                  onClick={() =>
                    (user.isActive ? deactivateUserMutation : activateUserMutation).mutate(user.id)
                  }
                >
                  {user.isActive ? 'Désactiver' : 'Activer'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedUserId && (
        <div className="manager-users__overlay">
          <button
            className="manager-users__backdrop"
            type="button"
            aria-label="Fermer les détails"
            onClick={() => setSelectedUserId('')}
          />
          <section
            className="manager-users__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manager-user-details-title"
          >
            <header>
              <div>
                <span className="manager-dashboard__eyebrow">Détails utilisateur</span>
                <h2 id="manager-user-details-title">Informations du compte</h2>
              </div>
              <button type="button" aria-label="Fermer" onClick={() => setSelectedUserId('')}>
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            {selectedUserQuery.isPending ? (
              <p role="status">Chargement...</p>
            ) : selectedUserQuery.isError ? (
              <p className="manager-users__error" role="alert">
                Impossible de charger cet utilisateur.
              </p>
            ) : (
              <dl>
                <div>
                  <dt>E-mail</dt>
                  <dd>{selectedUserQuery.data?.email}</dd>
                </div>
                <div>
                  <dt>Téléphone</dt>
                  <dd>{selectedUserQuery.data?.phoneNumber || 'Non renseigné'}</dd>
                </div>
                <div>
                  <dt>Type de travailleur</dt>
                  <dd>
                    {selectedUserQuery.data?.workerType?.label ??
                      selectedUserQuery.data?.workerType?.code ??
                      'Non renseigné'}
                  </dd>
                </div>
                <div>
                  <dt>Statut</dt>
                  <dd>{selectedUserQuery.data?.isActive ? 'Actif' : 'Inactif'}</dd>
                </div>
              </dl>
            )}
          </section>
        </div>
      )}

      {editingUser && (
        <div className="manager-users__overlay">
          <button
            className="manager-users__backdrop"
            type="button"
            aria-label="Fermer le formulaire"
            onClick={() => setEditingUser(null)}
          />
          <section
            className="manager-users__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manager-user-edit-title"
          >
            <header>
              <div>
                <span className="manager-dashboard__eyebrow">Modifier l’utilisateur</span>
                <h2 id="manager-user-edit-title">{editingUser.email}</h2>
              </div>
              <button type="button" aria-label="Fermer" onClick={() => setEditingUser(null)}>
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <form className="manager-users__form" onSubmit={submitEdit}>
              <FormField label="E-mail">
                <input name="email" type="email" required defaultValue={editingUser.email} />
              </FormField>
              <FormField label="Téléphone">
                <input name="phoneNumber" type="tel" defaultValue={editingUser.phoneNumber ?? ''} />
              </FormField>
              {updateUserMutation.isError && (
                <p className="manager-users__error" role="alert">
                  Impossible de modifier cet utilisateur.
                </p>
              )}
              <button type="submit" disabled={updateUserMutation.isPending}>
                {updateUserMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </form>
          </section>
        </div>
      )}

      {(deactivateUserMutation.isError || activateUserMutation.isError) && (
        <p className="manager-users__error" role="alert">
          Impossible de modifier le statut de cet utilisateur.
        </p>
      )}
    </section>
  );
}

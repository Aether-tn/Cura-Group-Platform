import { useQuery } from '@tanstack/react-query';
import { UsersRound } from 'lucide-react';
import { usersApi } from '@/api/users.api';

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
  const usersQuery = useQuery({
    queryKey: ['manager-dashboard', 'tenant-users'],
    queryFn: usersApi.listTenantUsers,
  });
  const users = usersQuery.data?.data ?? [];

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
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

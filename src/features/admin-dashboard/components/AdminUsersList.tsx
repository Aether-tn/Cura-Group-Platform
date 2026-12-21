import type { User } from '@/types/auth';
import { useTranslation } from 'react-i18next';
import { AdminError, AdminPagination } from './AdminIdentityConsole.shared';
import { getUserInitials } from './adminUsersFormatting';
import { adminInputClass, adminSecondaryButtonClass } from './adminIdentityStyles';
import FormField from '@/components/ui/FormField';

function getRoleLabel(user: User): string {
  const code = user.workerType?.code?.toLocaleUpperCase() ?? '';
  if (code.includes('ADMIN')) return 'Admin';
  if (code.includes('MANAGER')) return 'Manager';
  if (code.includes('SUPERVISOR')) return 'Supervisor';
  if (code.includes('USER')) return 'User';
  if (code.includes('VISITOR')) return 'Visitor';
  return user.workerType?.label ?? code;
}

export default function AdminUsersList({
  users,
  selectedUserId,
  page,
  totalPages,
  search,
  statusFilter,
  isPending,
  error,
  isMutationPending,
  onPageChange,
  onSearchChange,
  onStatusFilterChange,
  onSelectUser,
  onToggleStatus,
}: {
  users: User[];
  selectedUserId: string;
  page: number;
  totalPages: number;
  search: string;
  statusFilter: string;
  isPending: boolean;
  error: unknown;
  isMutationPending: boolean;
  onPageChange: (page: number) => void;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onSelectUser: (userId: string) => void;
  onToggleStatus: (user: User) => void;
}) {
  const { t } = useTranslation();

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row">
        <FormField
          className="flex-1 space-y-1.5 text-sm"
          label={t('identity.dashboard.admin.access.searchUsers')}
          labelAsSpan
        >
          <input
            className={adminInputClass}
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t('identity.dashboard.admin.access.email')}
          />
        </FormField>
        <FormField
          className="space-y-1.5 text-sm sm:w-48"
          label={t('identity.dashboard.admin.access.status')}
          labelAsSpan
        >
          <select
            className={adminInputClass}
            value={statusFilter}
            onChange={(event) => onStatusFilterChange(event.target.value)}
          >
            <option value="">{t('identity.dashboard.admin.access.allStatuses')}</option>
            <option value="active">{t('identity.dashboard.admin.active')}</option>
            <option value="inactive">{t('identity.dashboard.admin.inactive')}</option>
          </select>
        </FormField>
      </div>

      <AdminError error={error} />
      {isPending ? (
        <p className="py-8 text-center text-sm text-muted-foreground" role="status">
          {t('common.loading')}
        </p>
      ) : users.length ? (
        <>
          <div className="admin-users-mobile-list md:hidden">
            {users.map((adminUser) => (
              <article key={adminUser.id} className="admin-users-mobile-card">
                <span className="admin-users-mobile-card__avatar" aria-hidden="true">
                  {getUserInitials(adminUser.email)}
                </span>
                <div className="admin-users-mobile-card__identity">
                  <strong>{adminUser.email.split('@')[0]}</strong>
                  <small>{adminUser.email}</small>
                </div>
                <div className="admin-users-mobile-card__meta">
                  <span
                    className={`admin-users-mobile-card__role admin-users-mobile-card__role--${getRoleLabel(adminUser).toLocaleLowerCase()}`}
                  >
                    {getRoleLabel(adminUser)}
                  </span>
                  <span
                    className={`admin-users-mobile-card__status ${
                      adminUser.isActive ? 'is-active' : 'is-inactive'
                    }`}
                  >
                    {t(
                      adminUser.isActive
                        ? 'identity.dashboard.admin.active'
                        : 'identity.dashboard.admin.inactive'
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label={`${t('identity.dashboard.admin.access.details')}: ${adminUser.email}`}
                  onClick={() => onSelectUser(adminUser.id)}
                >
                  {t('identity.dashboard.admin.access.details')}
                </button>
              </article>
            ))}
            <div className="admin-users-mobile-pagination">
              <AdminPagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
            </div>
          </div>
          <div className="admin-users-table-wrap hidden overflow-x-auto rounded-lg border border-border md:block">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    {t('identity.dashboard.admin.access.user')}
                  </th>
                  <th scope="col" className="px-4 py-3">
                    {t('identity.dashboard.admin.access.workerType')}
                  </th>
                  <th scope="col" className="px-4 py-3">
                    {t('identity.dashboard.admin.access.created')}
                  </th>
                  <th scope="col" className="px-4 py-3">
                    {t('identity.dashboard.admin.access.status')}
                  </th>
                  <th scope="col" className="px-4 py-3">
                    {t('identity.dashboard.admin.access.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((adminUser) => (
                  <tr key={adminUser.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{adminUser.email}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {adminUser.workerType?.label ?? adminUser.workerType?.code ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
                        new Date(adminUser.createdAt)
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          adminUser.isActive
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {t(
                          adminUser.isActive
                            ? 'identity.dashboard.admin.active'
                            : 'identity.dashboard.admin.inactive'
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          className={adminSecondaryButtonClass}
                          type="button"
                          aria-expanded={selectedUserId === adminUser.id}
                          onClick={() => onSelectUser(adminUser.id)}
                        >
                          {t('identity.dashboard.admin.access.details')}
                        </button>
                        <button
                          className={adminSecondaryButtonClass}
                          type="button"
                          disabled={isMutationPending}
                          onClick={() => onToggleStatus(adminUser)}
                        >
                          {t(
                            adminUser.isActive
                              ? 'identity.dashboard.admin.access.deactivate'
                              : 'identity.dashboard.admin.access.activate'
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <AdminPagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
          </div>
        </>
      ) : (
        <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          {t('identity.dashboard.admin.access.noUsers')}
        </p>
      )}
    </>
  );
}

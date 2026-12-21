import { useTranslation } from 'react-i18next';
import type { DashboardUser } from '@/services/users.api';
import { Skeleton } from '@/components/ui/skeleton';

function formatRecentUserDate(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export default function AdminRecentUsers({
  users,
  total,
  showTotal,
  isLoading,
  isError,
}: {
  users: DashboardUser[];
  total: number;
  showTotal: boolean;
  isLoading: boolean;
  isError: boolean;
}) {
  const { t } = useTranslation();

  return (
    <section
      className="admin-dashboard__recent overflow-hidden rounded-xl border border-border bg-card shadow-sm"
      aria-labelledby="admin-recent-users-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 id="admin-recent-users-title" className="font-semibold">
            {t('identity.dashboard.admin.recentUsers')}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('identity.dashboard.admin.recentUsersDescription')}
          </p>
        </div>
        {showTotal && (
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            {t('identity.dashboard.admin.totalUsersCount', { count: total })}
          </span>
        )}
      </div>

      {isLoading ? (
        <ul className="divide-y divide-border" aria-label={t('common.loading')}>
          {Array.from({ length: 3 }, (_, index) => (
            <li key={index} className="flex items-center gap-4 px-5 py-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48 max-w-full" />
                <Skeleton className="h-3 w-32" />
              </div>
            </li>
          ))}
        </ul>
      ) : users.length ? (
        <ul className="divide-y divide-border">
          {users.map((recentUser) => (
            <li
              key={recentUser.id}
              className="admin-dashboard__recent-user flex flex-wrap items-center gap-3 px-5 py-4 sm:flex-nowrap"
            >
              <span
                aria-hidden="true"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
              >
                {recentUser.email.slice(0, 2).toLocaleUpperCase('fr-FR')}
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block truncate text-sm font-medium">{recentUser.email}</strong>
                <small className="text-muted-foreground">
                  {recentUser.workerType?.label ??
                    recentUser.workerType?.code ??
                    t('identity.dashboard.admin.administrator')}
                  {' · '}
                  {formatRecentUserDate(recentUser.createdAt)}
                </small>
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  recentUser.isActive
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {t(
                  recentUser.isActive
                    ? 'identity.dashboard.admin.active'
                    : 'identity.dashboard.admin.inactive'
                )}
              </span>
            </li>
          ))}
        </ul>
      ) : isError ? null : (
        <p className="px-5 py-8 text-center text-sm text-muted-foreground">
          {t('identity.dashboard.admin.noUsers')}
        </p>
      )}
    </section>
  );
}

import { Card } from '@/components/ui/card';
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
    <Card as="section" className="admin-dashboard__recent overflow-hidden" aria-labelledby="admin-recent-users-title">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e5e5] px-5 py-4 max-md:min-h-[52px] max-md:px-3 max-md:py-2.5 dark:border-[#2e2e2e]">
        <div>
          <h2 id="admin-recent-users-title" className="font-semibold max-md:text-xs">
            {t('identity.dashboard.admin.recentUsers')}
          </h2>
          <p className="mt-1 text-sm text-[#737373] max-md:mt-0.5 max-md:text-[9px] dark:text-[#a3a3a3]">
            {t('identity.dashboard.admin.recentUsersDescription')}
          </p>
        </div>
        {showTotal && (
          <span className="rounded-full bg-[#f0f0f0] px-3 py-1 text-xs font-medium text-[#737373] max-md:px-[7px] max-md:py-1 max-md:text-[9px] dark:bg-[#2a2a2a] dark:text-[#a3a3a3]">
            {t('identity.dashboard.admin.totalUsersCount', { count: total })}
          </span>
        )}
      </div>

      {isLoading ? (
        <ul
          className="divide-y divide-[#e5e5e5] dark:divide-[#2e2e2e]"
          aria-label={t('common.loading')}
        >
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
        <ul className="divide-y divide-[#e5e5e5] dark:divide-[#2e2e2e]">
          {users.map((recentUser) => (
            <li
              key={recentUser.id}
              className="admin-dashboard__recent-user flex flex-wrap items-center gap-3 px-5 py-4 sm:flex-nowrap max-md:min-h-[54px] max-md:flex-nowrap max-md:gap-[9px] max-md:px-3 max-md:py-[9px]"
            >
              <span
                aria-hidden="true"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#111111]/10 text-sm font-semibold text-[#111111] max-md:h-[30px] max-md:w-[30px] max-md:text-[10px] dark:bg-[#f4f4f4]/10 dark:text-[#f4f4f4]"
              >
                {recentUser.email.slice(0, 2).toLocaleUpperCase('fr-FR')}
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block truncate text-sm font-medium max-md:text-[10px]">
                  {recentUser.email}
                </strong>
                <small className="text-[#737373] max-md:text-[9px] dark:text-[#a3a3a3]">
                  {recentUser.workerType?.label ??
                    recentUser.workerType?.code ??
                    t('identity.dashboard.admin.administrator')}
                  {' · '}
                  {formatRecentUserDate(recentUser.createdAt)}
                </small>
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium max-md:shrink-0 max-md:px-1.5 max-md:py-[3px] max-md:text-[8px] ${
                  recentUser.isActive
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[#f0f0f0] text-[#737373] dark:bg-[#2a2a2a] dark:text-[#a3a3a3]'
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
        <p className="px-5 py-8 text-center text-sm text-[#737373] dark:text-[#a3a3a3]">
          {t('identity.dashboard.admin.noUsers')}
        </p>
      )}
    </Card>
  );
}

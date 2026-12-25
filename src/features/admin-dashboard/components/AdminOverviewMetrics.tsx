import { Card } from '@/components/ui/card';
import { AlertIcon, TeamIcon, BriefcaseIcon } from '@/components/ui/icons';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';

function DashboardMetric({
  title,
  value,
  description,
  icon: Icon,
  isLoading,
}: {
  title: string;
  value: number | undefined;
  description: string;
  icon: typeof TeamIcon;
  isLoading: boolean;
}) {
  return (
    <Card as="article" className="p-5 max-md:min-w-0 max-md:p-2.5">
      <div className="flex items-start justify-between gap-4 max-md:gap-1">
        <div>
          <p className="text-sm font-medium text-[#737373] max-md:overflow-hidden max-md:text-[9px] max-md:leading-[1.25] max-md:text-ellipsis max-md:whitespace-nowrap dark:text-[#a3a3a3]">
            {title}
          </p>
          {isLoading ? (
            <Skeleton className="mt-3 h-9 w-20" />
          ) : (
            <p className="mt-2 text-3xl font-semibold tracking-tight max-md:mt-[5px] max-md:text-[21px] max-md:leading-[1.1]">
              {value ?? '—'}
            </p>
          )}
          <p className="mt-2 text-sm text-[#737373] max-md:hidden dark:text-[#a3a3a3]">
            {description}
          </p>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#111111]/10 text-[#111111] max-md:hidden dark:bg-[#f4f4f4]/10 dark:text-[#f4f4f4]">
          <Icon aria-hidden="true" size={20} />
        </span>
      </div>
    </Card>
  );
}

export default function AdminOverviewMetrics({
  totalUsers,
  activeServices,
  inactiveServices,
  usersLoading,
  servicesLoading,
}: {
  totalUsers: number | undefined;
  activeServices: number | undefined;
  inactiveServices: number | undefined;
  usersLoading: boolean;
  servicesLoading: boolean;
}) {
  const { t } = useTranslation();

  return (
    <div className="admin-dashboard__metrics grid gap-4 sm:grid-cols-2 xl:grid-cols-3 max-md:grid-cols-3 max-md:gap-2">
      <DashboardMetric
        title={t('identity.dashboard.admin.totalUsers')}
        value={totalUsers}
        description={t('identity.dashboard.admin.totalUsersDescription')}
        icon={TeamIcon}
        isLoading={usersLoading}
      />
      <DashboardMetric
        title={t('identity.dashboard.admin.activeServices')}
        value={activeServices}
        description={t('identity.dashboard.admin.activeServicesDescription')}
        icon={BriefcaseIcon}
        isLoading={servicesLoading}
      />
      <DashboardMetric
        title={t('identity.dashboard.admin.inactiveServices')}
        value={inactiveServices}
        description={t('identity.dashboard.admin.inactiveServicesDescription')}
        icon={AlertIcon}
        isLoading={servicesLoading}
      />
    </div>
  );
}

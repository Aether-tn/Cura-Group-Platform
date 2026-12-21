import { BriefcaseBusiness, CircleAlert, Users } from 'lucide-react';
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
  icon: typeof Users;
  isLoading: boolean;
}) {
  return (
    <article className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          {isLoading ? (
            <Skeleton className="mt-3 h-9 w-20" />
          ) : (
            <p className="mt-2 text-3xl font-semibold tracking-tight">{value ?? '—'}</p>
          )}
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon aria-hidden="true" size={20} />
        </span>
      </div>
    </article>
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
    <div className="admin-dashboard__metrics grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <DashboardMetric
        title={t('identity.dashboard.admin.totalUsers')}
        value={totalUsers}
        description={t('identity.dashboard.admin.totalUsersDescription')}
        icon={Users}
        isLoading={usersLoading}
      />
      <DashboardMetric
        title={t('identity.dashboard.admin.activeServices')}
        value={activeServices}
        description={t('identity.dashboard.admin.activeServicesDescription')}
        icon={BriefcaseBusiness}
        isLoading={servicesLoading}
      />
      <DashboardMetric
        title={t('identity.dashboard.admin.inactiveServices')}
        value={inactiveServices}
        description={t('identity.dashboard.admin.inactiveServicesDescription')}
        icon={CircleAlert}
        isLoading={servicesLoading}
      />
    </div>
  );
}

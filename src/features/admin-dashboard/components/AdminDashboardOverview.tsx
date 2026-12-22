import { Card } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { serviceCatalogApi, type ServiceCatalogNode } from '@/services/serviceCatalog.api';
import { usersApi } from '@/services/users.api';
import { useAuthStore } from '@/app/store';
import AdminOverviewHeader from './AdminOverviewHeader';
import AdminOverviewMetrics from './AdminOverviewMetrics';
import AdminOverviewShortcuts from './AdminOverviewShortcuts';
import AdminRecentUsers from './AdminRecentUsers';

const adminOverviewStaleTime = 5 * 60 * 1000;

function countServices(nodes: ServiceCatalogNode[]): { active: number; inactive: number } {
  let active = 0;
  let total = 0;

  for (const node of nodes) {
    const childCounts = countServices(node.children);
    total += 1 + childCounts.active + childCounts.inactive;
    active += (node.isActive && !node.archivedAt ? 1 : 0) + childCounts.active;
  }

  return { active, inactive: total - active };
}

export default function AdminDashboardOverview({
  displayName,
  initials,
}: {
  displayName: string;
  initials: string;
}) {
  const { t } = useTranslation();
  const tenantId = useAuthStore((state) => state.tenantId);
  const usersQuery = useQuery({
    queryKey: ['admin-dashboard', 'recent-users', tenantId],
    queryFn: async () => {
      const response = await usersApi.listRecent();
      if (!response.meta?.pagination) {
        throw new Error(t('identity.dashboard.admin.paginationUnavailable'));
      }
      return response;
    },
    staleTime: adminOverviewStaleTime,
  });
  const servicesQuery = useQuery({
    queryKey: ['admin-dashboard', 'service-tree', tenantId],
    queryFn: serviceCatalogApi.getTree,
    staleTime: adminOverviewStaleTime,
  });
  const serviceCounts = servicesQuery.data ? countServices(servicesQuery.data) : undefined;

  return (
    <section
      className="admin-dashboard mx-auto w-full max-w-7xl space-y-7 max-md:grid max-md:min-h-svh max-md:gap-4 max-md:space-y-0 max-md:bg-[#f5f5f5] max-md:px-3.5 max-md:pt-[max(14px,env(safe-area-inset-top))] max-md:pb-[calc(92px+env(safe-area-inset-bottom))] max-md:text-[#171717] dark:max-md:bg-[#111111] dark:max-md:text-[#f4f4f4]"
      id="admin-dashboard"
    >
      <AdminOverviewHeader displayName={displayName} initials={initials} />
      <AdminOverviewMetrics
        totalUsers={usersQuery.data?.meta?.pagination?.total}
        activeServices={serviceCounts?.active}
        inactiveServices={serviceCounts?.inactive}
        usersLoading={usersQuery.isPending}
        servicesLoading={servicesQuery.isPending}
      />
      <AdminOverviewShortcuts />
      {(usersQuery.isError || servicesQuery.isError) && (
        <Card as="div" className="border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive" role="alert">
          <p className="font-medium">{t('identity.dashboard.admin.loadError')}</p>
          {usersQuery.isError && <p className="mt-1">{usersQuery.error.message}</p>}
          {servicesQuery.isError && <p className="mt-1">{servicesQuery.error.message}</p>}
        </Card>
      )}
      <AdminRecentUsers
        users={usersQuery.data?.data ?? []}
        total={usersQuery.data?.meta?.pagination?.total ?? 0}
        showTotal={usersQuery.data !== undefined}
        isLoading={usersQuery.isPending}
        isError={usersQuery.isError}
      />
    </section>
  );
}

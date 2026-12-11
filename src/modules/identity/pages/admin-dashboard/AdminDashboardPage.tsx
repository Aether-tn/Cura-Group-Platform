import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BriefcaseBusiness, CircleAlert, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { serviceCatalogApi, type ServiceCatalogNode } from '@/api/serviceCatalog.api';
import { usersApi } from '@/api/users.api';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/store/authStore';
import AdminIdentityConsole from './components/AdminIdentityConsole';

function getDisplayName(email: string | undefined): string {
  const localPart = email?.split('@', 1)[0]?.trim();
  if (!localPart) return 'Admin';

  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toLocaleUpperCase('fr-FR')}${part.slice(1)}`)
    .join(' ');
}

function flattenServices(nodes: ServiceCatalogNode[]): ServiceCatalogNode[] {
  return nodes.flatMap((node) => [node, ...flattenServices(node.children)]);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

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

export default function AdminDashboardPage() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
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
  });
  const servicesQuery = useQuery({
    queryKey: ['admin-dashboard', 'service-tree', tenantId],
    queryFn: serviceCatalogApi.getTree,
  });

  const services = servicesQuery.data ? flattenServices(servicesQuery.data) : [];
  const activeServices = services.filter((service) => service.isActive && !service.archivedAt);
  const inactiveServices = services.length - activeServices.length;
  const displayName = getDisplayName(user?.email);

  return (
    <section className="mx-auto w-full max-w-7xl space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">
            {t('identity.dashboard.admin.eyebrow')}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {t('identity.dashboard.admin.greeting', { name: displayName })}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('identity.dashboard.admin.description')}
          </p>
        </div>
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          to="/services"
        >
          {t('identity.dashboard.admin.viewServices')}
          <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardMetric
          title={t('identity.dashboard.admin.totalUsers')}
          value={usersQuery.data?.meta?.pagination?.total}
          description={t('identity.dashboard.admin.totalUsersDescription')}
          icon={Users}
          isLoading={usersQuery.isPending}
        />
        <DashboardMetric
          title={t('identity.dashboard.admin.activeServices')}
          value={servicesQuery.data ? activeServices.length : undefined}
          description={t('identity.dashboard.admin.activeServicesDescription')}
          icon={BriefcaseBusiness}
          isLoading={servicesQuery.isPending}
        />
        <DashboardMetric
          title={t('identity.dashboard.admin.inactiveServices')}
          value={servicesQuery.data ? inactiveServices : undefined}
          description={t('identity.dashboard.admin.inactiveServicesDescription')}
          icon={CircleAlert}
          isLoading={servicesQuery.isPending}
        />
      </div>

      {(usersQuery.isError || servicesQuery.isError) && (
        <div
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
          role="alert"
        >
          <p className="font-medium">{t('identity.dashboard.admin.loadError')}</p>
          {usersQuery.isError && <p className="mt-1">{usersQuery.error.message}</p>}
          {servicesQuery.isError && <p className="mt-1">{servicesQuery.error.message}</p>}
        </div>
      )}

      <section
        className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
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
          {usersQuery.data && (
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              {t('identity.dashboard.admin.totalUsersCount', {
                count: usersQuery.data.meta?.pagination?.total ?? 0,
              })}
            </span>
          )}
        </div>

        {usersQuery.isPending ? (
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
        ) : usersQuery.data?.data.length ? (
          <ul className="divide-y divide-border">
            {usersQuery.data.data.map((recentUser) => (
              <li
                key={recentUser.id}
                className="flex flex-wrap items-center gap-3 px-5 py-4 sm:flex-nowrap"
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
                    {formatDate(recentUser.createdAt)}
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
        ) : usersQuery.isError ? null : (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">
            {t('identity.dashboard.admin.noUsers')}
          </p>
        )}
      </section>

      <AdminIdentityConsole />
    </section>
  );
}

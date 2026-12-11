import { useRef, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { identityAdminApi } from '@/api/identityAdmin.api';
import { useAuthStore } from '@/store/authStore';
import { AdminError, AdminPagination } from './AdminIdentityConsole.shared';
import {
  adminButtonClass,
  adminIdentityQueryKey,
  adminInputClass,
  adminSecondaryButtonClass,
} from './adminIdentityStyles';

const pageSize = 25;

export default function AdminPermissionsPanel() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((state) => state.tenantId);
  const [page, setPage] = useState(1);
  const [resourceFilter, setResourceFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [selectedPermissionId, setSelectedPermissionId] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const createFormRef = useRef<HTMLFormElement>(null);
  const permissionsQuery = useQuery({
    queryKey: [
      ...adminIdentityQueryKey(tenantId),
      'permissions',
      page,
      resourceFilter,
      actionFilter,
    ],
    queryFn: async () => {
      const response = await identityAdminApi.listPermissions({
        page,
        limit: pageSize,
        sort: 'resource:asc,action:asc',
        ...(resourceFilter.trim() ? { resource: resourceFilter.trim().toUpperCase() } : {}),
        ...(actionFilter.trim() ? { action: actionFilter.trim().toUpperCase() } : {}),
      });
      if (!response.meta?.pagination) {
        throw new Error(t('identity.dashboard.admin.access.paginationUnavailable'));
      }
      return response;
    },
  });
  const permissionQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'permission', selectedPermissionId],
    queryFn: () => identityAdminApi.getPermission(selectedPermissionId),
    enabled: Boolean(selectedPermissionId),
  });
  const permissionRolesQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'permission-roles', selectedPermissionId],
    queryFn: () => identityAdminApi.listPermissionRoles(selectedPermissionId),
    enabled: Boolean(selectedPermissionId),
  });
  const invalidateIdentity = () =>
    queryClient.invalidateQueries({ queryKey: adminIdentityQueryKey(tenantId) });
  const createMutation = useMutation({
    mutationFn: (input: { resource: string; action: string; description: string }) =>
      identityAdminApi.createPermission(input),
    onSuccess: async () => {
      createFormRef.current?.reset();
      await invalidateIdentity();
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => identityAdminApi.deletePermission(id),
    onSuccess: async () => {
      setConfirmDelete(false);
      setSelectedPermissionId('');
      await invalidateIdentity();
    },
  });

  function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    createMutation.mutate({
      resource: String(data.get('resource') ?? '')
        .trim()
        .toUpperCase(),
      action: String(data.get('action') ?? '')
        .trim()
        .toUpperCase(),
      description: String(data.get('description') ?? '').trim(),
    });
  }

  const permissions = permissionsQuery.data?.data ?? [];
  const totalPages = permissionsQuery.data?.meta?.pagination?.totalPages ?? 1;

  return (
    <div className="space-y-5">
      <details className="rounded-lg border border-border">
        <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">
          {t('identity.dashboard.admin.access.createPermission')}
        </summary>
        <form
          ref={createFormRef}
          className="grid gap-3 border-t border-border p-4 sm:grid-cols-2"
          onSubmit={submitCreate}
        >
          <label className="space-y-1.5 text-sm">
            <span>{t('identity.dashboard.admin.access.resource')}</span>
            <input
              className={adminInputClass}
              name="resource"
              required
              minLength={2}
              maxLength={50}
              pattern="[A-Z][A-Z0-9_]*"
              placeholder="PROPERTY"
            />
          </label>
          <label className="space-y-1.5 text-sm">
            <span>{t('identity.dashboard.admin.access.action')}</span>
            <input
              className={adminInputClass}
              name="action"
              required
              minLength={2}
              maxLength={50}
              pattern="[A-Z][A-Z0-9_]*"
              placeholder="READ"
            />
          </label>
          <label className="space-y-1.5 text-sm sm:col-span-2">
            <span>{t('identity.dashboard.admin.access.descriptionField')}</span>
            <input
              className={adminInputClass}
              name="description"
              required
              minLength={2}
              maxLength={255}
            />
          </label>
          <p className="text-xs text-muted-foreground sm:col-span-2">
            {t('identity.dashboard.admin.access.permissionIsGlobal')}
          </p>
          <div className="sm:col-span-2">
            <button className={adminButtonClass} type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending
                ? t('identity.dashboard.admin.access.saving')
                : t('identity.dashboard.admin.access.create')}
            </button>
          </div>
          <div className="sm:col-span-2">
            <AdminError error={createMutation.error} />
          </div>
        </form>
      </details>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm">
          <span>{t('identity.dashboard.admin.access.filterResource')}</span>
          <input
            className={adminInputClass}
            value={resourceFilter}
            onChange={(event) => {
              setResourceFilter(event.target.value);
              setPage(1);
            }}
            placeholder="PROPERTY"
          />
        </label>
        <label className="space-y-1.5 text-sm">
          <span>{t('identity.dashboard.admin.access.filterAction')}</span>
          <input
            className={adminInputClass}
            value={actionFilter}
            onChange={(event) => {
              setActionFilter(event.target.value);
              setPage(1);
            }}
            placeholder="READ"
          />
        </label>
      </div>

      <AdminError error={permissionsQuery.error} />
      {permissionsQuery.isPending ? (
        <p className="py-8 text-center text-sm text-muted-foreground" role="status">
          {t('common.loading')}
        </p>
      ) : permissions.length ? (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">
                  {t('identity.dashboard.admin.access.resource')}
                </th>
                <th scope="col" className="px-4 py-3">
                  {t('identity.dashboard.admin.access.action')}
                </th>
                <th scope="col" className="px-4 py-3">
                  {t('identity.dashboard.admin.access.descriptionField')}
                </th>
                <th scope="col" className="px-4 py-3">
                  {t('identity.dashboard.admin.access.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {permissions.map((permission) => (
                <tr key={permission.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-mono text-xs">{permission.resource}</td>
                  <td className="px-4 py-3 font-mono text-xs">{permission.action}</td>
                  <td className="px-4 py-3">{permission.description}</td>
                  <td className="px-4 py-3">
                    <button
                      className={adminSecondaryButtonClass}
                      type="button"
                      aria-expanded={selectedPermissionId === permission.id}
                      onClick={() => {
                        setConfirmDelete(false);
                        setSelectedPermissionId((current) =>
                          current === permission.id ? '' : permission.id
                        );
                      }}
                    >
                      {t('identity.dashboard.admin.access.details')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <AdminPagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          {t('identity.dashboard.admin.access.noPermissions')}
        </p>
      )}

      {selectedPermissionId && (
        <section
          className="space-y-4 rounded-lg border border-border bg-muted/20 p-4"
          aria-labelledby="admin-permission-detail-title"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                {t('identity.dashboard.admin.access.permissionDetail')}
              </p>
              <h3 id="admin-permission-detail-title" className="mt-1 font-semibold">
                {permissionQuery.data
                  ? `${permissionQuery.data.resource}.${permissionQuery.data.action}`
                  : t('common.loading')}
              </h3>
            </div>
            <button
              className={adminSecondaryButtonClass}
              type="button"
              onClick={() => setSelectedPermissionId('')}
            >
              {t('identity.dashboard.admin.access.close')}
            </button>
          </div>
          <AdminError error={permissionQuery.error ?? permissionRolesQuery.error} />
          {permissionQuery.data && (
            <p className="text-sm text-muted-foreground">{permissionQuery.data.description}</p>
          )}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold">
              {t('identity.dashboard.admin.access.permissionRoles')}
            </h4>
            {permissionRolesQuery.data?.length ? (
              <ul className="divide-y divide-border rounded-md border border-border">
                {permissionRolesQuery.data.map(({ role }) => (
                  <li
                    key={role.id}
                    className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                  >
                    <span>
                      <strong>{role.label}</strong>{' '}
                      <small className="text-muted-foreground">{role.code}</small>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {t(
                        role.isActive
                          ? 'identity.dashboard.admin.active'
                          : 'identity.dashboard.admin.inactive'
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                {permissionRolesQuery.isPending
                  ? t('common.loading')
                  : t('identity.dashboard.admin.access.noPermissionRoles')}
              </p>
            )}
          </div>

          {!confirmDelete ? (
            <button
              className="inline-flex min-h-9 items-center justify-center rounded-md border border-destructive/40 px-3 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              type="button"
              disabled={!permissionQuery.data || deleteMutation.isPending}
              onClick={() => setConfirmDelete(true)}
            >
              {t('identity.dashboard.admin.access.deletePermission')}
            </button>
          ) : (
            <div
              className="space-y-3 rounded-md border border-destructive/30 bg-destructive/5 p-3"
              role="alertdialog"
              aria-labelledby="permission-delete-title"
              aria-describedby="permission-delete-description"
            >
              <div>
                <h4 id="permission-delete-title" className="text-sm font-semibold text-destructive">
                  {t('identity.dashboard.admin.access.confirmDeleteTitle')}
                </h4>
                <p
                  id="permission-delete-description"
                  className="mt-1 text-sm text-muted-foreground"
                >
                  {t('identity.dashboard.admin.access.confirmDeleteDescription')}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  className={adminSecondaryButtonClass}
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                >
                  {t('identity.dashboard.admin.access.cancel')}
                </button>
                <button
                  className="inline-flex min-h-9 items-center justify-center rounded-md bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground disabled:opacity-50"
                  type="button"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(selectedPermissionId)}
                >
                  {deleteMutation.isPending
                    ? t('identity.dashboard.admin.access.deleting')
                    : t('identity.dashboard.admin.access.confirmDelete')}
                </button>
              </div>
            </div>
          )}
          <AdminError error={deleteMutation.error} />
        </section>
      )}
    </div>
  );
}

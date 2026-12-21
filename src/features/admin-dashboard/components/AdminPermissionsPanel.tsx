import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { identityAdminApi } from '@/services/identityAdmin.api';
import { useAuthStore } from '@/app/store';
import { AdminError, AdminPagination } from './AdminIdentityConsole.shared';
import FormField from '@/components/ui/FormField';

import {
  adminButtonClass,
  adminIdentityQueryKey,
  adminInputClass,
  adminSecondaryButtonClass,
} from './adminIdentityStyles';

const pageSize = 5;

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
  const updateFormRef = useRef<HTMLFormElement>(null);
  const permissionTriggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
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
  const updateMutation = useMutation({
    mutationFn: (input: { id: string; description: string }) =>
      identityAdminApi.updatePermission(input.id, { description: input.description }),
    onSuccess: async () => {
      updateFormRef.current?.reset();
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

  useEffect(() => {
    if (!selectedPermissionId) return;

    const trigger = permissionTriggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setConfirmDelete(false);
        setSelectedPermissionId('');
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [selectedPermissionId]);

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

  function submitUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedPermissionId) return;
    const data = new FormData(event.currentTarget);
    updateMutation.mutate({
      id: selectedPermissionId,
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
          <FormField
            className="space-y-1.5 text-sm"
            label={t('identity.dashboard.admin.access.resource')}
            labelAsSpan
          >
            <input
              className={adminInputClass}
              name="resource"
              required
              minLength={2}
              maxLength={50}
              pattern="[A-Z][A-Z0-9_]*"
              placeholder="PROPERTY"
            />
          </FormField>
          <FormField
            className="space-y-1.5 text-sm"
            label={t('identity.dashboard.admin.access.action')}
            labelAsSpan
          >
            <input
              className={adminInputClass}
              name="action"
              required
              minLength={2}
              maxLength={50}
              pattern="[A-Z][A-Z0-9_]*"
              placeholder="READ"
            />
          </FormField>
          <FormField
            className="space-y-1.5 text-sm sm:col-span-2"
            label={t('identity.dashboard.admin.access.descriptionField')}
            labelAsSpan
          >
            <input
              className={adminInputClass}
              name="description"
              required
              minLength={2}
              maxLength={255}
            />
          </FormField>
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
        <FormField
          className="space-y-1.5 text-sm"
          label={t('identity.dashboard.admin.access.filterResource')}
          labelAsSpan
        >
          <input
            className={adminInputClass}
            value={resourceFilter}
            onChange={(event) => {
              setResourceFilter(event.target.value);
              setPage(1);
            }}
            placeholder="PROPERTY"
          />
        </FormField>
        <FormField
          className="space-y-1.5 text-sm"
          label={t('identity.dashboard.admin.access.filterAction')}
          labelAsSpan
        >
          <input
            className={adminInputClass}
            value={actionFilter}
            onChange={(event) => {
              setActionFilter(event.target.value);
              setPage(1);
            }}
            placeholder="READ"
          />
        </FormField>
      </div>

      <AdminError error={permissionsQuery.error} />
      {permissionsQuery.isPending ? (
        <p className="py-8 text-center text-sm text-muted-foreground" role="status">
          {t('common.loading')}
        </p>
      ) : permissions.length ? (
        <div className="overflow-hidden rounded-lg border border-border">
          <ul className="divide-y divide-border md:hidden">
            {permissions.map((permission) => (
              <li key={permission.id}>
                <button
                  className="group flex min-h-11 w-full flex-col gap-3 p-4 text-left transition hover:bg-muted/30 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
                  type="button"
                  aria-expanded={selectedPermissionId === permission.id}
                  aria-label={`${permission.resource}.${permission.action}`}
                  onClick={(event) => {
                    permissionTriggerRef.current = event.currentTarget;
                    setConfirmDelete(false);
                    setSelectedPermissionId((current) =>
                      current === permission.id ? '' : permission.id
                    );
                  }}
                >
                  <span className="grid w-full grid-cols-2 gap-3">
                    <span className="min-w-0">
                      <span className="mb-1 block text-xs font-medium text-muted-foreground">
                        {t('identity.dashboard.admin.access.resource')}
                      </span>
                      <span className="block break-all font-mono text-xs font-semibold">
                        {permission.resource}
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="mb-1 block text-xs font-medium text-muted-foreground">
                        {t('identity.dashboard.admin.access.action')}
                      </span>
                      <span className="block break-all font-mono text-xs font-semibold text-primary">
                        {permission.action}
                      </span>
                    </span>
                  </span>
                  <span className="w-full break-words text-sm text-muted-foreground">
                    {permission.description}
                  </span>
                  <span className="flex w-full items-center justify-between border-t border-border pt-3 text-xs font-semibold text-primary">
                    {t('identity.dashboard.admin.access.details')}
                    <ArrowRight aria-hidden="true" size={15} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto md:block">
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
                        onClick={(event) => {
                          permissionTriggerRef.current = event.currentTarget;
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
          </div>
          <AdminPagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          {t('identity.dashboard.admin.access.noPermissions')}
        </p>
      )}

      {selectedPermissionId && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4">
          <button
            className="absolute inset-0 cursor-default"
            type="button"
            aria-label={t('identity.dashboard.admin.access.close')}
            onClick={() => {
              setConfirmDelete(false);
              setSelectedPermissionId('');
            }}
          />
          <section
            className="relative max-h-[90dvh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-t-2xl border border-border bg-background p-4 shadow-xl sm:rounded-2xl sm:p-6"
            role="dialog"
            aria-modal="true"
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
                ref={closeButtonRef}
                className={adminSecondaryButtonClass}
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  setSelectedPermissionId('');
                }}
              >
                <X aria-hidden="true" className="mr-1" size={16} />
                {t('identity.dashboard.admin.access.close')}
              </button>
            </div>
            <AdminError error={permissionQuery.error ?? permissionRolesQuery.error} />
            {permissionQuery.data && (
              <form
                ref={updateFormRef}
                className="grid gap-3 sm:grid-cols-2"
                onSubmit={submitUpdate}
              >
                <FormField
                  className="space-y-1.5 text-sm"
                  label={t('identity.dashboard.admin.access.resource')}
                  labelAsSpan
                >
                  <input
                    className={`${adminInputClass} bg-muted`}
                    value={permissionQuery.data.resource}
                    readOnly
                    aria-readonly="true"
                  />
                </FormField>
                <FormField
                  className="space-y-1.5 text-sm"
                  label={t('identity.dashboard.admin.access.action')}
                  labelAsSpan
                >
                  <input
                    className={`${adminInputClass} bg-muted`}
                    value={permissionQuery.data.action}
                    readOnly
                    aria-readonly="true"
                  />
                </FormField>
                <FormField
                  className="space-y-1.5 text-sm sm:col-span-2"
                  label={t('identity.dashboard.admin.access.descriptionField')}
                  labelAsSpan
                >
                  <input
                    className={adminInputClass}
                    name="description"
                    required
                    minLength={2}
                    maxLength={255}
                    defaultValue={permissionQuery.data.description}
                  />
                </FormField>
                <div className="sm:col-span-2">
                  <button
                    className={adminButtonClass}
                    type="submit"
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending
                      ? t('identity.dashboard.admin.access.saving')
                      : t('identity.dashboard.admin.access.updatePermission')}
                  </button>
                </div>
                <div className="sm:col-span-2">
                  <AdminError error={updateMutation.error} />
                </div>
              </form>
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
                  <h4
                    id="permission-delete-title"
                    className="text-sm font-semibold text-destructive"
                  >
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
        </div>
      )}
    </div>
  );
}

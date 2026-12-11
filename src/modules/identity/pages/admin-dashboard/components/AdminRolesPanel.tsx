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

export default function AdminRolesPanel() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((state) => state.tenantId);
  const [page, setPage] = useState(1);
  const [searchCode, setSearchCode] = useState('');
  const [searchLabel, setSearchLabel] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [permissionId, setPermissionId] = useState('');
  const [roleCodeSearch, setRoleCodeSearch] = useState('');
  const [lookupCode, setLookupCode] = useState('');
  const createFormRef = useRef<HTMLFormElement>(null);
  const rolesQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'roles', page, searchCode, searchLabel],
    queryFn: async () => {
      const response = await identityAdminApi.listRoles({
        page,
        limit: pageSize,
        sort: 'code:asc',
        ...(searchCode.trim() ? { code: searchCode.trim() } : {}),
        ...(searchLabel.trim() ? { label: searchLabel.trim() } : {}),
      });
      if (!response.meta?.pagination) {
        throw new Error(t('identity.dashboard.admin.access.paginationUnavailable'));
      }
      return response;
    },
  });
  const roleQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'role', selectedRoleId],
    queryFn: () => identityAdminApi.getRole(selectedRoleId),
    enabled: Boolean(selectedRoleId),
  });
  const rolePermissionsQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'role-permissions', selectedRoleId],
    queryFn: () => identityAdminApi.listRolePermissions(selectedRoleId),
    enabled: Boolean(selectedRoleId),
  });
  const roleUsersQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'role-users', selectedRoleId],
    queryFn: () => identityAdminApi.listRoleUsers(selectedRoleId),
    enabled: Boolean(selectedRoleId),
  });
  const permissionsQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'permission-options'],
    queryFn: () =>
      identityAdminApi.listPermissions({ page: 1, limit: 100, sort: 'resource:asc,action:asc' }),
    enabled: Boolean(selectedRoleId),
  });
  const roleByCodeQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'role-code', lookupCode],
    queryFn: () => identityAdminApi.getRoleByCode(lookupCode),
    enabled: Boolean(lookupCode),
    retry: false,
  });

  const invalidateIdentity = () =>
    queryClient.invalidateQueries({ queryKey: adminIdentityQueryKey(tenantId) });
  const createMutation = useMutation({
    mutationFn: (input: { code: string; label: string; description?: string }) =>
      identityAdminApi.createRole(input),
    onSuccess: async () => {
      createFormRef.current?.reset();
      await invalidateIdentity();
    },
  });
  const updateMutation = useMutation({
    mutationFn: (input: { id: string; label: string; description: string }) =>
      identityAdminApi.updateRole(input.id, { label: input.label, description: input.description }),
    onSuccess: invalidateIdentity,
  });
  const deactivateMutation = useMutation({
    mutationFn: (id: string) => identityAdminApi.deactivateRole(id),
    onSuccess: invalidateIdentity,
  });
  const activateMutation = useMutation({
    mutationFn: (id: string) => identityAdminApi.activateRole(id),
    onSuccess: invalidateIdentity,
  });
  const assignPermissionMutation = useMutation({
    mutationFn: (input: { roleId: string; permissionId: string }) =>
      identityAdminApi.assignRolePermission(input.roleId, input.permissionId),
    onSuccess: async () => {
      setPermissionId('');
      await invalidateIdentity();
    },
  });
  const revokePermissionMutation = useMutation({
    mutationFn: (input: { roleId: string; permissionId: string }) =>
      identityAdminApi.revokeRolePermission(input.roleId, input.permissionId),
    onSuccess: invalidateIdentity,
  });

  function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const description = String(data.get('description') ?? '').trim();
    createMutation.mutate({
      code: String(data.get('code') ?? '')
        .trim()
        .toUpperCase(),
      label: String(data.get('label') ?? '').trim(),
      ...(description ? { description } : {}),
    });
  }

  function submitUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedRoleId) return;
    const data = new FormData(event.currentTarget);
    updateMutation.mutate({
      id: selectedRoleId,
      label: String(data.get('label') ?? '').trim(),
      description: String(data.get('description') ?? '').trim(),
    });
  }

  const roles = rolesQuery.data?.data ?? [];
  const totalPages = rolesQuery.data?.meta?.pagination?.totalPages ?? 1;
  const assignedPermissionIds = new Set(
    (rolePermissionsQuery.data ?? []).map((assignment) => assignment.permission.id)
  );
  const isSystemRole = roleQuery.data?.tenantId === 'SYSTEM';
  const assignablePermissions = (permissionsQuery.data?.data ?? []).filter(
    (permission) => !assignedPermissionIds.has(permission.id)
  );

  return (
    <div className="space-y-5">
      <details className="rounded-lg border border-border">
        <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">
          {t('identity.dashboard.admin.access.createRole')}
        </summary>
        <form
          ref={createFormRef}
          className="grid gap-3 border-t border-border p-4 sm:grid-cols-2"
          onSubmit={submitCreate}
        >
          <label className="space-y-1.5 text-sm">
            <span>{t('identity.dashboard.admin.access.roleCode')}</span>
            <input
              className={adminInputClass}
              name="code"
              required
              minLength={2}
              maxLength={50}
              pattern="[A-Z][A-Z0-9_]*"
              placeholder="PROPERTY_MANAGER"
            />
          </label>
          <label className="space-y-1.5 text-sm">
            <span>{t('identity.dashboard.admin.access.roleName')}</span>
            <input
              className={adminInputClass}
              name="label"
              required
              minLength={2}
              maxLength={100}
            />
          </label>
          <label className="space-y-1.5 text-sm sm:col-span-2">
            <span>{t('identity.dashboard.admin.access.descriptionField')}</span>
            <input className={adminInputClass} name="description" maxLength={255} />
          </label>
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

      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          setLookupCode(roleCodeSearch.trim());
        }}
      >
        <label className="flex-1 space-y-1.5 text-sm">
          <span>{t('identity.dashboard.admin.access.lookupRoleCode')}</span>
          <input
            className={adminInputClass}
            value={roleCodeSearch}
            onChange={(event) => setRoleCodeSearch(event.target.value)}
            placeholder="SYSTEM_ADMINISTRATOR"
            autoCapitalize="characters"
          />
        </label>
        <button
          className={`${adminSecondaryButtonClass} self-end`}
          type="submit"
          disabled={!roleCodeSearch.trim()}
        >
          {t('identity.dashboard.admin.access.lookup')}
        </button>
      </form>
      {lookupCode && (
        <div className="rounded-md border border-border p-3 text-sm">
          {roleByCodeQuery.isPending ? (
            <p role="status">{t('common.loading')}</p>
          ) : roleByCodeQuery.data ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>{roleByCodeQuery.data.label}</strong> · {roleByCodeQuery.data.code}
              </span>
              <button
                className={adminSecondaryButtonClass}
                type="button"
                onClick={() => setSelectedRoleId(roleByCodeQuery.data.id)}
              >
                {t('identity.dashboard.admin.access.details')}
              </button>
            </div>
          ) : (
            <AdminError error={roleByCodeQuery.error} />
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm">
          <span>{t('identity.dashboard.admin.access.filterRoleCode')}</span>
          <input
            className={adminInputClass}
            value={searchCode}
            onChange={(event) => {
              setSearchCode(event.target.value);
              setPage(1);
            }}
          />
        </label>
        <label className="space-y-1.5 text-sm">
          <span>{t('identity.dashboard.admin.access.filterRoleName')}</span>
          <input
            className={adminInputClass}
            value={searchLabel}
            onChange={(event) => {
              setSearchLabel(event.target.value);
              setPage(1);
            }}
          />
        </label>
      </div>

      <AdminError error={rolesQuery.error} />
      {rolesQuery.isPending ? (
        <p className="py-8 text-center text-sm text-muted-foreground" role="status">
          {t('common.loading')}
        </p>
      ) : roles.length ? (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">
                  {t('identity.dashboard.admin.access.roleCode')}
                </th>
                <th scope="col" className="px-4 py-3">
                  {t('identity.dashboard.admin.access.roleName')}
                </th>
                <th scope="col" className="px-4 py-3">
                  {t('identity.dashboard.admin.access.tenant')}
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
              {roles.map((role) => (
                <tr key={role.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-mono text-xs">{role.code}</td>
                  <td className="px-4 py-3 font-medium">{role.label}</td>
                  <td className="px-4 py-3 text-muted-foreground">{role.tenantId}</td>
                  <td className="px-4 py-3">
                    {t(
                      role.isActive
                        ? 'identity.dashboard.admin.active'
                        : 'identity.dashboard.admin.inactive'
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        className={adminSecondaryButtonClass}
                        type="button"
                        aria-expanded={selectedRoleId === role.id}
                        onClick={() =>
                          setSelectedRoleId((current) => (current === role.id ? '' : role.id))
                        }
                      >
                        {t('identity.dashboard.admin.access.details')}
                      </button>
                      <button
                        className={adminSecondaryButtonClass}
                        type="button"
                        disabled={
                          role.tenantId === 'SYSTEM' ||
                          deactivateMutation.isPending ||
                          activateMutation.isPending
                        }
                        onClick={() =>
                          (role.isActive ? deactivateMutation : activateMutation).mutate(role.id)
                        }
                      >
                        {t(
                          role.isActive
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
          <AdminPagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          {t('identity.dashboard.admin.access.noRoles')}
        </p>
      )}
      <AdminError error={deactivateMutation.error ?? activateMutation.error} />

      {selectedRoleId && (
        <section
          className="space-y-4 rounded-lg border border-border bg-muted/20 p-4"
          aria-labelledby="admin-role-detail-title"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                {t('identity.dashboard.admin.access.roleDetail')}
              </p>
              <h3 id="admin-role-detail-title" className="mt-1 font-semibold">
                {roleQuery.data?.label ?? t('common.loading')}
              </h3>
            </div>
            <button
              className={adminSecondaryButtonClass}
              type="button"
              onClick={() => setSelectedRoleId('')}
            >
              {t('identity.dashboard.admin.access.close')}
            </button>
          </div>
          <AdminError
            error={roleQuery.error ?? rolePermissionsQuery.error ?? roleUsersQuery.error}
          />
          {isSystemRole && (
            <p className="rounded-md border border-border bg-background px-3 py-2 text-sm text-muted-foreground">
              {t('identity.dashboard.admin.access.systemRoleReadOnly')}
            </p>
          )}
          {roleQuery.data && (
            <form className="grid gap-3 sm:grid-cols-2" onSubmit={submitUpdate}>
              <label className="space-y-1.5 text-sm">
                <span>{t('identity.dashboard.admin.access.roleCode')}</span>
                <input
                  className={`${adminInputClass} bg-muted`}
                  value={roleQuery.data.code}
                  readOnly
                  aria-readonly="true"
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span>{t('identity.dashboard.admin.access.roleName')}</span>
                <input
                  className={adminInputClass}
                  name="label"
                  required
                  minLength={2}
                  maxLength={100}
                  defaultValue={roleQuery.data.label}
                  readOnly={isSystemRole}
                />
              </label>
              <label className="space-y-1.5 text-sm sm:col-span-2">
                <span>{t('identity.dashboard.admin.access.descriptionField')}</span>
                <input
                  className={adminInputClass}
                  name="description"
                  maxLength={255}
                  defaultValue={roleQuery.data.description ?? ''}
                  readOnly={isSystemRole}
                />
              </label>
              {!isSystemRole && (
                <div>
                  <button
                    className={adminButtonClass}
                    type="submit"
                    disabled={updateMutation.isPending}
                  >
                    {t('identity.dashboard.admin.access.save')}
                  </button>
                </div>
              )}
              <div className="sm:col-span-2">
                <AdminError error={updateMutation.error} />
              </div>
            </form>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold">
                {t('identity.dashboard.admin.access.rolePermissions')}
              </h4>
              <form
                className="flex flex-col gap-2 sm:flex-row"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (permissionId)
                    assignPermissionMutation.mutate({ roleId: selectedRoleId, permissionId });
                }}
              >
                <select
                  className={adminInputClass}
                  value={permissionId}
                  onChange={(event) => setPermissionId(event.target.value)}
                  disabled={isSystemRole}
                  aria-label={t('identity.dashboard.admin.access.selectPermission')}
                >
                  <option value="">{t('identity.dashboard.admin.access.selectPermission')}</option>
                  {assignablePermissions.map((permission) => (
                    <option key={permission.id} value={permission.id}>
                      {permission.resource}.{permission.action} — {permission.description}
                    </option>
                  ))}
                </select>
                <button
                  className={adminButtonClass}
                  type="submit"
                  disabled={isSystemRole || !permissionId || assignPermissionMutation.isPending}
                >
                  {t('identity.dashboard.admin.access.assign')}
                </button>
              </form>
              {rolePermissionsQuery.data?.length ? (
                <ul className="divide-y divide-border rounded-md border border-border">
                  {rolePermissionsQuery.data.map(({ permission }) => (
                    <li
                      key={permission.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                    >
                      <span className="min-w-0">
                        <strong className="block">
                          {permission.resource}.{permission.action}
                        </strong>
                        <small className="text-muted-foreground">{permission.description}</small>
                      </span>
                      {!isSystemRole && (
                        <button
                          className={adminSecondaryButtonClass}
                          type="button"
                          disabled={revokePermissionMutation.isPending}
                          onClick={() =>
                            revokePermissionMutation.mutate({
                              roleId: selectedRoleId,
                              permissionId: permission.id,
                            })
                          }
                        >
                          {t('identity.dashboard.admin.access.remove')}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {rolePermissionsQuery.isPending
                    ? t('common.loading')
                    : t('identity.dashboard.admin.access.noRolePermissions')}
                </p>
              )}
              <AdminError
                error={
                  assignPermissionMutation.error ??
                  revokePermissionMutation.error ??
                  permissionsQuery.error
                }
              />
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold">
                {t('identity.dashboard.admin.access.roleUsers')}
              </h4>
              {roleUsersQuery.data?.length ? (
                <ul className="divide-y divide-border rounded-md border border-border">
                  {roleUsersQuery.data.map(({ user: assignedUser }) => (
                    <li
                      key={assignedUser.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                    >
                      <span className="truncate">{assignedUser.email}</span>
                      <span className="text-xs text-muted-foreground">
                        {t(
                          assignedUser.isActive
                            ? 'identity.dashboard.admin.active'
                            : 'identity.dashboard.admin.inactive'
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {roleUsersQuery.isPending
                    ? t('common.loading')
                    : t('identity.dashboard.admin.access.noRoleUsers')}
                </p>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

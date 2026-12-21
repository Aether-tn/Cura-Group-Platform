import { useRef, useState, type FormEvent } from 'react';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Eye, Minus, Pencil, Save, ShieldCheck, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  identityAdminApi,
  type AdminPermission,
  type AdminRole,
} from '@/services/identityAdmin.api';
import { useAuthStore } from '@/app/store';
import { AdminError } from './AdminIdentityConsole.shared';
import FormField from '@/components/ui/FormField';

import {
  adminButtonClass,
  adminIdentityQueryKey,
  adminInputClass,
  adminSecondaryButtonClass,
} from './adminIdentityStyles';

const matrixPageSize = 100;
const matrixRowsPerPage = 15;

interface PermissionMatrixChange {
  roleId: string;
  permissionId: string;
  granted: boolean;
}

async function listAllRoles() {
  const roles: AdminRole[] = [];
  let page = 1;

  while (true) {
    const response = await identityAdminApi.listRoles({
      page,
      limit: matrixPageSize,
      sort: 'code:asc',
    });
    roles.push(...response.data);

    const totalPages = response.meta?.pagination?.totalPages ?? 1;
    if (page >= totalPages) return roles;
    page += 1;
  }
}

async function listAllPermissions() {
  const permissions: AdminPermission[] = [];
  let page = 1;

  while (true) {
    const response = await identityAdminApi.listPermissions({
      page,
      limit: matrixPageSize,
      sort: 'resource:asc',
    });
    permissions.push(...response.data);

    const totalPages = response.meta?.pagination?.totalPages ?? 1;
    if (page >= totalPages) return permissions;
    page += 1;
  }
}

function isReadAction(action: string): boolean {
  return /^(READ|VIEW|LIST|GET|SEARCH)$/i.test(action);
}

function getActionLabel(action: string): string {
  return action
    .toLocaleLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toLocaleUpperCase()}${part.slice(1)}`)
    .join(' ');
}

function getResourceLabel(resource: string): string {
  return resource
    .toLocaleLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toLocaleUpperCase()}${part.slice(1)}`)
    .join(' ');
}

function getRoleShortLabel(code: string): string {
  const normalizedCode = code.toLocaleUpperCase();
  if (normalizedCode.includes('ADMIN')) return 'Adm';
  if (normalizedCode.includes('MANAGER')) return 'Man';
  if (normalizedCode.includes('SUPERVISOR')) return 'Sup';
  if (normalizedCode.includes('WORKER')) return 'Ouv';
  if (normalizedCode.includes('CLIENT')) return 'Cli';
  return code.slice(0, 3);
}

export default function AdminRolesPanel({
  onManagePermissions,
}: {
  onManagePermissions?: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((state) => state.tenantId);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [roleActionId, setRoleActionId] = useState('');
  const [permissionId, setPermissionId] = useState('');
  const [roleCodeSearch, setRoleCodeSearch] = useState('');
  const [lookupCode, setLookupCode] = useState('');
  const [resourceFilter, setResourceFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [matrixPage, setMatrixPage] = useState(1);
  const [isMatrixEditing, setIsMatrixEditing] = useState(false);
  const [matrixDraft, setMatrixDraft] = useState<Record<string, PermissionMatrixChange>>({});
  const createFormRef = useRef<HTMLFormElement>(null);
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
  const matrixRolesQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'matrix-roles'],
    queryFn: listAllRoles,
  });
  const matrixPermissionsQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'matrix-permissions'],
    queryFn: listAllPermissions,
  });
  const matrixRolePermissionQueries = useQueries({
    queries: (matrixRolesQuery.data ?? []).map((role) => ({
      queryKey: [...adminIdentityQueryKey(tenantId), 'role-permissions', role.id],
      queryFn: () => identityAdminApi.listRolePermissions(role.id),
    })),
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
  const saveMatrixMutation = useMutation({
    mutationFn: async (changes: PermissionMatrixChange[]) => {
      const currentAssignments = new Map(
        matrixRoles.map((role, index) => [role.id, matrixRolePermissionQueries[index]?.data ?? []])
      );
      const availableRoles = new Map(matrixRoles.map((role) => [role.id, role]));
      const availablePermissions = new Map(
        allPermissions.map((permission) => [permission.id, permission])
      );

      const operations: Promise<unknown>[] = [];
      for (const change of changes) {
        const role = availableRoles.get(change.roleId);
        if (!role || role.tenantId === 'SYSTEM') {
          throw new Error(t('identity.dashboard.admin.access.matrixRoleReadOnly'));
        }
        const permission = availablePermissions.get(change.permissionId);
        if (!permission) {
          throw new Error(t('identity.dashboard.admin.access.matrixPermissionUnavailable'));
        }
        const currentPermissions = currentAssignments.get(change.roleId) ?? [];
        const isCurrentlyGranted = currentPermissions.some(
          (assignment) => assignment.permission.id === permission.id
        );
        if (change.granted && !isCurrentlyGranted) {
          operations.push(identityAdminApi.assignRolePermission(role.id, permission.id));
        } else if (!change.granted && isCurrentlyGranted) {
          operations.push(identityAdminApi.revokeRolePermission(role.id, permission.id));
        }
      }

      const results = await Promise.allSettled(operations);
      const errors = results
        .filter((result) => result.status === 'rejected')
        .map((result) =>
          result.reason instanceof Error ? result.reason.message : String(result.reason)
        );
      if (errors.length) {
        throw new Error(errors.join('; '));
      }
    },
    onSuccess: () => {
      setMatrixDraft({});
      setIsMatrixEditing(false);
    },
    onSettled: invalidateIdentity,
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

  const matrixRoles = matrixRolesQuery.data ?? [];
  const allPermissions = matrixPermissionsQuery.data ?? [];
  const assignedPermissions = matrixRolePermissionQueries.flatMap(
    (query) => query.data?.map((assignment) => assignment.permission) ?? []
  );
  const matrixRows = [
    ...new Map(
      [...allPermissions, ...assignedPermissions].map((permission) => [permission.id, permission])
    ).values(),
  ].sort(
    (left, right) =>
      left.resource.localeCompare(right.resource) || left.action.localeCompare(right.action)
  );
  const filteredMatrixRows = matrixRows.filter(
    (permission) =>
      (!resourceFilter ||
        permission.resource.toLocaleLowerCase().includes(resourceFilter.toLocaleLowerCase())) &&
      (!actionFilter ||
        permission.action.toLocaleLowerCase().includes(actionFilter.toLocaleLowerCase()))
  );
  const matrixTotalPages = Math.max(1, Math.ceil(filteredMatrixRows.length / matrixRowsPerPage));
  const paginatedMatrixRows = filteredMatrixRows.slice(
    (matrixPage - 1) * matrixRowsPerPage,
    matrixPage * matrixRowsPerPage
  );
  const matrixAssignmentsByRole = new Map(
    matrixRoles.map((role, index) => [
      role.id,
      new Set(
        (matrixRolePermissionQueries[index]?.data ?? []).map(
          (assignment) => assignment.permission.id
        )
      ),
    ])
  );
  const matrixIsLoading =
    matrixRolesQuery.isPending ||
    matrixPermissionsQuery.isPending ||
    matrixRolePermissionQueries.some((query) => query.isPending);
  const matrixError =
    matrixRolesQuery.error ??
    matrixPermissionsQuery.error ??
    matrixRolePermissionQueries.find((query) => query.error)?.error ??
    saveMatrixMutation.error;
  const assignedPermissionIds = new Set(
    (rolePermissionsQuery.data ?? []).map((assignment) => assignment.permission.id)
  );
  const isSystemRole = roleQuery.data?.tenantId === 'SYSTEM';
  const roleForAction = matrixRoles.find((role) => role.id === roleActionId);
  const assignablePermissions = allPermissions.filter(
    (permission) => !assignedPermissionIds.has(permission.id)
  );

  function isPermissionGranted(roleId: string, permissionId: string): boolean {
    const key = JSON.stringify([roleId, permissionId]);
    return (
      matrixDraft[key]?.granted ?? matrixAssignmentsByRole.get(roleId)?.has(permissionId) ?? false
    );
  }

  function togglePermission(roleId: string, permissionId: string) {
    const key = JSON.stringify([roleId, permissionId]);
    setMatrixDraft((draft) => ({
      ...draft,
      [key]: { roleId, permissionId, granted: !isPermissionGranted(roleId, permissionId) },
    }));
  }

  function cancelMatrixEditing() {
    setMatrixDraft({});
    setIsMatrixEditing(false);
  }

  function resetMatrixPage() {
    setMatrixPage(1);
  }

  return (
    <div className="space-y-5">
      <section
        className="admin-role-matrix rounded-xl border border-border bg-card p-4 shadow-sm"
        aria-labelledby="admin-role-matrix-title"
      >
        <header className="admin-role-matrix__header">
          <div className="admin-role-matrix__heading">
            <span className="admin-role-matrix__icon" aria-hidden="true">
              <ShieldCheck size={18} />
            </span>
            <div>
              <h3 id="admin-role-matrix-title">
                {t('identity.dashboard.admin.access.matrixTitle')}
              </h3>
              <p>{t('identity.dashboard.admin.access.matrixDescription')}</p>
            </div>
          </div>
          {!isMatrixEditing ? (
            <div className="admin-role-matrix__actions">
              {onManagePermissions && (
                <button
                  className={adminSecondaryButtonClass}
                  type="button"
                  onClick={onManagePermissions}
                >
                  {t('identity.dashboard.admin.access.managePermissions')}
                </button>
              )}
              <button
                className={adminSecondaryButtonClass}
                type="button"
                onClick={() => setIsMatrixEditing(true)}
                disabled={matrixIsLoading || matrixRoles.length === 0}
              >
                <Pencil aria-hidden="true" size={14} />
                {t('identity.dashboard.admin.access.matrixEdit')}
              </button>
            </div>
          ) : (
            <div className="admin-role-matrix__actions">
              <button
                className={adminSecondaryButtonClass}
                type="button"
                onClick={cancelMatrixEditing}
                disabled={saveMatrixMutation.isPending}
              >
                <X aria-hidden="true" size={14} />
                {t('identity.dashboard.admin.access.cancel')}
              </button>
              <button
                className={adminButtonClass}
                type="button"
                disabled={
                  Object.keys(matrixDraft).length === 0 ||
                  saveMatrixMutation.isPending ||
                  matrixIsLoading
                }
                onClick={() => saveMatrixMutation.mutate(Object.values(matrixDraft))}
              >
                <Save aria-hidden="true" size={14} />
                {saveMatrixMutation.isPending
                  ? t('identity.dashboard.admin.access.saving')
                  : t('identity.dashboard.admin.access.matrixSave')}
              </button>
            </div>
          )}
        </header>

        <div
          className="admin-role-matrix__legend"
          aria-label={t('identity.dashboard.admin.access.matrixLegend')}
        >
          <span className="admin-role-matrix__legend-full">
            <Check aria-hidden="true" size={12} />
            {t('identity.dashboard.admin.access.matrixFullLegend')}
          </span>
          <span className="admin-role-matrix__legend-read">
            <Eye aria-hidden="true" size={12} />
            {t('identity.dashboard.admin.access.matrixReadLegend')}
          </span>
          <span className="admin-role-matrix__legend-none">
            <Minus aria-hidden="true" size={12} />
            {t('identity.dashboard.admin.access.matrixNoneLegend')}
          </span>
        </div>

        <div className="mb-3 grid gap-2 sm:grid-cols-2">
          <FormField
            className="space-y-1 text-xs"
            label={t('identity.dashboard.admin.access.filterResource')}
            labelAsSpan
          >
            <input
              className={adminInputClass}
              value={resourceFilter}
              onChange={(event) => {
                setResourceFilter(event.target.value);
                resetMatrixPage();
              }}
              placeholder="PROPERTY"
            />
          </FormField>
          <FormField
            className="space-y-1 text-xs"
            label={t('identity.dashboard.admin.access.filterAction')}
            labelAsSpan
          >
            <input
              className={adminInputClass}
              value={actionFilter}
              onChange={(event) => {
                setActionFilter(event.target.value);
                resetMatrixPage();
              }}
              placeholder="READ"
            />
          </FormField>
        </div>

        {!matrixIsLoading && matrixRoles.length > 0 && (
          <div className="mb-3 flex flex-col gap-2 rounded-lg border border-border bg-muted/20 p-3 sm:flex-row sm:items-end">
            <FormField
              className="flex-1 space-y-1 text-xs"
              label={t('identity.dashboard.admin.access.manageRole')}
              labelAsSpan
            >
              <select
                className={adminInputClass}
                value={roleActionId}
                onChange={(event) => setRoleActionId(event.target.value)}
              >
                <option value="">
                  {t('identity.dashboard.admin.access.selectRoleForManagement')}
                </option>
                {matrixRoles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.label} ({role.code})
                  </option>
                ))}
              </select>
            </FormField>
            <button
              className={adminSecondaryButtonClass}
              type="button"
              disabled={!roleForAction}
              onClick={() => setSelectedRoleId(roleActionId)}
            >
              <Pencil aria-hidden="true" size={14} />
              {t('identity.dashboard.admin.access.editRole')}
            </button>
            <button
              className={adminSecondaryButtonClass}
              type="button"
              disabled={
                !roleForAction ||
                roleForAction.tenantId === 'SYSTEM' ||
                deactivateMutation.isPending ||
                activateMutation.isPending
              }
              onClick={() =>
                (roleForAction?.isActive ? deactivateMutation : activateMutation).mutate(
                  roleActionId
                )
              }
            >
              {t(
                roleForAction?.isActive
                  ? 'identity.dashboard.admin.access.deactivate'
                  : 'identity.dashboard.admin.access.activate'
              )}
            </button>
          </div>
        )}

        {!matrixIsLoading && matrixRoles.length === 0 && (
          <p className="mb-3 rounded-md border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
            {t('identity.dashboard.admin.access.noRolesAvailable')}
          </p>
        )}

        {matrixIsLoading ? (
          <p className="py-6 text-center text-sm text-muted-foreground" role="status">
            {t('common.loading')}
          </p>
        ) : paginatedMatrixRows.length ? (
          <div className="admin-role-matrix__table-wrap overflow-x-auto rounded-xl border border-border">
            <table className="admin-role-matrix__table w-full text-left text-xs">
              <thead>
                <tr>
                  <th scope="col">{t('identity.dashboard.admin.access.matrixPermission')}</th>
                  {matrixRoles.map((role) => (
                    <th key={role.id} scope="col" title={`${role.label} (${role.code})`}>
                      <strong>{getRoleShortLabel(role.code)}</strong>
                      <small>{role.label}</small>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedMatrixRows.map((permission) => (
                  <tr key={permission.id}>
                    <th scope="row" title={permission.description}>
                      <strong>{getResourceLabel(permission.resource)}</strong>
                      <small>{getActionLabel(permission.action)}</small>
                    </th>
                    {matrixRoles.map((role) => {
                      const granted = isPermissionGranted(role.id, permission.id);
                      const accessLevel = granted
                        ? isReadAction(permission.action)
                          ? 'read'
                          : 'full'
                        : 'none';
                      const isReadOnlyRole = role.tenantId === 'SYSTEM';
                      const accessLabel = t(
                        `identity.dashboard.admin.access.matrix${accessLevel.charAt(0).toLocaleUpperCase()}${accessLevel.slice(1)}`
                      );

                      return (
                        <td key={role.id}>
                          <button
                            className={`admin-role-matrix__cell admin-role-matrix__cell--${accessLevel}`}
                            type="button"
                            aria-label={`${role.label} — ${getResourceLabel(permission.resource)} · ${getActionLabel(permission.action)}: ${accessLabel}`}
                            title={permission.description}
                            aria-pressed={granted}
                            disabled={
                              !isMatrixEditing || isReadOnlyRole || saveMatrixMutation.isPending
                            }
                            onClick={() => togglePermission(role.id, permission.id)}
                          >
                            {accessLevel === 'full' ? (
                              <Check aria-hidden="true" size={14} />
                            ) : accessLevel === 'read' ? (
                              <Eye aria-hidden="true" size={13} />
                            ) : (
                              <Minus aria-hidden="true" size={13} />
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between gap-3 border-t border-border px-3 py-2">
              <button
                className={adminSecondaryButtonClass}
                type="button"
                disabled={matrixPage <= 1}
                onClick={() => setMatrixPage((page) => Math.max(1, page - 1))}
              >
                {t('identity.dashboard.admin.access.previous')}
              </button>
              <span className="text-xs text-muted-foreground">
                {t('identity.dashboard.admin.access.page', {
                  page: matrixPage,
                  totalPages: matrixTotalPages,
                })}
              </span>
              <button
                className={adminSecondaryButtonClass}
                type="button"
                disabled={matrixPage >= matrixTotalPages}
                onClick={() => setMatrixPage((page) => Math.min(matrixTotalPages, page + 1))}
              >
                {t('identity.dashboard.admin.access.next')}
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border px-4 py-6 text-center">
            <p className="text-sm text-muted-foreground">
              {t('identity.dashboard.admin.access.noAvailablePermissions')}
            </p>
            {onManagePermissions && (
              <button
                className={`${adminSecondaryButtonClass} mt-3`}
                type="button"
                onClick={onManagePermissions}
              >
                {t('identity.dashboard.admin.access.managePermissions')}
              </button>
            )}
          </div>
        )}

        <AdminError error={matrixError} />
        {isMatrixEditing && (
          <p className="admin-role-matrix__hint">
            {t('identity.dashboard.admin.access.matrixEditHelp')}
          </p>
        )}
      </section>

      <details className="rounded-lg border border-border">
        <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">
          {t('identity.dashboard.admin.access.createRole')}
        </summary>
        <form
          ref={createFormRef}
          className="grid gap-3 border-t border-border p-4 sm:grid-cols-2"
          onSubmit={submitCreate}
        >
          <FormField
            className="space-y-1.5 text-sm"
            label={t('identity.dashboard.admin.access.roleCode')}
            labelAsSpan
          >
            <input
              className={adminInputClass}
              name="code"
              required
              minLength={2}
              maxLength={50}
              pattern="[A-Z][A-Z0-9_]*"
              placeholder="PROPERTY_MANAGER"
            />
          </FormField>
          <FormField
            className="space-y-1.5 text-sm"
            label={t('identity.dashboard.admin.access.roleName')}
            labelAsSpan
          >
            <input
              className={adminInputClass}
              name="label"
              required
              minLength={2}
              maxLength={100}
            />
          </FormField>
          <FormField
            className="space-y-1.5 text-sm sm:col-span-2"
            label={t('identity.dashboard.admin.access.descriptionField')}
            labelAsSpan
          >
            <input className={adminInputClass} name="description" maxLength={255} />
          </FormField>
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
        <FormField
          className="flex-1 space-y-1.5 text-sm"
          label={t('identity.dashboard.admin.access.lookupRoleCode')}
          labelAsSpan
        >
          <input
            className={adminInputClass}
            value={roleCodeSearch}
            onChange={(event) => setRoleCodeSearch(event.target.value)}
            placeholder="SYSTEM_ADMINISTRATOR"
            autoCapitalize="characters"
          />
        </FormField>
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
              <FormField
                className="space-y-1.5 text-sm"
                label={t('identity.dashboard.admin.access.roleCode')}
                labelAsSpan
              >
                <input
                  className={`${adminInputClass} bg-muted`}
                  value={roleQuery.data.code}
                  readOnly
                  aria-readonly="true"
                />
              </FormField>
              <FormField
                className="space-y-1.5 text-sm"
                label={t('identity.dashboard.admin.access.roleName')}
                labelAsSpan
              >
                <input
                  className={adminInputClass}
                  name="label"
                  required
                  minLength={2}
                  maxLength={100}
                  defaultValue={roleQuery.data.label}
                  readOnly={isSystemRole}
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
                  maxLength={255}
                  defaultValue={roleQuery.data.description ?? ''}
                  readOnly={isSystemRole}
                />
              </FormField>
              {!isSystemRole && (
                <div className="flex flex-wrap gap-2">
                  <button
                    className={adminButtonClass}
                    type="submit"
                    disabled={updateMutation.isPending}
                  >
                    {t('identity.dashboard.admin.access.save')}
                  </button>
                  <button
                    className={adminSecondaryButtonClass}
                    type="button"
                    disabled={
                      deactivateMutation.isPending || activateMutation.isPending || !roleQuery.data
                    }
                    onClick={() =>
                      (roleQuery.data.isActive ? deactivateMutation : activateMutation).mutate(
                        roleQuery.data.id
                      )
                    }
                  >
                    {t(
                      roleQuery.data.isActive
                        ? 'identity.dashboard.admin.access.deactivate'
                        : 'identity.dashboard.admin.access.activate'
                    )}
                  </button>
                </div>
              )}
              <div className="sm:col-span-2">
                <AdminError
                  error={updateMutation.error ?? deactivateMutation.error ?? activateMutation.error}
                />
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
                  matrixPermissionsQuery.error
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

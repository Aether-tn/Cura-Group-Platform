import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { identityAdminApi } from '@/api/identityAdmin.api';
import { useAuthStore } from '@/store/authStore';
import { AdminError } from './AdminIdentityConsole.shared';
import {
  adminButtonClass,
  adminIdentityQueryKey,
  adminInputClass,
  adminSecondaryButtonClass,
} from './adminIdentityStyles';
import AdminUsersCreateForm from './AdminUsersCreateForm';
import AdminUsersList from './AdminUsersList';
import { getUserInitials } from './adminUsersFormatting';

const pageSize = 25;
const permissionPageSize = 8;

function getRoleDisplayLabel(code: string, label: string): string {
  const normalizedCode = code.toLocaleUpperCase();
  if (normalizedCode.includes('ADMIN')) return 'Admin';
  if (normalizedCode.includes('MANAGER')) return 'Manager';
  if (normalizedCode.includes('SUPERVISOR')) return 'Supervisor';
  if (normalizedCode.includes('USER')) return 'User';
  if (normalizedCode.includes('VISITOR')) return 'Visitor';
  if (normalizedCode.includes('CLIENT')) return 'Client';
  return label;
}

function getPermissionResourceLabel(resource: string): string {
  return resource
    .toLocaleLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toLocaleUpperCase()}${part.slice(1)}`)
    .join(' ');
}

function getPermissionActionLabel(action: string): string {
  return action
    .toLocaleLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toLocaleUpperCase()}${part.slice(1)}`)
    .join(' ');
}

export default function AdminUsersPanel({
  createUserRequestId,
  initialSelectedUserId,
}: {
  createUserRequestId: number;
  initialSelectedUserId?: string;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const tenantId = useAuthStore((state) => state.tenantId);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const selectedUserId = initialSelectedUserId ?? '';
  const [editingUserId, setEditingUserId] = useState('');
  const [confirmUserDeletion, setConfirmUserDeletion] = useState(false);
  const [roleId, setRoleId] = useState('');
  const [permissionPage, setPermissionPage] = useState(1);
  const createDetailsRef = useRef<HTMLDetailsElement>(null);
  const createFormRef = useRef<HTMLFormElement>(null);
  const updateFormRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (createUserRequestId === 0) return;
    const details = createDetailsRef.current;
    if (!details) return;

    details.open = true;
    details.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  }, [createUserRequestId]);

  const usersQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'users', page, search, statusFilter],
    queryFn: async () => {
      const response = await identityAdminApi.listUsers({
        page,
        limit: pageSize,
        sort: 'createdAt:desc',
        ...(search.trim() ? { email: search.trim() } : {}),
        ...(statusFilter ? { isActive: statusFilter === 'active' } : {}),
      });
      if (!response.meta?.pagination) {
        throw new Error(t('identity.dashboard.admin.access.paginationUnavailable'));
      }
      return response;
    },
  });
  const rolesQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'active-roles'],
    queryFn: () =>
      identityAdminApi.listRoles({
        page: 1,
        limit: 100,
        sort: 'code:asc',
        isActive: true,
      }),
    enabled: Boolean(selectedUserId),
  });
  const userQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'user', selectedUserId],
    queryFn: () => identityAdminApi.getUser(selectedUserId),
    enabled: Boolean(selectedUserId),
  });
  const userRolesQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'user-roles', selectedUserId],
    queryFn: () => identityAdminApi.listUserRoles(selectedUserId),
    enabled: Boolean(selectedUserId),
  });
  const effectivePermissionsQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'effective-permissions', selectedUserId],
    queryFn: () => identityAdminApi.listEffectivePermissions(selectedUserId),
    enabled: Boolean(selectedUserId),
  });

  const invalidateIdentity = async () => {
    await queryClient.invalidateQueries({ queryKey: adminIdentityQueryKey(tenantId) });
    await queryClient.invalidateQueries({
      queryKey: ['admin-dashboard', 'recent-users', tenantId],
    });
  };
  const createMutation = useMutation({
    mutationFn: (input: { email: string; password: string; phoneNumber?: string }) =>
      identityAdminApi.createUser(input),
    onSuccess: async () => {
      createFormRef.current?.reset();
      await invalidateIdentity();
    },
  });
  const updateMutation = useMutation({
    mutationFn: (input: {
      id: string;
      email: string;
      phoneNumber: string;
      password?: string;
      currentPassword?: string;
    }) => {
      const { id, ...body } = input;
      return identityAdminApi.updateUser(id, body);
    },
    onSuccess: async () => {
      setEditingUserId('');
      await invalidateIdentity();
    },
  });
  const deactivateMutation = useMutation({
    mutationFn: (id: string) => identityAdminApi.deactivateUser(id),
    onSuccess: async () => {
      setConfirmUserDeletion(false);
      await invalidateIdentity();
    },
  });
  const activateMutation = useMutation({
    mutationFn: (id: string) => identityAdminApi.activateUser(id),
    onSuccess: invalidateIdentity,
  });
  const assignRoleMutation = useMutation({
    mutationFn: (input: { userId: string; roleId: string }) =>
      identityAdminApi.assignUserRole(input.userId, input.roleId),
    onSuccess: async () => {
      setRoleId('');
      await invalidateIdentity();
    },
  });
  const revokeRoleMutation = useMutation({
    mutationFn: (input: { userId: string; roleId: string }) =>
      identityAdminApi.revokeUserRole(input.userId, input.roleId),
    onSuccess: invalidateIdentity,
  });

  function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const phoneNumber = String(data.get('phoneNumber') ?? '').trim();
    createMutation.mutate({
      email: String(data.get('email') ?? '').trim(),
      password: String(data.get('password') ?? ''),
      ...(phoneNumber ? { phoneNumber } : {}),
    });
  }

  function submitUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedUserId) return;
    const data = new FormData(event.currentTarget);
    const password = String(data.get('password') ?? '');
    const currentPassword = String(data.get('currentPassword') ?? '');
    updateMutation.mutate({
      id: selectedUserId,
      email: String(data.get('email') ?? '').trim(),
      phoneNumber: String(data.get('phoneNumber') ?? '').trim(),
      ...(password ? { password } : {}),
      ...(currentPassword ? { currentPassword } : {}),
    });
  }

  const users = usersQuery.data?.data ?? [];
  const totalPages = usersQuery.data?.meta?.pagination?.totalPages ?? 1;
  const assignedRoleIds = new Set(
    (userRolesQuery.data ?? []).map((assignment) => assignment.role.id)
  );
  const assignableRoles = (rolesQuery.data?.data ?? []).filter(
    (role) => !assignedRoleIds.has(role.id)
  );
  const effectivePermissions = effectivePermissionsQuery.data ?? [];
  const permissionTotalPages = Math.max(
    1,
    Math.ceil(effectivePermissions.length / permissionPageSize)
  );
  const paginatedPermissions = effectivePermissions.slice(
    (permissionPage - 1) * permissionPageSize,
    permissionPage * permissionPageSize
  );

  return (
    <div className="admin-users-panel space-y-5">
      <AdminUsersCreateForm
        detailsRef={createDetailsRef}
        formRef={createFormRef}
        isPending={createMutation.isPending}
        error={createMutation.error}
        onSubmit={submitCreate}
      />

      <AdminUsersList
        users={users}
        selectedUserId={selectedUserId}
        page={page}
        totalPages={totalPages}
        search={search}
        statusFilter={statusFilter}
        isPending={usersQuery.isPending}
        error={usersQuery.error}
        isMutationPending={deactivateMutation.isPending || activateMutation.isPending}
        onPageChange={setPage}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onStatusFilterChange={(value) => {
          setStatusFilter(value);
          setPage(1);
        }}
        onSelectUser={(userId) => navigate(`/dashboard/users/${userId}`)}
        onToggleStatus={(adminUser) =>
          (adminUser.isActive ? deactivateMutation : activateMutation).mutate(adminUser.id)
        }
      />
      {!selectedUserId && <AdminError error={deactivateMutation.error ?? activateMutation.error} />}

      {selectedUserId && (
        <section
          className="admin-user-detail space-y-4 rounded-lg border border-border bg-muted/20 p-4"
          aria-labelledby="admin-user-detail-title"
        >
          <div className="admin-user-detail__header flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                {t('identity.dashboard.admin.access.userDetail')}
              </p>
              <h3 id="admin-user-detail-title" className="mt-1 font-semibold">
                {userQuery.data?.email ?? t('common.loading')}
              </h3>
            </div>
            {userQuery.data?.isActive && (
              <button
                className="inline-flex min-h-9 items-center justify-center rounded-md border border-destructive/40 px-3 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                type="button"
                disabled={deactivateMutation.isPending}
                onClick={() => setConfirmUserDeletion(true)}
              >
                {t('identity.dashboard.admin.access.deleteUser')}
              </button>
            )}
            <button
              className={adminSecondaryButtonClass}
              type="button"
              onClick={() => navigate('/dashboard')}
            >
              {t('identity.dashboard.admin.access.close')}
            </button>
          </div>
          <AdminError
            error={userQuery.error ?? userRolesQuery.error ?? effectivePermissionsQuery.error}
          />
          {userQuery.data && (
            <div className="admin-user-detail__mobile-profile md:hidden">
              <span aria-hidden="true">{getUserInitials(userQuery.data.email)}</span>
              <div>
                <strong>{userQuery.data.email.split('@')[0]}</strong>
                <small>{userQuery.data.email}</small>
              </div>
              <span className={userQuery.data.isActive ? 'admin-user-detail__active' : ''}>
                {t(
                  userQuery.data.isActive
                    ? 'identity.dashboard.admin.active'
                    : 'identity.dashboard.admin.inactive'
                )}
              </span>
            </div>
          )}
          {userQuery.data && (
            <div className="admin-user-detail__mobile-actions md:hidden">
              <button
                className={adminSecondaryButtonClass}
                type="button"
                aria-expanded={editingUserId === selectedUserId}
                aria-controls="admin-user-edit-form"
                disabled={updateMutation.isPending}
                onClick={() => {
                  if (editingUserId === selectedUserId) {
                    updateFormRef.current?.reset();
                    setEditingUserId('');
                  } else {
                    setEditingUserId(selectedUserId);
                  }
                }}
              >
                {t(
                  editingUserId === selectedUserId
                    ? 'identity.dashboard.admin.access.cancel'
                    : 'identity.dashboard.admin.access.editUser'
                )}
              </button>
              <button
                className={
                  userQuery.data.isActive
                    ? 'inline-flex min-h-9 items-center justify-center rounded-md border border-destructive/40 px-3 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
                    : adminSecondaryButtonClass
                }
                type="button"
                disabled={deactivateMutation.isPending || activateMutation.isPending}
                onClick={() =>
                  userQuery.data.isActive
                    ? setConfirmUserDeletion(true)
                    : activateMutation.mutate(selectedUserId)
                }
              >
                {t(
                  userQuery.data.isActive
                    ? 'identity.dashboard.admin.access.deleteUser'
                    : 'identity.dashboard.admin.access.activate'
                )}
              </button>
              <button
                className={adminButtonClass}
                type="button"
                onClick={() => navigate('/dashboard')}
              >
                {t('identity.dashboard.admin.access.done')}
              </button>
            </div>
          )}
          {confirmUserDeletion && (
            <div
              className="space-y-3 rounded-md border border-destructive/30 bg-destructive/5 p-3"
              role="alertdialog"
              aria-labelledby="user-delete-title"
              aria-describedby="user-delete-description"
            >
              <div>
                <h4 id="user-delete-title" className="text-sm font-semibold text-destructive">
                  {t('identity.dashboard.admin.access.confirmDeleteUserTitle')}
                </h4>
                <p id="user-delete-description" className="mt-1 text-sm text-muted-foreground">
                  {t('identity.dashboard.admin.access.confirmDeleteUserDescription')}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  className={adminSecondaryButtonClass}
                  type="button"
                  onClick={() => setConfirmUserDeletion(false)}
                >
                  {t('identity.dashboard.admin.access.cancel')}
                </button>
                <button
                  className="inline-flex min-h-9 items-center justify-center rounded-md bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground disabled:opacity-50"
                  type="button"
                  disabled={deactivateMutation.isPending}
                  onClick={() => deactivateMutation.mutate(selectedUserId)}
                >
                  {deactivateMutation.isPending
                    ? t('identity.dashboard.admin.access.deleting')
                    : t('identity.dashboard.admin.access.confirmDeleteUser')}
                </button>
              </div>
            </div>
          )}
          {userQuery.data && (
            <form
              ref={updateFormRef}
              key={`${selectedUserId}-${userQuery.data.updatedAt}`}
              id="admin-user-edit-form"
              className={`admin-user-detail__form grid gap-3 sm:grid-cols-2 xl:grid-cols-3 ${
                editingUserId === selectedUserId ? 'is-mobile-editing' : ''
              }`}
              onSubmit={submitUpdate}
            >
              <label className="space-y-1.5 text-sm">
                <span>{t('identity.dashboard.admin.access.email')}</span>
                <input
                  className={adminInputClass}
                  name="email"
                  type="email"
                  required
                  maxLength={255}
                  defaultValue={userQuery.data.email}
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span>{t('identity.dashboard.admin.access.phone')}</span>
                <input
                  className={adminInputClass}
                  name="phoneNumber"
                  type="tel"
                  defaultValue={userQuery.data.phoneNumber ?? ''}
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span>{t('identity.dashboard.admin.access.newPassword')}</span>
                <input
                  className={adminInputClass}
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                />
              </label>
              {currentUserId === selectedUserId && (
                <label className="space-y-1.5 text-sm">
                  <span>{t('identity.dashboard.admin.access.currentPassword')}</span>
                  <input
                    className={adminInputClass}
                    name="currentPassword"
                    type="password"
                    autoComplete="current-password"
                  />
                </label>
              )}
              <button
                className={`${adminButtonClass} self-end`}
                type="submit"
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending
                  ? t('identity.dashboard.admin.access.saving')
                  : t('identity.dashboard.admin.access.save')}
              </button>
              <div className="sm:col-span-2 xl:col-span-3">
                <AdminError error={updateMutation.error} />
              </div>
            </form>
          )}

          <div className="admin-user-detail__desktop-grid grid gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold">
                {t('identity.dashboard.admin.access.assignedRoles')}
              </h4>
              <form
                className="flex flex-col gap-2 sm:flex-row"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (roleId) assignRoleMutation.mutate({ userId: selectedUserId, roleId });
                }}
              >
                <select
                  className={adminInputClass}
                  value={roleId}
                  onChange={(event) => setRoleId(event.target.value)}
                  aria-label={t('identity.dashboard.admin.access.selectRole')}
                >
                  <option value="">{t('identity.dashboard.admin.access.selectRole')}</option>
                  {assignableRoles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.label} ({role.code})
                    </option>
                  ))}
                </select>
                <button
                  className={adminButtonClass}
                  type="submit"
                  disabled={!roleId || assignRoleMutation.isPending}
                >
                  {t('identity.dashboard.admin.access.assign')}
                </button>
              </form>
              {userRolesQuery.data?.length ? (
                <ul className="divide-y divide-border rounded-md border border-border">
                  {userRolesQuery.data.map(({ role }) => (
                    <li
                      key={role.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                    >
                      <span className="min-w-0">
                        <strong className="block truncate">{role.label}</strong>
                        <small className="text-muted-foreground">{role.code}</small>
                      </span>
                      <button
                        className={adminSecondaryButtonClass}
                        type="button"
                        disabled={revokeRoleMutation.isPending}
                        onClick={() =>
                          revokeRoleMutation.mutate({ userId: selectedUserId, roleId: role.id })
                        }
                      >
                        {t('identity.dashboard.admin.access.remove')}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {t('identity.dashboard.admin.access.noAssignedRoles')}
                </p>
              )}
              <AdminError
                error={assignRoleMutation.error ?? revokeRoleMutation.error ?? rolesQuery.error}
              />
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold">
                {t('identity.dashboard.admin.access.effectivePermissions')}
              </h4>
              {effectivePermissionsQuery.data?.length ? (
                <ul className="flex flex-wrap gap-2">
                  {effectivePermissionsQuery.data.map((permission) => (
                    <li
                      key={permission.id}
                      className="rounded-full border border-border bg-background px-2.5 py-1 text-xs"
                      title={permission.description}
                    >
                      {permission.resource}.{permission.action}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {effectivePermissionsQuery.isPending
                    ? t('common.loading')
                    : t('identity.dashboard.admin.access.noEffectivePermissions')}
                </p>
              )}
            </div>
          </div>

          <div className="admin-user-detail__mobile md:hidden">
            <section className="admin-user-detail__roles" aria-labelledby="admin-user-mobile-roles">
              <h4 id="admin-user-mobile-roles">
                {t('identity.dashboard.admin.access.assignedRoles')}
              </h4>
              <div>
                {(rolesQuery.data?.data ?? []).map((role) => {
                  const isAssigned = assignedRoleIds.has(role.id);
                  return (
                    <button
                      key={role.id}
                      type="button"
                      className={isAssigned ? 'is-selected' : ''}
                      disabled={assignRoleMutation.isPending || revokeRoleMutation.isPending}
                      onClick={() =>
                        (isAssigned ? revokeRoleMutation : assignRoleMutation).mutate({
                          userId: selectedUserId,
                          roleId: role.id,
                        })
                      }
                    >
                      {getRoleDisplayLabel(role.code, role.label)}
                    </button>
                  );
                })}
              </div>
            </section>

            <section
              className="admin-user-detail__permissions"
              aria-labelledby="admin-user-mobile-permissions"
            >
              <h4 id="admin-user-mobile-permissions">
                {t('identity.dashboard.admin.access.effectivePermissions')}
              </h4>
              <p>{t('identity.dashboard.admin.access.effectivePermissionsDescription')}</p>
              {effectivePermissions.length ? (
                <ul>
                  {paginatedPermissions.map((permission) => (
                    <li key={permission.id}>
                      <span>
                        <strong>{getPermissionResourceLabel(permission.resource)}</strong>
                        <small>{getPermissionActionLabel(permission.action)}</small>
                      </span>
                      <span className="admin-user-detail__switch is-on" aria-hidden="true">
                        <span />
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="admin-user-detail__empty">
                  {effectivePermissionsQuery.isPending
                    ? t('common.loading')
                    : t('identity.dashboard.admin.access.noEffectivePermissions')}
                </p>
              )}
              {effectivePermissions.length > permissionPageSize && (
                <div className="admin-user-detail__permission-pagination">
                  <button
                    type="button"
                    disabled={permissionPage <= 1}
                    onClick={() => setPermissionPage((current) => Math.max(1, current - 1))}
                  >
                    {t('identity.dashboard.admin.access.previous')}
                  </button>
                  <span>
                    {t('identity.dashboard.admin.access.page', {
                      page: permissionPage,
                      totalPages: permissionTotalPages,
                    })}
                  </span>
                  <button
                    type="button"
                    disabled={permissionPage >= permissionTotalPages}
                    onClick={() =>
                      setPermissionPage((current) => Math.min(permissionTotalPages, current + 1))
                    }
                  >
                    {t('identity.dashboard.admin.access.next')}
                  </button>
                </div>
              )}
            </section>
          </div>
          <AdminError error={deactivateMutation.error ?? activateMutation.error} />
        </section>
      )}
    </div>
  );
}

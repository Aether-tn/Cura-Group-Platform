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

export default function AdminUsersPanel() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const tenantId = useAuthStore((state) => state.tenantId);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');
  const [roleId, setRoleId] = useState('');
  const createFormRef = useRef<HTMLFormElement>(null);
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
    onSuccess: invalidateIdentity,
  });
  const deactivateMutation = useMutation({
    mutationFn: (id: string) => identityAdminApi.deactivateUser(id),
    onSuccess: invalidateIdentity,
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

  return (
    <div className="space-y-5">
      <details className="rounded-lg border border-border">
        <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">
          {t('identity.dashboard.admin.access.createUser')}
        </summary>
        <form
          ref={createFormRef}
          className="grid gap-3 border-t border-border p-4 sm:grid-cols-2"
          onSubmit={submitCreate}
        >
          <label className="space-y-1.5 text-sm">
            <span>{t('identity.dashboard.admin.access.email')}</span>
            <input
              className={adminInputClass}
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={255}
            />
          </label>
          <label className="space-y-1.5 text-sm">
            <span>{t('identity.dashboard.admin.access.password')}</span>
            <input
              className={adminInputClass}
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
            />
          </label>
          <label className="space-y-1.5 text-sm">
            <span>{t('identity.dashboard.admin.access.phone')}</span>
            <input className={adminInputClass} name="phoneNumber" type="tel" autoComplete="tel" />
          </label>
          <p className="self-end text-xs text-muted-foreground">
            {t('identity.dashboard.admin.access.workerTypeImmutable')}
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

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex-1 space-y-1.5 text-sm">
          <span>{t('identity.dashboard.admin.access.searchUsers')}</span>
          <input
            className={adminInputClass}
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder={t('identity.dashboard.admin.access.email')}
          />
        </label>
        <label className="space-y-1.5 text-sm sm:w-48">
          <span>{t('identity.dashboard.admin.access.status')}</span>
          <select
            className={adminInputClass}
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="">{t('identity.dashboard.admin.access.allStatuses')}</option>
            <option value="active">{t('identity.dashboard.admin.active')}</option>
            <option value="inactive">{t('identity.dashboard.admin.inactive')}</option>
          </select>
        </label>
      </div>

      <AdminError error={usersQuery.error} />
      {usersQuery.isPending ? (
        <p className="py-8 text-center text-sm text-muted-foreground" role="status">
          {t('common.loading')}
        </p>
      ) : users.length ? (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">
                  {t('identity.dashboard.admin.access.user')}
                </th>
                <th scope="col" className="px-4 py-3">
                  {t('identity.dashboard.admin.access.workerType')}
                </th>
                <th scope="col" className="px-4 py-3">
                  {t('identity.dashboard.admin.access.created')}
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
              {users.map((adminUser) => (
                <tr key={adminUser.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{adminUser.email}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {adminUser.workerType?.label ?? adminUser.workerType?.code ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
                      new Date(adminUser.createdAt)
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        adminUser.isActive
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {t(
                        adminUser.isActive
                          ? 'identity.dashboard.admin.active'
                          : 'identity.dashboard.admin.inactive'
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        className={adminSecondaryButtonClass}
                        type="button"
                        aria-expanded={selectedUserId === adminUser.id}
                        onClick={() =>
                          setSelectedUserId((current) =>
                            current === adminUser.id ? '' : adminUser.id
                          )
                        }
                      >
                        {t('identity.dashboard.admin.access.details')}
                      </button>
                      <button
                        className={adminSecondaryButtonClass}
                        type="button"
                        disabled={deactivateMutation.isPending || activateMutation.isPending}
                        onClick={() =>
                          (adminUser.isActive ? deactivateMutation : activateMutation).mutate(
                            adminUser.id
                          )
                        }
                      >
                        {t(
                          adminUser.isActive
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
          {t('identity.dashboard.admin.access.noUsers')}
        </p>
      )}
      <AdminError error={deactivateMutation.error ?? activateMutation.error} />

      {selectedUserId && (
        <section
          className="space-y-4 rounded-lg border border-border bg-muted/20 p-4"
          aria-labelledby="admin-user-detail-title"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                {t('identity.dashboard.admin.access.userDetail')}
              </p>
              <h3 id="admin-user-detail-title" className="mt-1 font-semibold">
                {userQuery.data?.email ?? t('common.loading')}
              </h3>
            </div>
            <button
              className={adminSecondaryButtonClass}
              type="button"
              onClick={() => setSelectedUserId('')}
            >
              {t('identity.dashboard.admin.access.close')}
            </button>
          </div>
          <AdminError
            error={userQuery.error ?? userRolesQuery.error ?? effectivePermissionsQuery.error}
          />
          {userQuery.data && (
            <form
              key={`${selectedUserId}-${userQuery.data.updatedAt}`}
              className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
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

          <div className="grid gap-4 lg:grid-cols-2">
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
        </section>
      )}
    </div>
  );
}

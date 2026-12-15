import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { identityAdminApi } from '@/api/identityAdmin.api';
import { AdminError } from './AdminIdentityConsole.shared';
import {
  adminButtonClass,
  adminIdentityQueryKey,
  adminInputClass,
  adminSecondaryButtonClass,
} from './adminIdentityStyles';

export default function AdminUserAccessPanel({
  userId,
  tenantId,
}: {
  userId: string;
  tenantId: string | null;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [roleId, setRoleId] = useState('');

  const rolesQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'active-roles'],
    queryFn: () =>
      identityAdminApi.listRoles({
        page: 1,
        limit: 100,
        sort: 'code:asc',
        isActive: true,
      }),
  });
  const userRolesQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'user-roles', userId],
    queryFn: () => identityAdminApi.listUserRoles(userId),
  });
  const effectivePermissionsQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'effective-permissions', userId],
    queryFn: () => identityAdminApi.listEffectivePermissions(userId),
  });

  async function invalidateAccess() {
    await queryClient.invalidateQueries({ queryKey: adminIdentityQueryKey(tenantId) });
  }

  const assignRoleMutation = useMutation({
    mutationFn: (selectedRoleId: string) => identityAdminApi.assignUserRole(userId, selectedRoleId),
    onSuccess: async () => {
      setRoleId('');
      await invalidateAccess();
    },
  });
  const revokeRoleMutation = useMutation({
    mutationFn: (selectedRoleId: string) => identityAdminApi.revokeUserRole(userId, selectedRoleId),
    onSuccess: invalidateAccess,
  });

  const assignedRoleIds = new Set(
    (userRolesQuery.data ?? []).map((assignment) => assignment.role.id)
  );
  const assignableRoles = (rolesQuery.data?.data ?? []).filter(
    (role) => !assignedRoleIds.has(role.id)
  );
  const effectivePermissions = effectivePermissionsQuery.data ?? [];

  return (
    <div className="admin-user-detail__desktop-grid grid gap-4 lg:grid-cols-2">
      <section className="space-y-3" aria-labelledby="admin-user-roles-title">
        <h4 id="admin-user-roles-title" className="text-sm font-semibold">
          {t('identity.dashboard.admin.access.assignedRoles')}
        </h4>
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (roleId) assignRoleMutation.mutate(roleId);
          }}
        >
          <select
            className={adminInputClass}
            value={roleId}
            onChange={(event) => setRoleId(event.target.value)}
            aria-label={t('identity.dashboard.admin.access.selectRole')}
            disabled={rolesQuery.isPending || assignRoleMutation.isPending}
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
            {assignRoleMutation.isPending
              ? t('identity.dashboard.admin.access.assigning')
              : t('identity.dashboard.admin.access.assign')}
          </button>
        </form>

        {userRolesQuery.isPending ? (
          <p className="text-sm text-muted-foreground" role="status">
            {t('common.loading')}
          </p>
        ) : userRolesQuery.data?.length ? (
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
                  onClick={() => revokeRoleMutation.mutate(role.id)}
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
          error={
            rolesQuery.error ??
            userRolesQuery.error ??
            assignRoleMutation.error ??
            revokeRoleMutation.error
          }
        />
      </section>

      <section className="space-y-3" aria-labelledby="admin-user-permissions-title">
        <h4 id="admin-user-permissions-title" className="text-sm font-semibold">
          {t('identity.dashboard.admin.access.effectivePermissions')}
        </h4>
        <p className="text-sm text-muted-foreground">
          {t('identity.dashboard.admin.access.effectivePermissionsDescription')}
        </p>
        {effectivePermissionsQuery.isPending ? (
          <p className="text-sm text-muted-foreground" role="status">
            {t('common.loading')}
          </p>
        ) : effectivePermissions.length ? (
          <ul className="flex flex-wrap gap-2">
            {effectivePermissions.map((permission) => (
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
            {t('identity.dashboard.admin.access.noEffectivePermissions')}
          </p>
        )}
        <AdminError error={effectivePermissionsQuery.error} />
      </section>
    </div>
  );
}

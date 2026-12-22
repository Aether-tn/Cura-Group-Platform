import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { identityAdminApi } from '@/services/identityAdmin.api';
import { AdminError } from './AdminIdentityConsole.shared';
import { Button } from '@/components/ui/button';
import { adminIdentityQueryKey } from './adminIdentityStyles';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';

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
    queryKey: [...adminIdentityQueryKey(tenantId), 'roles'],
    queryFn: () =>
      identityAdminApi.listRoles({
        page: 1,
        limit: 100,
        sort: 'code:asc',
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
    <div className="admin-user-access grid gap-4 lg:grid-cols-2 max-md:gap-3">
      <Card as="section" className="admin-user-access__section space-y-3 max-md:overflow-hidden max-md:p-[13px] dark:max-md:bg-[#1a1a1a]" aria-labelledby="admin-user-roles-title">
        <h4
          id="admin-user-roles-title"
          className="text-sm font-semibold max-md:m-0 max-md:text-[13px]"
        >
          {t('identity.dashboard.admin.access.assignedRoles')}
        </h4>
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (roleId) assignRoleMutation.mutate(roleId);
          }}
        >
          <Select
            
            value={roleId}
            onChange={(event) => setRoleId(event.target.value)}
            aria-label={t('identity.dashboard.admin.access.selectRole')}
            disabled={rolesQuery.isPending || assignRoleMutation.isPending}
          >
            <option value="">{t('identity.dashboard.admin.access.selectRole')}</option>
            {assignableRoles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.label} ({role.code})
                {!role.isActive ? ` — ${t('identity.dashboard.admin.inactive')}` : ''}
              </option>
            ))}
          </Select>
          <Button
            variant="primary"
            type="submit"
            disabled={!roleId || assignRoleMutation.isPending}
          >
            {assignRoleMutation.isPending
              ? t('identity.dashboard.admin.access.assigning')
              : t('identity.dashboard.admin.access.assign')}
          </Button>
        </form>

        {userRolesQuery.isPending ? (
          <p className="text-sm text-[#737373] dark:text-[#a3a3a3]" role="status">
            {t('common.loading')}
          </p>
        ) : userRolesQuery.data?.length ? (
          <ul className="divide-y divide-[#e5e5e5] rounded-md border border-[#e5e5e5] dark:divide-[#2e2e2e] dark:border-[#2e2e2e]">
            {userRolesQuery.data.map(({ role }) => (
              <li
                key={role.id}
                className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
              >
                <span className="min-w-0">
                  <strong className="block truncate">{role.label}</strong>
                  <small className="text-[#737373] dark:text-[#a3a3a3]">{role.code}</small>
                </span>
                <Button
                  variant="secondary"
                  type="button"
                  disabled={revokeRoleMutation.isPending}
                  onClick={() => revokeRoleMutation.mutate(role.id)}
                >
                  {t('identity.dashboard.admin.access.remove')}
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#737373] dark:text-[#a3a3a3]">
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
      </Card>

      <Card as="section" className="admin-user-access__section admin-user-access__permissions space-y-3 max-md:overflow-hidden max-md:p-[13px] dark:max-md:bg-[#1a1a1a]" aria-labelledby="admin-user-permissions-title">
        <div className="admin-user-access__section-header flex items-center justify-between gap-2">
          <h4
            id="admin-user-permissions-title"
            className="text-sm font-semibold max-md:m-0 max-md:text-[13px]"
          >
            {t('identity.dashboard.admin.access.effectivePermissions')}
          </h4>
          {effectivePermissions.length > 0 && (
            <span className="admin-user-access__count max-md:shrink-0 max-md:rounded-full max-md:bg-[#f0f0f0] max-md:px-2 max-md:py-[3px] max-md:text-[9px] max-md:font-bold max-md:text-[#111111] dark:max-md:bg-[#2a2a2a] dark:max-md:text-[#f4f4f4]">
              {t('identity.dashboard.admin.access.permissionCount', {
                count: effectivePermissions.length,
              })}
            </span>
          )}
        </div>
        <p className="text-sm text-[#737373] max-md:m-0 max-md:text-[10px] dark:text-[#a3a3a3]">
          {t('identity.dashboard.admin.access.effectivePermissionsDescription')}
        </p>
        {effectivePermissionsQuery.isPending ? (
          <p className="text-sm text-[#737373] dark:text-[#a3a3a3]" role="status">
            {t('common.loading')}
          </p>
        ) : effectivePermissions.length ? (
          <>
            {effectivePermissions.length > 4 && (
              <p
                className="admin-user-access__scroll-hint max-md:flex max-md:items-center max-md:gap-1.5 max-md:font-bold max-md:text-[#111111] max-md:before:text-sm max-md:before:content-['↓'] dark:max-md:text-[#f4f4f4]"
                role="note"
              >
                {t('identity.dashboard.admin.access.scrollPermissions')}
              </p>
            )}
            <ul
              className="admin-user-access__permission-list max-md:m-0 max-md:max-h-[280px] max-md:list-none max-md:overflow-y-auto max-md:overscroll-contain max-md:rounded-[14px] max-md:border max-md:border-[var(--ui-card-border)] max-md:bg-[#fafafa] max-md:p-0 max-md:[scrollbar-color:#bdbdbd_transparent] dark:max-md:bg-[#111111]"
              aria-label={t('identity.dashboard.admin.access.effectivePermissions')}
            >
              {effectivePermissions.map((permission) => (
                <li
                  key={permission.id}
                  className="max-md:grid max-md:gap-[5px] max-md:border-b max-md:border-[#e5e5e5] max-md:px-3 max-md:py-[11px] max-md:last:border-b-0 dark:max-md:border-[#2e2e2e]"
                >
                  <span className="admin-user-access__permission-name max-md:flex max-md:min-w-0 max-md:items-center max-md:gap-[7px]">
                    <strong className="max-md:overflow-hidden max-md:text-[11px] max-md:text-ellipsis max-md:whitespace-nowrap max-md:text-[#1f3029] dark:max-md:text-[#f4f4f4]">
                      {permission.resource}
                    </strong>
                    <span className="max-md:shrink-0 max-md:rounded-full max-md:bg-[#f0f0f0] max-md:px-[7px] max-md:py-0.5 max-md:text-[9px] max-md:font-bold max-md:text-[#111111] dark:max-md:bg-[#2a2a2a] dark:max-md:text-[#f4f4f4]">
                      {permission.action}
                    </span>
                  </span>
                  <p className="max-md:m-0 max-md:text-[10px] max-md:leading-[1.45] max-md:text-[#737373] dark:max-md:text-[#a3a3a3]">
                    {permission.description}
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm text-[#737373] dark:text-[#a3a3a3]">
            {t('identity.dashboard.admin.access.noEffectivePermissions')}
          </p>
        )}
        <AdminError error={effectivePermissionsQuery.error} />
      </Card>
    </div>
  );
}

import type { User } from '@/types/auth';
import { useTranslation } from 'react-i18next';
import { AdminError, AdminPagination } from './AdminIdentityConsole.shared';
import { getUserInitials } from './adminUsersFormatting';
import {
  adminStatusInfoClass,
  adminStatusMutedClass,
  adminStatusSuccessClass,
  adminStatusWarningClass,
} from './adminIdentityStyles';
import FormField from '@/components/ui/FormField';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';

function getRoleLabel(user: User): string {
  const code = user.workerType?.code?.toLocaleUpperCase() ?? '';
  if (code.includes('ADMIN')) return 'Admin';
  if (code.includes('MANAGER')) return 'Manager';
  if (code.includes('SUPERVISOR')) return 'Supervisor';
  if (code.includes('USER')) return 'User';
  if (code.includes('VISITOR')) return 'Visitor';
  return user.workerType?.label ?? code;
}

function getRoleBadgeClass(roleLabel: string): string {
  const normalized = roleLabel.toLocaleLowerCase();
  if (normalized === 'admin' || normalized === 'super-administrator') {
    return adminStatusSuccessClass;
  }
  if (normalized === 'manager') return adminStatusWarningClass;
  if (normalized === 'visitor') return adminStatusMutedClass;
  return adminStatusInfoClass;
}

export default function AdminUsersList({
  users,
  selectedUserId,
  page,
  totalPages,
  search,
  statusFilter,
  isPending,
  error,
  isMutationPending,
  onPageChange,
  onSearchChange,
  onStatusFilterChange,
  onSelectUser,
  onToggleStatus,
}: {
  users: User[];
  selectedUserId: string;
  page: number;
  totalPages: number;
  search: string;
  statusFilter: string;
  isPending: boolean;
  error: unknown;
  isMutationPending: boolean;
  onPageChange: (page: number) => void;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onSelectUser: (userId: string) => void;
  onToggleStatus: (user: User) => void;
}) {
  const { t } = useTranslation();

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row max-md:gap-2">
        <FormField
          className="flex-1 space-y-1.5 text-sm max-md:gap-1 max-md:space-y-0 [&>span]:max-md:text-[10px]"
          label={t('identity.dashboard.admin.access.searchUsers')}
          labelAsSpan
        >
          <Input
            className="max-md:min-h-[38px] max-md:text-[11px]"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t('identity.dashboard.admin.access.email')}
          />
        </FormField>
        <FormField
          className="space-y-1.5 text-sm sm:w-48 max-md:gap-1 max-md:space-y-0 [&>span]:max-md:text-[10px]"
          label={t('identity.dashboard.admin.access.status')}
          labelAsSpan
        >
          <Select
            className="max-md:min-h-[38px] max-md:text-[11px]"
            value={statusFilter}
            onChange={(event) => onStatusFilterChange(event.target.value)}
          >
            <option value="">{t('identity.dashboard.admin.access.allStatuses')}</option>
            <option value="active">{t('identity.dashboard.admin.active')}</option>
            <option value="inactive">{t('identity.dashboard.admin.inactive')}</option>
          </Select>
        </FormField>
      </div>

      <AdminError error={error} />
      {isPending ? (
        <p className="py-8 text-center text-sm text-[#737373] dark:text-[#a3a3a3]" role="status">
          {t('common.loading')}
        </p>
      ) : users.length ? (
        <>
          <Card as="div" className="admin-users-mobile-list overflow-hidden md:hidden">
            {users.map((adminUser) => (
              <Card as="article" variant="plain" key={adminUser.id} className="admin-users-mobile-card relative grid min-h-[62px] grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-[9px] px-[11px] py-[9px] max-md:min-h-[58px] max-md:grid-cols-[32px_minmax(0,1fr)_auto] max-md:gap-2 max-md:px-2.5 max-md:py-2 [&+&]:border-t">
                <span
                  className="admin-users-mobile-card__avatar grid h-[34px] w-[34px] place-items-center rounded-full bg-[#f0f0f0] text-[10px] font-bold text-[#111111] max-md:h-8 max-md:w-8 dark:bg-[#2a2a2a] dark:text-[#f4f4f4]"
                  aria-hidden="true"
                >
                  {getUserInitials(adminUser.email)}
                </span>
                <div className="admin-users-mobile-card__identity grid min-w-0 gap-0.5">
                  <strong className="overflow-hidden text-[11px] text-ellipsis whitespace-nowrap">
                    {adminUser.email.split('@')[0]}
                  </strong>
                  <small className="overflow-hidden text-[9px] text-ellipsis whitespace-nowrap text-[#737373] dark:text-[#a3a3a3]">
                    {adminUser.email}
                  </small>
                </div>
                <div className="admin-users-mobile-card__meta grid justify-items-end gap-1">
                  <span
                    className={cn(
                      `admin-users-mobile-card__role admin-users-mobile-card__role--${getRoleLabel(adminUser).toLocaleLowerCase()}`,
                      'inline-flex min-h-[18px] items-center rounded-full px-[7px] py-0.5 text-[8px] font-bold',
                      getRoleBadgeClass(getRoleLabel(adminUser))
                    )}
                  >
                    {getRoleLabel(adminUser)}
                  </span>
                  <span
                    className={cn(
                      'admin-users-mobile-card__status inline-flex min-h-[18px] items-center rounded-full px-[7px] py-0.5 text-[8px] font-bold',
                      adminUser.isActive
                        ? `is-active ${adminStatusSuccessClass}`
                        : `is-inactive ${adminStatusMutedClass}`
                    )}
                  >
                    {t(
                      adminUser.isActive
                        ? 'identity.dashboard.admin.active'
                        : 'identity.dashboard.admin.inactive'
                    )}
                  </span>
                </div>
                <Button
                  variant="plain"
                  className="absolute inset-0 z-[1] cursor-pointer rounded-xl border-0 bg-transparent text-transparent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#111111] dark:focus-visible:outline-[#f4f4f4]"
                  type="button"
                  aria-label={`${t('identity.dashboard.admin.access.details')}: ${adminUser.email}`}
                  onClick={() => onSelectUser(adminUser.id)}
                >
                  {t('identity.dashboard.admin.access.details')}
                </Button>
              </Card>
            ))}
            <div className="admin-users-mobile-pagination border-t border-[#e5e5e5] dark:border-[#2e2e2e]">
              <AdminPagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
            </div>
          </Card>
          <div className="admin-users-table-wrap hidden overflow-x-auto rounded-lg border border-[#e5e5e5] md:block dark:border-[#2e2e2e]">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-[#f0f0f0]/50 text-xs uppercase tracking-wide text-[#737373] dark:bg-[#2a2a2a]/50 dark:text-[#a3a3a3]">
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
              <tbody className="divide-y divide-[#e5e5e5] dark:divide-[#2e2e2e]">
                {users.map((adminUser) => (
                  <tr
                    key={adminUser.id}
                    className="hover:bg-[#f0f0f0]/30 dark:hover:bg-[#2a2a2a]/30"
                  >
                    <td className="px-4 py-3 font-medium">{adminUser.email}</td>
                    <td className="px-4 py-3 text-[#737373] dark:text-[#a3a3a3]">
                      {adminUser.workerType?.label ?? adminUser.workerType?.code ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-[#737373] dark:text-[#a3a3a3]">
                      {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
                        new Date(adminUser.createdAt)
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          adminUser.isActive
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'bg-[#f0f0f0] text-[#737373] dark:bg-[#2a2a2a] dark:text-[#a3a3a3]'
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
                        <Button
                          variant="secondary"
                          type="button"
                          aria-expanded={selectedUserId === adminUser.id}
                          onClick={() => onSelectUser(adminUser.id)}
                        >
                          {t('identity.dashboard.admin.access.details')}
                        </Button>
                        <Button
                          variant="secondary"
                          type="button"
                          disabled={isMutationPending}
                          onClick={() => onToggleStatus(adminUser)}
                        >
                          {t(
                            adminUser.isActive
                              ? 'identity.dashboard.admin.access.deactivate'
                              : 'identity.dashboard.admin.access.activate'
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <AdminPagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
          </div>
        </>
      ) : (
        <p className="rounded-lg border border-dashed border-[#e5e5e5] px-4 py-8 text-center text-sm text-[#737373] dark:border-[#2e2e2e] dark:text-[#a3a3a3]">
          {t('identity.dashboard.admin.access.noUsers')}
        </p>
      )}
    </>
  );
}

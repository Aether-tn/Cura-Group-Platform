import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { identityAdminApi } from '@/services/identityAdmin.api';
import { useAuthStore } from '@/app/store';
import { AdminError } from './AdminIdentityConsole.shared';
import { adminIdentityQueryKey } from './adminIdentityStyles';
import AdminUsersCreateForm from './AdminUsersCreateForm';
import AdminUsersList from './AdminUsersList';
import AdminUserAccessPanel from './AdminUserAccessPanel';
import { getUserInitials } from './adminUsersFormatting';
import FormField from '@/components/ui/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

const pageSize = 25;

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
  const userQuery = useQuery({
    queryKey: [...adminIdentityQueryKey(tenantId), 'user', selectedUserId],
    queryFn: () => identityAdminApi.getUser(selectedUserId),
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

  return (
    <div className="admin-users-panel space-y-5 max-md:flex max-md:flex-col max-md:gap-3 max-md:space-y-0">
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
        <Card as="section" className="admin-user-detail space-y-4 bg-[#f0f0f0]/20 p-4 max-md:gap-3 max-md:space-y-0 max-md:rounded-none max-md:border-0 max-md:bg-transparent max-md:p-0 max-md:shadow-none" aria-labelledby="admin-user-detail-title">
          <div className="admin-user-detail__header flex flex-wrap items-start justify-between gap-3 max-md:hidden">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                {t('identity.dashboard.admin.access.userDetail')}
              </p>
              <h3 id="admin-user-detail-title" className="mt-1 font-semibold">
                {userQuery.data?.email ?? t('common.loading')}
              </h3>
            </div>
            {userQuery.data?.isActive && (
              <Button
                variant="danger" size="sm"
                type="button"
                disabled={deactivateMutation.isPending}
                onClick={() => setConfirmUserDeletion(true)}
              >
                {t('identity.dashboard.admin.access.deleteUser')}
              </Button>
            )}
            <Button
              variant="secondary"
              type="button"
              onClick={() => navigate('/dashboard')}
            >
              {t('identity.dashboard.admin.access.close')}
            </Button>
          </div>
          <AdminError error={userQuery.error} />
          {userQuery.data && (
            <Card as="div" className="admin-user-detail__mobile-profile grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-2.5 px-3.5 py-[13px] md:hidden">
              <span
                className="grid h-[52px] w-[52px] place-items-center rounded-full bg-[#111111] text-[13px] font-bold text-white dark:bg-[#f4f4f4] dark:text-[#111111]"
                aria-hidden="true"
              >
                {getUserInitials(userQuery.data.email)}
              </span>
              <div className="grid min-w-0 gap-[3px]">
                <strong className="overflow-hidden text-[13px] text-ellipsis whitespace-nowrap">
                  {userQuery.data.email.split('@')[0]}
                </strong>
                <small className="overflow-hidden text-[10px] text-ellipsis whitespace-nowrap text-[#737373] dark:text-[#a3a3a3]">
                  {userQuery.data.email}
                </small>
              </div>
              <span
                className={`rounded-full px-[7px] py-[3px] text-[8px] font-bold ${
                  userQuery.data.isActive
                    ? 'admin-user-detail__active bg-[#e2f4e9] text-[#16814b] dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-[#f0f0f0] text-[#737373] dark:bg-[#2a2a2a] dark:text-[#a3a3a3]'
                }`}
              >
                {t(
                  userQuery.data.isActive
                    ? 'identity.dashboard.admin.active'
                    : 'identity.dashboard.admin.inactive'
                )}
              </span>
            </Card>
          )}
          {userQuery.data && (
            <div className="admin-user-detail__mobile-actions grid grid-cols-2 gap-[9px] md:hidden [&>button]:min-h-[42px] [&>button]:min-w-0 [&>button]:overflow-hidden [&>button]:px-2.5 [&>button]:text-[10px] [&>button]:text-ellipsis [&>button]:whitespace-nowrap [&>button:last-child]:col-span-2">
              <Button
                variant="secondary"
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
              </Button>
              <Button
                variant={userQuery.data.isActive ? 'danger' : 'secondary'}
                size="sm"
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
              </Button>
              <Button
                variant="primary"
                type="button"
                onClick={() => navigate('/dashboard')}
              >
                {t('identity.dashboard.admin.access.done')}
              </Button>
            </div>
          )}
          {confirmUserDeletion && (
            <Card as="div" className="space-y-3 border-destructive/30 bg-destructive/5 p-3" role="alertdialog" aria-labelledby="user-delete-title" aria-describedby="user-delete-description">
              <div>
                <h4 id="user-delete-title" className="text-sm font-semibold text-destructive">
                  {t('identity.dashboard.admin.access.confirmDeleteUserTitle')}
                </h4>
                <p id="user-delete-description" className="mt-1 text-sm text-muted-foreground">
                  {t('identity.dashboard.admin.access.confirmDeleteUserDescription')}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => setConfirmUserDeletion(false)}
                >
                  {t('identity.dashboard.admin.access.cancel')}
                </Button>
                <Button
                  variant="danger" size="sm"
                  type="button"
                  disabled={deactivateMutation.isPending}
                  onClick={() => deactivateMutation.mutate(selectedUserId)}
                >
                  {deactivateMutation.isPending
                    ? t('identity.dashboard.admin.access.deleting')
                    : t('identity.dashboard.admin.access.confirmDeleteUser')}
                </Button>
              </div>
            </Card>
          )}
          {userQuery.data && (
            <form
              ref={updateFormRef}
              key={`${selectedUserId}-${userQuery.data.updatedAt}`}
              id="admin-user-edit-form"
              className={`admin-user-detail__form grid gap-3 sm:grid-cols-2 xl:grid-cols-3 ${
                editingUserId === selectedUserId
                  ? 'is-mobile-editing max-md:rounded-[14px] max-md:border max-md:border-[var(--ui-card-border)] max-md:bg-[var(--ui-card-bg)] max-md:p-[13px]'
                  : 'max-md:hidden'
              }`}
              onSubmit={submitUpdate}
            >
              <FormField
                className="space-y-1.5 text-sm"
                label={t('identity.dashboard.admin.access.email')}
                labelAsSpan
              >
                <Input name="email"
                  type="email"
                  required
                  maxLength={255}
                  defaultValue={userQuery.data.email}
                />
              </FormField>
              <FormField
                className="space-y-1.5 text-sm"
                label={t('identity.dashboard.admin.access.phone')}
                labelAsSpan
              >
                <Input name="phoneNumber"
                  type="tel"
                  defaultValue={userQuery.data.phoneNumber ?? ''}
                />
              </FormField>
              <FormField
                className="space-y-1.5 text-sm"
                label={t('identity.dashboard.admin.access.newPassword')}
                labelAsSpan
              >
                <Input name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                />
              </FormField>
              {currentUserId === selectedUserId && (
                <FormField
                  className="space-y-1.5 text-sm"
                  label={t('identity.dashboard.admin.access.currentPassword')}
                  labelAsSpan
                >
                  <Input name="currentPassword"
                    type="password"
                    autoComplete="current-password"
                  />
                </FormField>
              )}
              <Button
                variant="primary" className="self-end"
                type="submit"
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending
                  ? t('identity.dashboard.admin.access.saving')
                  : t('identity.dashboard.admin.access.save')}
              </Button>
              <div className="sm:col-span-2 xl:col-span-3">
                <AdminError error={updateMutation.error} />
              </div>
            </form>
          )}

          <AdminUserAccessPanel userId={selectedUserId} tenantId={tenantId} />
          <AdminError error={deactivateMutation.error ?? activateMutation.error} />
        </Card>
      )}
    </div>
  );
}

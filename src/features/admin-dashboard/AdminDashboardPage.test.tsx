import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminDashboardPage from './AdminDashboardPage';

const {
  listRecentMock,
  getTreeMock,
  serviceCatalogApiMocks,
  identityAdminApiMocks,
  mockAuthState,
} = vi.hoisted(() => ({
  listRecentMock: vi.fn(),
  getTreeMock: vi.fn(),
  serviceCatalogApiMocks: {
    list: vi.fn(),
    getByCode: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    archive: vi.fn(),
    deactivate: vi.fn(),
    activate: vi.fn(),
  },
  identityAdminApiMocks: {
    listUsers: vi.fn(),
    listRoles: vi.fn(),
    listPermissions: vi.fn(),
    getPermission: vi.fn(),
    listPermissionRoles: vi.fn(),
    getUser: vi.fn(),
    listUserRoles: vi.fn(),
    listEffectivePermissions: vi.fn(),
    assignUserRole: vi.fn(),
    revokeUserRole: vi.fn(),
    createUser: vi.fn(),
    updateUser: vi.fn(),
    deactivateUser: vi.fn(),
    activateUser: vi.fn(),
    deactivateRole: vi.fn(),
    activateRole: vi.fn(),
    updatePermission: vi.fn(),
    listRolePermissions: vi.fn(),
    assignRolePermission: vi.fn(),
    revokeRolePermission: vi.fn(),
  },
  mockAuthState: {
    user: { id: 'admin-id', email: 'admin.user@example.com' },
    tenantId: 'tenant-id',
  },
}));

vi.mock('@/services/users.api', () => ({
  usersApi: { listRecent: listRecentMock },
}));

vi.mock('@/services/serviceCatalog.api', () => ({
  serviceCatalogApi: {
    getTree: getTreeMock,
    ...serviceCatalogApiMocks,
  },
}));

vi.mock('@/services/identityAdmin.api', () => ({
  identityAdminApi: identityAdminApiMocks,
}));

vi.mock('@/app/store', () => ({
  useAuthStore: (selector: (state: typeof mockAuthState) => unknown) => selector(mockAuthState),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    i18n: { language: 'fr', changeLanguage: vi.fn() },
    t: (key: string, values?: Record<string, string | number>) =>
      key === 'identity.dashboard.admin.greeting' ? `Bonjour, ${values?.name}` : key,
  }),
}));

describe('AdminDashboardPage', () => {
  beforeEach(() => {
    Object.values(identityAdminApiMocks).forEach((mock) => mock.mockReset());
    Object.values(serviceCatalogApiMocks).forEach((mock) => mock.mockReset());
    identityAdminApiMocks.listUsers.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'user-id',
          tenantId: 'tenant-id',
          email: 'new.user@example.com',
          isActive: true,
          createdAt: '2026-12-01T10:00:00.000Z',
          workerType: { code: 'ADMINISTRATOR', label: 'Administrator' },
        },
      ],
      meta: { pagination: { page: 1, limit: 25, total: 14, totalPages: 1 } },
    });
    identityAdminApiMocks.listRoles.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'role-id',
          code: 'PROPERTY_MANAGER',
          label: 'Property manager',
          isActive: true,
          tenantId: 'tenant-id',
          createdAt: '2026-12-01T10:00:00.000Z',
          updatedAt: '2026-12-01T10:00:00.000Z',
        },
      ],
      meta: { pagination: { page: 1, limit: 100, total: 1, totalPages: 1 } },
    });
    identityAdminApiMocks.listPermissions.mockResolvedValue({
      success: true,
      data: [],
      meta: { pagination: { page: 1, limit: 100, total: 0, totalPages: 1 } },
    });
    identityAdminApiMocks.getPermission.mockResolvedValue({
      id: 'properties-read',
      resource: 'PROPERTIES',
      action: 'READ',
      description: 'Read properties',
    });
    identityAdminApiMocks.listPermissionRoles.mockResolvedValue([]);
    identityAdminApiMocks.updatePermission.mockResolvedValue({
      id: 'properties-read',
      resource: 'PROPERTIES',
      action: 'READ',
      description: 'Updated description',
    });
    identityAdminApiMocks.listRolePermissions.mockResolvedValue([]);
    listRecentMock.mockReset().mockResolvedValue({
      success: true,
      data: [
        {
          id: 'user-id',
          email: 'new.user@example.com',
          isActive: true,
          createdAt: '2026-12-01T10:00:00.000Z',
          workerType: { code: 'ADMINISTRATOR', label: 'Administrator' },
        },
      ],
      meta: { pagination: { page: 1, limit: 5, total: 14, totalPages: 3 } },
    });
    getTreeMock.mockReset().mockResolvedValue([
      {
        id: 'service-active',
        isActive: true,
        archivedAt: null,
        children: [
          {
            id: 'service-inactive',
            isActive: false,
            archivedAt: null,
            children: [],
          },
        ],
      },
    ]);
    serviceCatalogApiMocks.list.mockReset().mockResolvedValue({
      success: true,
      data: [
        {
          id: 'service-active',
          tenantId: 'tenant-id',
          parentId: null,
          code: 'JARDINAGE',
          name: 'Jardinage',
          description: null,
          billingUnit: null,
          unitPrice: null,
          currency: null,
          taxRate: null,
          isActive: true,
          archivedAt: null,
          createdAt: '2026-12-01T10:00:00.000Z',
          updatedAt: '2026-12-01T10:00:00.000Z',
          children: [],
        },
      ],
      meta: { pagination: { page: 1, limit: 5, total: 1, totalPages: 1 } },
    });
  });

  it('shows tenant user totals, service status counts, and recent accounts', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    expect(await screen.findAllByRole('heading', { name: 'Bonjour, Admin User' })).toHaveLength(2);
    expect(await screen.findByText('14')).toBeInTheDocument();
    expect(screen.getAllByText('1')).toHaveLength(2);
    expect(screen.getAllByText('new.user@example.com')).toHaveLength(1);
    expect(listRecentMock).toHaveBeenCalledOnce();
    expect(getTreeMock).toHaveBeenCalledOnce();
    expect(identityAdminApiMocks.listUsers).not.toHaveBeenCalled();
    expect(identityAdminApiMocks.listRoles).not.toHaveBeenCalled();
  });

  it('opens the service catalog from settings and opens the create popup', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    const desktopNavigation = await screen.findByRole('navigation', {
      name: 'common.navigation',
    });
    fireEvent.click(
      within(desktopNavigation).getByRole('button', {
        name: 'identity.dashboard.admin.settings',
      })
    );

    const catalogButton = await screen.findByRole('button', {
      name: /identity.dashboard.admin.viewServices/,
    });
    fireEvent.click(catalogButton);

    expect(
      await screen.findByRole('heading', {
        level: 3,
        name: 'identity.dashboard.admin.catalog.title',
      })
    ).toBeInTheDocument();
    expect(await screen.findByText('Jardinage')).toBeInTheDocument();
    expect(serviceCatalogApiMocks.list).toHaveBeenCalledWith({
      page: 1,
      limit: 5,
      sort: 'name:asc',
    });

    fireEvent.click(screen.getByRole('button', { name: 'identity.dashboard.admin.catalog.add' }));

    expect(
      await screen.findByRole('dialog', {
        name: 'identity.dashboard.admin.catalog.createService',
      })
    ).toBeInTheDocument();
  });

  it('loads the live role and permission matrix when switching to access management', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    const mobileNavigation = await screen.findByRole('navigation', {
      name: 'identity.dashboard.admin.mobileNavigation',
    });
    fireEvent.click(
      within(mobileNavigation).getByRole('button', {
        name: 'identity.dashboard.admin.access.matrixTitle',
      })
    );

    expect(
      await screen.findByRole('heading', {
        level: 3,
        name: 'identity.dashboard.admin.access.matrixTitle',
      })
    ).toBeInTheDocument();
    expect(identityAdminApiMocks.listRoles).toHaveBeenCalledWith({
      page: 1,
      limit: 100,
      sort: 'code:asc',
    });

    fireEvent.click(
      screen.getByRole('tab', { name: 'identity.dashboard.admin.access.permissions' })
    );
    await waitFor(() =>
      expect(identityAdminApiMocks.listPermissions).toHaveBeenCalledWith({
        page: 1,
        limit: 5,
        sort: 'resource:asc,action:asc',
      })
    );
  });

  it('opens permission details in a popup and updates its description', async () => {
    identityAdminApiMocks.listPermissions.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'properties-read',
          resource: 'PROPERTIES',
          action: 'READ',
          description: 'Read properties',
        },
      ],
      meta: { pagination: { page: 1, limit: 5, total: 1, totalPages: 1 } },
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    const mobileNavigation = await screen.findByRole('navigation', {
      name: 'identity.dashboard.admin.mobileNavigation',
    });
    fireEvent.click(
      within(mobileNavigation).getByRole('button', {
        name: 'identity.dashboard.admin.access.matrixTitle',
      })
    );
    fireEvent.click(
      screen.getByRole('tab', { name: 'identity.dashboard.admin.access.permissions' })
    );
    fireEvent.click(await screen.findByRole('button', { name: 'PROPERTIES.READ' }));

    expect(await screen.findByRole('dialog', { name: 'PROPERTIES.READ' })).toBeInTheDocument();
    const descriptionInput = await screen.findByDisplayValue('Read properties');
    fireEvent.change(descriptionInput, { target: { value: 'Updated description' } });
    fireEvent.click(
      screen.getByRole('button', {
        name: 'identity.dashboard.admin.access.updatePermission',
      })
    );

    await waitFor(() =>
      expect(identityAdminApiMocks.updatePermission).toHaveBeenCalledWith('properties-read', {
        description: 'Updated description',
      })
    );
  });

  it('opens the create-user form from the mobile admin navigation', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    const mobileNavigation = await screen.findByRole('navigation', {
      name: 'identity.dashboard.admin.mobileNavigation',
    });
    fireEvent.click(
      within(mobileNavigation).getByRole('button', {
        name: 'identity.dashboard.admin.openCreateUser',
      })
    );

    expect(await screen.findByText('identity.dashboard.admin.access.inviteUser')).toHaveProperty(
      'parentElement.open',
      true
    );
  });

  it('updates and deactivates a user from the selected-user details', async () => {
    const user = {
      id: 'user-id',
      tenantId: 'tenant-id',
      email: 'new.user@example.com',
      phoneNumber: '+33123456789',
      isActive: true,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
      workerType: { code: 'ADMINISTRATOR', label: 'Administrator' },
    };
    identityAdminApiMocks.getUser.mockResolvedValue(user);
    identityAdminApiMocks.listUserRoles.mockResolvedValue([]);
    identityAdminApiMocks.listEffectivePermissions.mockResolvedValue([]);
    identityAdminApiMocks.updateUser.mockResolvedValue({
      ...user,
      email: 'updated.user@example.com',
    });

    identityAdminApiMocks.deactivateUser.mockResolvedValue({ ...user, isActive: false });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage initialSection="users" initialSelectedUserId="user-id" />
        </QueryClientProvider>
      </MemoryRouter>
    );

    const userDetail = await screen.findByRole('region', { name: user.email });
    expect(listRecentMock).not.toHaveBeenCalled();
    expect(getTreeMock).not.toHaveBeenCalled();

    fireEvent.click(
      within(userDetail).getByRole('button', {
        name: 'identity.dashboard.admin.access.editUser',
      })
    );
    fireEvent.change(within(userDetail).getByLabelText('identity.dashboard.admin.access.email'), {
      target: { value: 'updated.user@example.com' },
    });
    fireEvent.click(
      within(userDetail).getByRole('button', { name: 'identity.dashboard.admin.access.save' })
    );

    await waitFor(() =>
      expect(identityAdminApiMocks.updateUser).toHaveBeenCalledWith('user-id', {
        email: 'updated.user@example.com',
        phoneNumber: '+33123456789',
      })
    );

    const deleteButtons = within(userDetail).getAllByRole('button', {
      name: 'identity.dashboard.admin.access.deleteUser',
    });
    expect(deleteButtons).toHaveLength(2);
    fireEvent.click(deleteButtons[1]);
    const deleteConfirmation = within(userDetail).getByRole('alertdialog');
    expect(deleteConfirmation).toHaveTextContent(
      'identity.dashboard.admin.access.confirmDeleteUserDescription'
    );
    fireEvent.click(
      within(deleteConfirmation).getByRole('button', {
        name: 'identity.dashboard.admin.access.confirmDeleteUser',
      })
    );
    await waitFor(() =>
      expect(identityAdminApiMocks.deactivateUser).toHaveBeenCalledWith('user-id')
    );
  });

  it('shows a user roles and effective permissions and assigns a new role', async () => {
    identityAdminApiMocks.getUser.mockResolvedValue({
      id: 'user-id',
      tenantId: 'tenant-id',
      email: 'new.user@example.com',
      isActive: true,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    });
    identityAdminApiMocks.listUserRoles.mockResolvedValue([
      {
        id: 'assignment-id',
        assignedAt: '2026-12-01T10:00:00.000Z',
        role: {
          id: 'role-id',
          code: 'PROPERTY_MANAGER',
          label: 'Property manager',
          isActive: true,
          tenantId: 'tenant-id',
        },
      },
    ]);
    identityAdminApiMocks.listEffectivePermissions.mockResolvedValue([
      {
        id: 'permission-id',
        resource: 'PROPERTIES',
        action: 'READ',
        description: 'Read properties',
      },
      {
        id: 'permission-id-2',
        resource: 'PROPERTIES',
        action: 'CREATE',
        description: 'Create properties',
      },
      {
        id: 'permission-id-3',
        resource: 'WORK_ORDERS',
        action: 'READ',
        description: 'Read work orders',
      },
      {
        id: 'permission-id-4',
        resource: 'WORK_ORDERS',
        action: 'UPDATE',
        description: 'Update work orders',
      },
      {
        id: 'permission-id-5',
        resource: 'USERS',
        action: 'READ',
        description: 'Read users',
      },
    ]);
    identityAdminApiMocks.listRoles.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'role-id',
          code: 'PROPERTY_MANAGER',
          label: 'Property manager',
          isActive: true,
          tenantId: 'tenant-id',
          createdAt: '2026-12-01T10:00:00.000Z',
          updatedAt: '2026-12-01T10:00:00.000Z',
        },
        {
          id: 'new-role-id',
          code: 'SUPERVISOR',
          label: 'Supervisor',
          isActive: true,
          tenantId: 'tenant-id',
          createdAt: '2026-12-01T10:00:00.000Z',
          updatedAt: '2026-12-01T10:00:00.000Z',
        },
        {
          id: 'manager-role-id',
          code: 'MANAGER',
          label: 'Manager',
          isActive: false,
          tenantId: 'tenant-id',
          createdAt: '2026-12-01T10:00:00.000Z',
          updatedAt: '2026-12-15T08:53:40.000Z',
        },
      ],
      meta: { pagination: { page: 1, limit: 100, total: 3, totalPages: 1 } },
    });
    identityAdminApiMocks.assignUserRole.mockResolvedValue({
      id: 'new-assignment-id',
      userId: 'user-id',
      roleId: 'new-role-id',
      assignedAt: '2026-12-02T10:00:00.000Z',
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage initialSection="users" initialSelectedUserId="user-id" />
        </QueryClientProvider>
      </MemoryRouter>
    );

    const userDetail = await screen.findByRole('region', { name: 'new.user@example.com' });
    expect(within(userDetail).getByText('Property manager')).toBeInTheDocument();
    expect(
      within(userDetail).getByRole('list', {
        name: 'identity.dashboard.admin.access.effectivePermissions',
      })
    ).toHaveTextContent('PROPERTIES');
    expect(within(userDetail).getByRole('note')).toHaveTextContent(
      'identity.dashboard.admin.access.scrollPermissions'
    );
    expect(
      within(userDetail).getByRole('option', {
        name: 'Manager (MANAGER) — identity.dashboard.admin.inactive',
      })
    ).toBeInTheDocument();

    fireEvent.change(
      within(userDetail).getByLabelText('identity.dashboard.admin.access.selectRole'),
      { target: { value: 'new-role-id' } }
    );
    fireEvent.click(
      within(userDetail).getByRole('button', {
        name: 'identity.dashboard.admin.access.assign',
      })
    );

    await waitFor(() =>
      expect(identityAdminApiMocks.assignUserRole).toHaveBeenCalledWith('user-id', 'new-role-id')
    );
  });

  it('shows one admin section at a time through the sidebar', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    const sidebar = screen.getByRole('navigation', { name: 'common.navigation' });
    fireEvent.click(
      within(sidebar).getByRole('button', {
        name: 'identity.dashboard.admin.access.users',
      })
    );

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'identity.dashboard.admin.access.users',
      })
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('admin-recent-users-title')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('admin-role-matrix-title')).not.toBeInTheDocument();
  });

  it('saves permission matrix access changes through the role permission API', async () => {
    identityAdminApiMocks.listPermissions.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'properties-read',
          resource: 'PROPERTIES',
          action: 'READ',
          description: 'Read properties',
        },
        {
          id: 'properties-update',
          resource: 'PROPERTIES',
          action: 'UPDATE',
          description: 'Update properties',
        },
      ],
      meta: { pagination: { page: 1, limit: 100, total: 2, totalPages: 1 } },
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    const mobileNavigation = await screen.findByRole('navigation', {
      name: 'identity.dashboard.admin.mobileNavigation',
    });
    fireEvent.click(
      within(mobileNavigation).getByRole('button', {
        name: 'identity.dashboard.admin.access.matrixTitle',
      })
    );
    const editMatrixButton = await screen.findByRole('button', {
      name: 'identity.dashboard.admin.access.matrixEdit',
    });
    await waitFor(() => expect(editMatrixButton).toBeEnabled());
    fireEvent.click(editMatrixButton);

    const propertiesCell = await screen.findByRole('button', {
      name: 'Property manager — Properties · Read: identity.dashboard.admin.access.matrixNone',
    });
    expect(propertiesCell).toBeEnabled();
    fireEvent.click(propertiesCell);
    fireEvent.click(
      screen.getByRole('button', { name: 'identity.dashboard.admin.access.matrixSave' })
    );

    await waitFor(() => {
      expect(identityAdminApiMocks.assignRolePermission).toHaveBeenCalledWith(
        'role-id',
        'properties-read'
      );
    });
    expect(identityAdminApiMocks.assignRolePermission).not.toHaveBeenCalledWith(
      'role-id',
      'properties-update'
    );
  });

  it('loads every permission page into the role matrix', async () => {
    identityAdminApiMocks.listPermissions.mockImplementation(
      ({ page, limit }: { page: number; limit: number }) => {
        const permission =
          page === 1
            ? {
                id: 'properties-read',
                resource: 'PROPERTIES',
                action: 'READ',
                description: 'Read properties',
              }
            : {
                id: 'clients-read',
                resource: 'CLIENTS',
                action: 'READ',
                description: 'Read clients',
              };

        return Promise.resolve({
          success: true,
          data: [permission],
          meta: {
            pagination: {
              page,
              limit,
              total: 2,
              totalPages: limit === 100 ? 2 : 1,
            },
          },
        });

        it('filters and paginates permissions in the role matrix', async () => {
          identityAdminApiMocks.listPermissions.mockResolvedValue({
            success: true,
            data: Array.from({ length: 16 }, (_, index) => ({
              id: `permission-${index}`,
              resource: index === 0 ? 'ASSET' : `RESOURCE_${index}`,
              action: index === 0 ? 'READ' : 'CREATE',
              description: `Permission ${index}`,
            })),
            meta: { pagination: { page: 1, limit: 100, total: 16, totalPages: 1 } },
          });

          it('exposes role and permission management actions in the matrix', async () => {
            const queryClient = new QueryClient({
              defaultOptions: { queries: { retry: false } },
            });

            render(
              <MemoryRouter>
                <QueryClientProvider client={queryClient}>
                  <AdminDashboardPage />
                </QueryClientProvider>
              </MemoryRouter>
            );

            const mobileNavigation = await screen.findByRole('navigation', {
              name: 'identity.dashboard.admin.mobileNavigation',
            });
            fireEvent.click(
              within(mobileNavigation).getByRole('button', {
                name: 'identity.dashboard.admin.access.matrixTitle',
              })
            );

            expect(
              await screen.findByRole('button', {
                name: 'identity.dashboard.admin.access.managePermissions',
              })
            ).toBeInTheDocument();
            const roleSelect = await screen.findByRole('combobox', {
              name: 'identity.dashboard.admin.access.manageRole',
            });
            fireEvent.change(roleSelect, { target: { value: 'role-id' } });
            fireEvent.click(
              screen.getByRole('button', {
                name: 'identity.dashboard.admin.access.editRole',
              })
            );

            expect(
              await screen.findByRole('heading', {
                name: 'Property manager',
              })
            ).toBeInTheDocument();
          });

          const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
          });

          render(
            <MemoryRouter>
              <QueryClientProvider client={queryClient}>
                <AdminDashboardPage />
              </QueryClientProvider>
            </MemoryRouter>
          );

          const mobileNavigation = await screen.findByRole('navigation', {
            name: 'identity.dashboard.admin.mobileNavigation',
          });
          fireEvent.click(
            within(mobileNavigation).getByRole('button', {
              name: 'identity.dashboard.admin.access.matrixTitle',
            })
          );

          expect(await screen.findByText('Asset')).toBeInTheDocument();
          expect(screen.queryByText('Resource 15')).not.toBeInTheDocument();
          expect(screen.getByText('1 sur 2')).toBeInTheDocument();

          fireEvent.click(
            screen.getByRole('button', { name: 'identity.dashboard.admin.access.next' })
          );
          expect(await screen.findByText('Resource 15')).toBeInTheDocument();
          expect(screen.getByText('2 sur 2')).toBeInTheDocument();

          fireEvent.change(
            screen.getByRole('textbox', {
              name: 'identity.dashboard.admin.access.filterResource',
            }),
            { target: { value: 'asset' } }
          );
          expect(await screen.findByText('Asset')).toBeInTheDocument();
          expect(screen.queryByText('Resource 15')).not.toBeInTheDocument();
          expect(screen.getByText('1 sur 1')).toBeInTheDocument();
        });
      }
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    const mobileNavigation = await screen.findByRole('navigation', {
      name: 'identity.dashboard.admin.mobileNavigation',
    });
    fireEvent.click(
      within(mobileNavigation).getByRole('button', {
        name: 'identity.dashboard.admin.access.matrixTitle',
      })
    );

    expect(await screen.findByText('Properties')).toBeInTheDocument();
    expect(await screen.findByText('Clients')).toBeInTheDocument();
    expect(identityAdminApiMocks.listPermissions).toHaveBeenCalledWith({
      page: 2,
      limit: 100,
      sort: 'resource:asc',
    });
  });

  it('allows editing the matrix when the permissions list is empty', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    const mobileNavigation = await screen.findByRole('navigation', {
      name: 'identity.dashboard.admin.mobileNavigation',
    });
    fireEvent.click(
      within(mobileNavigation).getByRole('button', {
        name: 'identity.dashboard.admin.access.matrixTitle',
      })
    );

    const editButton = await screen.findByRole('button', {
      name: 'identity.dashboard.admin.access.matrixEdit',
    });
    await waitFor(() => expect(editButton).toBeEnabled());
    fireEvent.click(editButton);

    expect(
      screen.getByRole('button', { name: 'identity.dashboard.admin.access.matrixSave' })
    ).toBeDisabled();
  });

  it('shows permissions when the tenant has no roles', async () => {
    identityAdminApiMocks.listRoles.mockResolvedValue({
      success: true,
      data: [],
      meta: { pagination: { page: 1, limit: 100, total: 0, totalPages: 1 } },
    });
    identityAdminApiMocks.listPermissions.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'properties-read',
          resource: 'PROPERTIES',
          action: 'READ',
          description: 'Read properties',
        },
      ],
      meta: { pagination: { page: 1, limit: 100, total: 1, totalPages: 1 } },
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    const mobileNavigation = await screen.findByRole('navigation', {
      name: 'identity.dashboard.admin.mobileNavigation',
    });
    fireEvent.click(
      within(mobileNavigation).getByRole('button', {
        name: 'identity.dashboard.admin.access.matrixTitle',
      })
    );

    expect(await screen.findByText('Properties')).toBeInTheDocument();
    expect(
      await screen.findByText('identity.dashboard.admin.access.noRolesAvailable')
    ).toBeInTheDocument();
    expect(
      screen.queryByText('identity.dashboard.admin.access.noAvailablePermissions')
    ).not.toBeInTheDocument();
  });

  it('revokes only the permission removed from a matrix cell', async () => {
    identityAdminApiMocks.listPermissions.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'properties-read',
          resource: 'PROPERTIES',
          action: 'READ',
          description: 'Read properties',
        },
        {
          id: 'properties-update',
          resource: 'PROPERTIES',
          action: 'UPDATE',
          description: 'Update properties',
        },
      ],
      meta: { pagination: { page: 1, limit: 100, total: 2, totalPages: 1 } },
    });
    identityAdminApiMocks.listRolePermissions.mockResolvedValue([
      {
        id: 'assignment-read',
        assignedAt: '2026-12-01T10:00:00.000Z',
        permission: {
          id: 'properties-read',
          resource: 'PROPERTIES',
          action: 'READ',
          description: 'Read properties',
        },
      },
      {
        id: 'assignment-update',
        assignedAt: '2026-12-01T10:00:00.000Z',
        permission: {
          id: 'properties-update',
          resource: 'PROPERTIES',
          action: 'UPDATE',
          description: 'Update properties',
        },
      },
    ]);

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AdminDashboardPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    const mobileNavigation = await screen.findByRole('navigation', {
      name: 'identity.dashboard.admin.mobileNavigation',
    });
    fireEvent.click(
      within(mobileNavigation).getByRole('button', {
        name: 'identity.dashboard.admin.access.matrixTitle',
      })
    );
    const editMatrixButton = await screen.findByRole('button', {
      name: 'identity.dashboard.admin.access.matrixEdit',
    });
    await waitFor(() => expect(editMatrixButton).toBeEnabled());
    fireEvent.click(editMatrixButton);

    const updatePermissionCell = await screen.findByRole('button', {
      name: 'Property manager — Properties · Update: identity.dashboard.admin.access.matrixFull',
    });
    fireEvent.click(updatePermissionCell);
    fireEvent.click(
      screen.getByRole('button', { name: 'identity.dashboard.admin.access.matrixSave' })
    );

    await waitFor(() => {
      expect(identityAdminApiMocks.revokeRolePermission).toHaveBeenCalledWith(
        'role-id',
        'properties-update'
      );
    });
    expect(identityAdminApiMocks.revokeRolePermission).not.toHaveBeenCalledWith(
      'role-id',
      'properties-read'
    );
  });
});

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminDashboardPage from './AdminDashboardPage';

const { listRecentMock, getTreeMock, identityAdminApiMocks, mockAuthState } = vi.hoisted(() => ({
  listRecentMock: vi.fn(),
  getTreeMock: vi.fn(),
  identityAdminApiMocks: {
    listUsers: vi.fn(),
    listRoles: vi.fn(),
    listPermissions: vi.fn(),
    getUser: vi.fn(),
    listUserRoles: vi.fn(),
    listEffectivePermissions: vi.fn(),
    createUser: vi.fn(),
    updateUser: vi.fn(),
    deactivateUser: vi.fn(),
    activateUser: vi.fn(),
  },
  mockAuthState: {
    user: { id: 'admin-id', email: 'admin.user@example.com' },
    tenantId: 'tenant-id',
  },
}));

vi.mock('@/api/users.api', () => ({
  usersApi: { listRecent: listRecentMock },
}));

vi.mock('@/api/serviceCatalog.api', () => ({
  serviceCatalogApi: { getTree: getTreeMock },
}));

vi.mock('@/api/identityAdmin.api', () => ({
  identityAdminApi: identityAdminApiMocks,
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector: (state: typeof mockAuthState) => unknown) => selector(mockAuthState),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, values?: Record<string, string | number>) =>
      key === 'identity.dashboard.admin.greeting' ? `Bonjour, ${values?.name}` : key,
  }),
}));

describe('AdminDashboardPage', () => {
  beforeEach(() => {
    Object.values(identityAdminApiMocks).forEach((mock) => mock.mockReset());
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

    expect(await screen.findByRole('heading', { name: 'Bonjour, Admin User' })).toBeInTheDocument();
    expect(await screen.findByText('14')).toBeInTheDocument();
    expect(screen.getAllByText('1')).toHaveLength(2);
    expect(screen.getAllByText('new.user@example.com')).toHaveLength(2);
    expect(await screen.findByText('identity.dashboard.admin.access.title')).toBeInTheDocument();
    expect(listRecentMock).toHaveBeenCalledOnce();
    expect(getTreeMock).toHaveBeenCalledOnce();
    expect(identityAdminApiMocks.listUsers).toHaveBeenCalledWith({
      page: 1,
      limit: 25,
      sort: 'createdAt:desc',
    });
    expect(identityAdminApiMocks.listRoles).not.toHaveBeenCalled();
  });

  it('loads the live role and permission tables when switching to access management', async () => {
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

    fireEvent.click(
      await screen.findByRole('tab', { name: 'identity.dashboard.admin.access.roles' })
    );

    expect(await screen.findByText('PROPERTY_MANAGER')).toBeInTheDocument();
    expect(identityAdminApiMocks.listRoles).toHaveBeenCalledWith({
      page: 1,
      limit: 25,
      sort: 'code:asc',
    });

    fireEvent.click(
      screen.getByRole('tab', { name: 'identity.dashboard.admin.access.permissions' })
    );
    await waitFor(() =>
      expect(identityAdminApiMocks.listPermissions).toHaveBeenCalledWith({
        page: 1,
        limit: 25,
        sort: 'resource:asc,action:asc',
      })
    );
  });
});

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminDashboardPage from './AdminDashboardPage';

const { listRecentMock, getTreeMock, mockAuthState } = vi.hoisted(() => ({
  listRecentMock: vi.fn(),
  getTreeMock: vi.fn(),
  mockAuthState: {
    user: { email: 'admin.user@example.com' },
    tenantId: 'tenant-id',
  },
}));

vi.mock('@/api/users.api', () => ({
  usersApi: { listRecent: listRecentMock },
}));

vi.mock('@/api/serviceCatalog.api', () => ({
  serviceCatalogApi: { getTree: getTreeMock },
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
    expect(screen.getByText('new.user@example.com')).toBeInTheDocument();
    expect(listRecentMock).toHaveBeenCalledOnce();
    expect(getTreeMock).toHaveBeenCalledOnce();
  });
});

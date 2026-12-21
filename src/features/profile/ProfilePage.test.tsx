import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProfilePage from './ProfilePage';

const { getCurrentUserMock } = vi.hoisted(() => ({
  getCurrentUserMock: vi.fn(),
}));

vi.mock('@/services/identityAdmin.api', () => ({
  identityAdminApi: { getCurrentUser: getCurrentUserMock },
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('ProfilePage', () => {
  beforeEach(() => {
    getCurrentUserMock.mockReset().mockResolvedValue({
      id: 'admin-id',
      tenantId: 'tenant-id',
      email: 'admin.user@example.com',
      phoneNumber: '+21612345678',
      isActive: true,
      workerType: { code: 'ADMINISTRATOR', label: 'Administrator' },
    });
  });

  it('loads and displays the authenticated user profile', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <ProfilePage />
      </QueryClientProvider>
    );

    expect(await screen.findByText('admin.user@example.com')).toBeInTheDocument();
    expect(screen.getByText('+21612345678')).toBeInTheDocument();
    expect(screen.getByText('Administrator')).toBeInTheDocument();
    expect(getCurrentUserMock).toHaveBeenCalledOnce();
  });
});

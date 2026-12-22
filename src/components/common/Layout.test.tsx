import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

const { mockAuthState } = vi.hoisted(() => ({
  mockAuthState: {
    user: { workerType: { code: 'ADMINISTRATOR' } },
    workerTypeCode: null as string | null,
    serviceCodes: [] as string[],
    logout: vi.fn(),
  },
}));

vi.mock('@/app/store', () => ({
  useAuthStore: (selector: (state: typeof mockAuthState) => unknown) => selector(mockAuthState),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import Layout from './Layout';

describe('Layout', () => {
  it('does not render a second app shell around the admin user detail route', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard/users/user-id']}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<h1>Admin dashboard</h1>} />
            <Route path="/dashboard/users/:userId" element={<h1>Admin user detail</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Admin user detail' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'common.navigation' })).not.toBeInTheDocument();
  });

  it.each(['/dashboard', '/dashboard/users', '/dashboard/access', '/dashboard/settings'])(
    'does not wrap the admin %s route in the green app shell',
    (pathname) => {
      render(
        <MemoryRouter initialEntries={[pathname]}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<h1>Admin dashboard</h1>} />
              <Route path="/dashboard/users" element={<h1>Admin users</h1>} />
              <Route path="/dashboard/access" element={<h1>Admin access</h1>} />
              <Route path="/dashboard/settings" element={<h1>Admin settings</h1>} />
            </Route>
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByRole('heading')).toBeInTheDocument();
      expect(screen.queryByRole('navigation', { name: 'common.navigation' })).not.toBeInTheDocument();
    }
  );
});

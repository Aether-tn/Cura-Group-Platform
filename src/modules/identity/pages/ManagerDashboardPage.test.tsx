import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockAuthState } = vi.hoisted(() => ({
  mockAuthState: {
    user: null as { email?: string; workerType?: { code: string } } | null,
    logout: vi.fn(),
  },
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector: (state: typeof mockAuthState) => unknown) => selector(mockAuthState),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import ManagerDashboardPage from './ManagerDashboardPage';

function CurrentPath() {
  const location = useLocation();
  return <span data-testid="current-path">{location.pathname}</span>;
}

describe('ManagerDashboardPage', () => {
  beforeEach(() => {
    mockAuthState.user = {
      email: 'manager@cura.local',
      workerType: { code: 'PROPERTY_MANAGER' },
    };
    mockAuthState.logout.mockReset();
  });

  it('renders the manager dashboard and its standalone hamburger menu', () => {
    render(
      <MemoryRouter initialEntries={['/manager/dashboard']}>
        <ManagerDashboardPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Bonjour, Manager' })).toBeInTheDocument();
    expect(screen.getByText('Activité par service')).toBeInTheDocument();
    expect(screen.queryByText('CURA')).not.toBeInTheDocument();

    const menuButton = document.querySelector('.manager-dashboard__menu-button');
    expect(menuButton).not.toBeNull();
    if (!menuButton) throw new Error('Manager menu button was not rendered');
    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(
      document.querySelector('#manager-mobile-menu a[href="#manager-interventions"]')
    ).toHaveTextContent('Interventions');
  });

  it('renders the manager mobile navigation without worker intervention actions', () => {
    render(
      <MemoryRouter initialEntries={['/manager/dashboard']}>
        <ManagerDashboardPage />
      </MemoryRouter>
    );

    const bottomNav = document.querySelector('.manager-dashboard__bottom-nav');
    expect(bottomNav).not.toBeNull();
    if (!bottomNav) throw new Error('Manager bottom navigation was not rendered');
    expect(bottomNav.querySelector('a[href="#manager-dashboard"]')).toHaveTextContent('Accueil');
    expect(bottomNav.querySelector('a[href="#manager-interventions"]')).toHaveTextContent(
      'Interv.'
    );
    expect(bottomNav.querySelector('a[href="#manager-invoices"]')).toHaveTextContent('Factures');
    expect(bottomNav.querySelector('a[href="#manager-account"]')).toHaveTextContent('Compte');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the client list when the bottom add button is clicked', () => {
    render(
      <MemoryRouter initialEntries={['/manager/dashboard']}>
        <Routes>
          <Route path="/manager/dashboard" element={<ManagerDashboardPage />} />
          <Route
            path="/parties"
            element={
              <>
                <CurrentPath />
                <h1>Clients</h1>
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    const addButton = document.querySelector('.manager-dashboard__bottom-add');
    expect(addButton).not.toBeNull();
    if (!addButton) throw new Error('Manager add button was not rendered');
    fireEvent.click(addButton);

    expect(screen.getByRole('heading', { name: 'Clients' })).toBeInTheDocument();
    expect(screen.getByTestId('current-path')).toHaveTextContent('/parties');
  });

  it('redirects non-managers to the standard dashboard', () => {
    mockAuthState.user = {
      email: 'admin@cura.local',
      workerType: { code: 'ADMINISTRATOR' },
    };

    render(
      <MemoryRouter initialEntries={['/manager/dashboard']}>
        <Routes>
          <Route path="/manager/dashboard" element={<ManagerDashboardPage />} />
          <Route
            path="/dashboard"
            element={
              <>
                <CurrentPath />
                <h1>Admin dashboard</h1>
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Admin dashboard' })).toBeInTheDocument();
    expect(screen.getByTestId('current-path')).toHaveTextContent('/dashboard');
  });
});

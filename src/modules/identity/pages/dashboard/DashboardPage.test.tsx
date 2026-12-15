import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockAuthState, adminDashboardPropsMock } = vi.hoisted(() => ({
  mockAuthState: {
    user: null as { email?: string; workerType?: { code: string } } | null,
    workerTypeCode: null as string | null,
    serviceCodes: [] as string[],
  },
  adminDashboardPropsMock: vi.fn(),
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector: (state: typeof mockAuthState) => unknown) => selector(mockAuthState),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../admin-dashboard/AdminDashboardPage', () => ({
  default: (props: Record<string, unknown>) => {
    adminDashboardPropsMock(props);
    return <h1>Admin overview dashboard</h1>;
  },
}));

import DashboardPage from './DashboardPage';

describe('DashboardPage', () => {
  beforeEach(() => {
    mockAuthState.user = null;
    mockAuthState.workerTypeCode = null;
    mockAuthState.serviceCodes = [];
  });

  it.each([
    ['GARDEN_WORKER', 'Entretien des espaces verts', 'worker-dashboard--garden', 'WRK-02'],
    ['POOL_WORKER', 'Entretien piscine', 'worker-dashboard--pool', 'WRK-03'],
    ['CLEANING_WORKER', 'Nettoyage de la résidence', 'worker-dashboard--cleaning', 'WRK-04'],
  ])('shows the %s interface for the matching worker', (code, title, theme, workerId) => {
    mockAuthState.user = { workerType: { code } };

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    expect(screen.getByText(workerId)).toBeInTheDocument();
    expect(screen.getByRole('main').closest(`.${theme}`)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Continuer' })).toHaveClass(
      'worker-dashboard__continue'
    );
  });

  it('shows the admin dashboard for administrator accounts', () => {
    mockAuthState.user = { workerType: { code: 'ADMINISTRATOR' } };

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Admin overview dashboard' })).toBeInTheDocument();
  });

  it.each([
    ['/dashboard/users', 'users', 'roles', undefined],
    ['/dashboard/users/user-id', 'users', 'roles', 'user-id'],
    ['/dashboard/access', 'access', 'roles', undefined],
    ['/dashboard/access/permissions', 'access', 'permissions', undefined],
    ['/dashboard/settings', 'settings', 'roles', undefined],
  ])(
    'maps %s to a dedicated admin page',
    (path, initialSection, initialAccessTab, initialSelectedUserId) => {
      mockAuthState.user = { workerType: { code: 'ADMINISTRATOR' } };

      render(
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/dashboard/users/:userId" element={<DashboardPage />} />
            <Route path="/dashboard/*" element={<DashboardPage />} />
          </Routes>
        </MemoryRouter>
      );

      expect(adminDashboardPropsMock).toHaveBeenCalledWith(
        expect.objectContaining({
          initialSection,
          initialAccessTab,
          initialSelectedUserId,
        })
      );
    }
  );

  it.each([
    ['GARDEN', 'Entretien des espaces verts', 'worker-dashboard--garden'],
    ['POOL', 'Entretien piscine', 'worker-dashboard--pool'],
    ['CLEANING', 'Nettoyage de la résidence', 'worker-dashboard--cleaning'],
  ])(
    'uses the %s service claim for maintenance staff dashboard routing',
    (serviceCode, title, theme) => {
      mockAuthState.user = {
        email: 'worker@example.com',
        workerType: { code: 'MAINTENANCE_STAFF' },
      };
      mockAuthState.serviceCodes = [serviceCode];

      render(
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      );

      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
      expect(screen.getByRole('main').closest(`.${theme}`)).toBeInTheDocument();
    }
  );

  it('keeps the generic dashboard for other non-field-worker accounts', () => {
    mockAuthState.user = { workerType: { code: 'OTHER' } };

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'identity.dashboard.title' })).toBeInTheDocument();
  });

  it('redirects property managers to their separate dashboard', () => {
    mockAuthState.user = {
      email: 'manager@cura.local',
      workerType: { code: 'PROPERTY_MANAGER' },
    };

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/manager/dashboard" element={<h1>Manager dashboard route</h1>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Manager dashboard route' })).toBeInTheDocument();
  });

  it('greets the fetched worker by the name from their email', () => {
    mockAuthState.user = {
      email: 'jardinier@cura.local',
      workerType: { code: 'GARDEN_WORKER' },
    };

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Bonjour, Jardinier/i })).toBeInTheDocument();
  });

  it('opens the hamburger menu and closes it after selecting a destination', async () => {
    const user = userEvent.setup();
    mockAuthState.user = { workerType: { code: 'GARDEN_WORKER' } };

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));
    expect(screen.getByRole('dialog', { name: 'Menu de navigation' })).toBeInTheDocument();

    await user.click(
      within(screen.getByRole('dialog', { name: 'Menu de navigation' })).getByRole('link', {
        name: 'Interventions',
      })
    );
    expect(screen.queryByRole('dialog', { name: 'Menu de navigation' })).not.toBeInTheDocument();
  });

  it('opens the intervention workflow from the worker navigation and provides a camera shortcut', () => {
    mockAuthState.user = {
      email: 'jardinier@cura.local',
      workerType: { code: 'GARDEN_WORKER' },
    };

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    const bottomNav = document.querySelector('.worker-dashboard__bottom-nav');
    expect(bottomNav).not.toBeNull();
    if (!bottomNav) throw new Error('Worker bottom navigation was not rendered');
    const interventionButton = bottomNav.querySelector(
      '.worker-dashboard__bottom-nav-interventions'
    );
    expect(interventionButton).not.toBeNull();
    if (!interventionButton) throw new Error('Interventions button was not rendered');
    fireEvent.click(interventionButton);
    expect(screen.getByRole('dialog', { name: 'Démarrer' })).toBeInTheDocument();
    expect(screen.getByText('Étape 1 sur 6')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    const cameraButton = bottomNav.querySelector('.worker-dashboard__bottom-camera');
    expect(cameraButton).not.toBeNull();
    if (!cameraButton) throw new Error('Camera button was not rendered');
    fireEvent.click(cameraButton);
    expect(screen.getByRole('dialog', { name: 'Preuves' })).toBeInTheDocument();
  });

  it('shows every requested dashboard section and footer action in the menu', async () => {
    const user = userEvent.setup();
    mockAuthState.user = { workerType: { code: 'CLEANING_WORKER' } };

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));
    const menu = within(screen.getByRole('dialog', { name: 'Menu de navigation' }));

    for (const label of [
      'Tableau de bord',
      'Utilisateurs',
      'Biens',
      'Services',
      'Devis',
      'Contrats',
      'Interventions',
      'Équipements',
      'Maintenance',
      'Factures',
      'Paiements',
      'Documents',
      'Historique',
      'Paramètres',
    ]) {
      expect(menu.getByText(label)).toBeInTheDocument();
    }

    expect(menu.getByRole('button', { name: 'Déconnexion' })).toBeInTheDocument();
    expect(menu.getByRole('switch', { name: 'Mode sombre' })).toBeInTheDocument();
  });

  it('switches the worker dashboard to dark mode from the menu', async () => {
    const user = userEvent.setup();
    mockAuthState.user = { workerType: { code: 'POOL_WORKER' } };

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));
    await user.click(
      within(screen.getByRole('dialog', { name: 'Menu de navigation' })).getByRole('switch', {
        name: 'Mode sombre',
      })
    );

    expect(screen.getByRole('switch', { name: 'Mode sombre' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    expect(screen.getByRole('main').closest('.worker-dashboard')).toHaveClass(
      'worker-dashboard--dark'
    );
  });
});

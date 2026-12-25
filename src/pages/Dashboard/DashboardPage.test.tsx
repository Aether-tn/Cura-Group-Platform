import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockAuthState, adminDashboardPropsMock, workerApiState } = vi.hoisted(() => ({
  mockAuthState: {
    user: null as { id?: string; email?: string; workerType?: { code: string } } | null,
    workerTypeCode: null as string | null,
    serviceCodes: [] as string[],
  },
  adminDashboardPropsMock: vi.fn(),
  workerApiState: {
    orders: [] as Array<Record<string, unknown>>,
    assignments: [] as Array<Record<string, unknown>>,
    tasks: [] as Array<Record<string, unknown>>,
  },
}));

vi.mock('@/app/store', () => ({
  useAuthStore: (selector: (state: typeof mockAuthState) => unknown) => selector(mockAuthState),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@/features/admin-dashboard', () => ({
  default: (props: Record<string, unknown>) => {
    adminDashboardPropsMock(props);
    return <h1>Admin overview dashboard</h1>;
  },
}));

vi.mock('@/services/workOrders.api', () => ({
  workOrdersApi: {
    list: vi.fn(async () => ({
      data: workerApiState.orders,
      meta: { pagination: { page: 1, limit: 100, total: workerApiState.orders.length, totalPages: 1 } },
    })),
    listAssignments: vi.fn(async () => workerApiState.assignments),
    listTasks: vi.fn(async () => ({ data: workerApiState.tasks })),
    listEvidence: vi.fn(async () => []),
    listIssues: vi.fn(async () => []),
    start: vi.fn(),
    complete: vi.fn(),
    updateTask: vi.fn(),
    createEvidence: vi.fn(),
    createIssue: vi.fn(async () => ({ id: 'issue-1' })),
    updateIssue: vi.fn(),
    deleteIssue: vi.fn(),
  },
}));

vi.mock('@/services/properties.api', () => ({
  propertiesApi: {
    get: vi.fn(async () => ({ id: 'property-id', name: 'Villa Boumoussa', address: 'Villa Boumoussa' })),
  },
}));

vi.mock('@/services/serviceAgreements.api', () => ({
  serviceAgreementsApi: {
    listServices: vi.fn(async () => []),
  },
}));

import DashboardPage from './DashboardPage';
import WorkerDashboardPage from '@/pages/WorkerDashboard';

function renderDashboard(path = '/dashboard') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/dashboard/users/:userId" element={<DashboardPage />} />
          <Route path="/dashboard/*" element={<DashboardPage />} />
          <Route path="/worker/dashboard" element={<WorkerDashboardPage />} />
          <Route path="/worker/dashboard/*" element={<WorkerDashboardPage />} />
          <Route path="/manager/dashboard" element={<h1>Manager dashboard route</h1>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('DashboardPage', () => {
  beforeEach(() => {
    mockAuthState.user = null;
    mockAuthState.workerTypeCode = null;
    mockAuthState.serviceCodes = [];
    workerApiState.orders = [];
    workerApiState.assignments = [];
    workerApiState.tasks = [];
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it.each([
    ['GARDEN_WORKER', 'Entretien des espaces verts', 'worker-dashboard--garden', 'Jardinage'],
    ['POOL_WORKER', 'Entretien piscine', 'worker-dashboard--pool', 'Piscine'],
    ['CLEANING_WORKER', 'Nettoyage de la résidence', 'worker-dashboard--cleaning', 'Nettoyage'],
  ])('shows the %s interface for the matching worker', async (code, title, theme, service) => {
    mockAuthState.user = { id: 'worker-1', workerType: { code } };

    renderDashboard();

    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument();
    expect(screen.getAllByText(service).length).toBeGreaterThan(0);
    expect(screen.getByRole('main').closest(`.${theme}`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continuer' })).toHaveClass(
      'worker-dashboard__continue'
    );
  });

  it('shows the admin dashboard for administrator accounts', () => {
    mockAuthState.user = { workerType: { code: 'ADMINISTRATOR' } };

    renderDashboard();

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

      renderDashboard(path);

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
    async (serviceCode, title, theme) => {
      mockAuthState.user = {
        id: 'worker-1',
        email: 'worker@example.com',
        workerType: { code: 'MAINTENANCE_STAFF' },
      };
      mockAuthState.serviceCodes = [serviceCode];

      renderDashboard();

      expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument();
      expect(screen.getByRole('main').closest(`.${theme}`)).toBeInTheDocument();
    }
  );

  it('keeps the generic dashboard for other non-field-worker accounts', () => {
    mockAuthState.user = { workerType: { code: 'OTHER' } };

    renderDashboard();

    expect(screen.getByRole('heading', { name: 'identity.dashboard.title' })).toBeInTheDocument();
  });

  it('redirects field workers to the worker dashboard routes', async () => {
    mockAuthState.user = { id: 'worker-1', workerType: { code: 'GARDEN_WORKER' } };

    renderDashboard('/dashboard');

    expect(await screen.findByRole('heading', { name: 'Entretien des espaces verts' })).toBeInTheDocument();
  });

  it('redirects property managers to their separate dashboard', () => {
    mockAuthState.user = {
      email: 'manager@cura.local',
      workerType: { code: 'PROPERTY_MANAGER' },
    };

    renderDashboard();

    expect(screen.getByRole('heading', { name: 'Manager dashboard route' })).toBeInTheDocument();
  });

  it('greets the fetched worker by the name from their email', () => {
    mockAuthState.user = {
      id: 'worker-1',
      email: 'jardinier@cura.local',
      workerType: { code: 'GARDEN_WORKER' },
    };

    renderDashboard();

    expect(screen.getByRole('heading', { name: /Bonjour, Jardinier/i })).toBeInTheDocument();
  });

  it('shows the worker sidebar and keeps destination links available', async () => {
    mockAuthState.user = { id: 'worker-1', workerType: { code: 'GARDEN_WORKER' } };

    renderDashboard();

    const menu = screen.getByRole('complementary', { name: 'Menu de navigation' });
    expect(within(menu).getByRole('link', { name: 'Interventions' })).toHaveAttribute(
      'href',
      '/worker/dashboard/interventions'
    );
    expect(within(menu).getByRole('link', { name: 'Compte' })).toHaveAttribute(
      'href',
      '/worker/dashboard/account'
    );
    expect(within(menu).getByRole('link', { name: 'CURA Groupe, accueil' })).toBeInTheDocument();
  });

  it('opens the intervention workflow from the worker navigation and provides a camera shortcut', async () => {
    mockAuthState.user = {
      id: 'worker-1',
      email: 'jardinier@cura.local',
      workerType: { code: 'GARDEN_WORKER' },
    };
    workerApiState.orders = [
      {
        id: 'order-1',
        workOrderNumber: 'WO-1',
        propertyId: 'property-id',
        title: 'Entretien des espaces verts',
        description: null,
        status: 'IN_PROGRESS',
        scheduledStartAt: '2026-12-23T09:00:00.000Z',
        scheduledEndAt: '2026-12-23T11:00:00.000Z',
        createdAt: '2026-12-23T08:00:00.000Z',
        updatedAt: '2026-12-23T09:00:00.000Z',
      },
    ];
    workerApiState.assignments = [{ id: 'assignment-1', workerId: 'worker-1', taskId: null }];
    workerApiState.tasks = [
      {
        id: 'task-1',
        title: 'Taille des haies',
        description: null,
        position: 1,
        status: 'IN_PROGRESS',
        scheduledStartAt: null,
        scheduledEndAt: null,
      },
    ];

    renderDashboard();
    expect(await screen.findByText('Taille des haies')).toBeInTheDocument();

    const bottomNav = document.querySelector('.worker-dashboard__bottom-nav');
    expect(bottomNav).not.toBeNull();
    if (!bottomNav) throw new Error('Worker bottom navigation was not rendered');
    const interventionButton = bottomNav.querySelector(
      '.worker-dashboard__bottom-nav-interventions'
    );
    expect(interventionButton).not.toBeNull();
    if (!interventionButton) throw new Error('Interventions button was not rendered');
    expect(interventionButton).toHaveAttribute('href', '/worker/dashboard/interventions');
    const cameraButton = bottomNav.querySelector('.worker-dashboard__bottom-camera');
    expect(cameraButton).not.toBeNull();
    if (!cameraButton) throw new Error('Camera button was not rendered');
    fireEvent.click(cameraButton);
    expect(screen.getByRole('dialog', { name: 'Preuves' })).toBeInTheDocument();
  });

  it('shows every requested dashboard section and footer action in the menu', () => {
    mockAuthState.user = { id: 'worker-1', workerType: { code: 'CLEANING_WORKER' } };

    renderDashboard();

    const menu = within(screen.getByRole('complementary', { name: 'Menu de navigation' }));

    for (const label of [
      'Tableau de bord',
      'Interventions',
      'Planning',
      'Biens',
      'Service',
      'Historique',
      'Problèmes',
      'Compte',
    ]) {
      expect(menu.getByText(label)).toBeInTheDocument();
    }

    expect(menu.getByRole('button', { name: 'Déconnexion' })).toBeInTheDocument();
    expect(menu.getByRole('switch', { name: 'Mode sombre' })).toBeInTheDocument();
  });

  it('lets a worker add an issue from the worker issues page', async () => {
    const user = userEvent.setup();
    mockAuthState.user = {
      id: 'worker-1',
      email: 'jardinier@cura.local',
      workerType: { code: 'GARDEN_WORKER' },
    };
    workerApiState.orders = [
      {
        id: 'order-1',
        workOrderNumber: 'WO-1',
        propertyId: 'property-id',
        title: 'Entretien des espaces verts',
        description: null,
        status: 'IN_PROGRESS',
        scheduledStartAt: '2026-12-23T09:00:00.000Z',
        scheduledEndAt: '2026-12-23T11:00:00.000Z',
        createdAt: '2026-12-23T08:00:00.000Z',
        updatedAt: '2026-12-23T09:00:00.000Z',
      },
    ];
    workerApiState.assignments = [{ id: 'assignment-1', workerId: 'worker-1', taskId: null }];
    workerApiState.tasks = [
      {
        id: 'task-1',
        title: 'Taille des haies',
        description: null,
        position: 1,
        status: 'IN_PROGRESS',
        scheduledStartAt: null,
        scheduledEndAt: null,
      },
    ];

    renderDashboard('/worker/dashboard/issues');

    expect(await screen.findByRole('heading', { name: 'Signaler un problème' })).toBeInTheDocument();
    await user.type(await screen.findByLabelText('Titre'), 'Portail bloqué');
    await user.click(screen.getByRole('button', { name: 'Ajouter le problème' }));

    const { workOrdersApi } = await import('@/services/workOrders.api');
    await waitFor(() => {
      expect(workOrdersApi.createIssue).toHaveBeenCalledWith(
        'order-1',
        expect.objectContaining({ title: 'Portail bloqué', severity: 'MEDIUM' })
      );
    });
  });

  it('opens the worker issues page from Signaler un problème', async () => {
    const user = userEvent.setup();
    mockAuthState.user = {
      id: 'worker-1',
      email: 'jardinier@cura.local',
      workerType: { code: 'GARDEN_WORKER' },
    };
    workerApiState.orders = [
      {
        id: 'order-1',
        workOrderNumber: 'WO-1',
        propertyId: 'property-id',
        title: 'Entretien des espaces verts',
        description: null,
        status: 'IN_PROGRESS',
        scheduledStartAt: '2026-12-23T09:00:00.000Z',
        scheduledEndAt: '2026-12-23T11:00:00.000Z',
        createdAt: '2026-12-23T08:00:00.000Z',
        updatedAt: '2026-12-23T09:00:00.000Z',
      },
    ];
    workerApiState.assignments = [{ id: 'assignment-1', workerId: 'worker-1', taskId: null }];
    workerApiState.tasks = [
      {
        id: 'task-1',
        title: 'Taille des haies',
        description: null,
        position: 1,
        status: 'IN_PROGRESS',
        scheduledStartAt: null,
        scheduledEndAt: null,
      },
    ];

    renderDashboard();
    expect(await screen.findByText('Taille des haies')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Signaler un problème' }));

    expect(await screen.findByRole('heading', { name: 'Signaler un problème' })).toBeInTheDocument();
    expect(screen.getByLabelText('Titre')).toBeInTheDocument();
  });

  it('switches the worker dashboard to dark mode from the menu', async () => {
    const user = userEvent.setup();
    mockAuthState.user = { id: 'worker-1', workerType: { code: 'POOL_WORKER' } };

    renderDashboard();

    await user.click(
      within(screen.getByRole('complementary', { name: 'Menu de navigation' })).getByRole('switch', {
        name: 'Mode sombre',
      })
    );

    expect(
      within(screen.getByRole('complementary', { name: 'Menu de navigation' })).getByRole('switch', {
        name: 'Mode sombre',
      })
    ).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('main').closest('.worker-dashboard')).toHaveClass(
      'worker-dashboard--dark'
    );
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});

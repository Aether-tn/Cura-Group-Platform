import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockAuthState,
  listOrdersMock,
  getOrderMock,
  updateOrderMock,
  listAssetsMock,
  replaceAssetsMock,
  createOrderMock,
  scheduleMock,
  updateScheduleMock,
  listTasksMock,
  createTaskMock,
  updateTaskMock,
  deleteTaskMock,
  scheduleTaskMock,
  listAssignmentsMock,
  assignWorkerMock,
  openOrderMock,
  listWorkersMock,
  listTenantUsersMock,
  getTenantUserMock,
  updateTenantUserMock,
  deactivateTenantUserMock,
  activateTenantUserMock,
} = vi.hoisted(() => ({
  mockAuthState: {
    user: null as { email?: string; workerType?: { code: string } } | null,
    logout: vi.fn(),
  },
  listOrdersMock: vi.fn(),
  getOrderMock: vi.fn(),
  updateOrderMock: vi.fn(),
  listAssetsMock: vi.fn(),
  replaceAssetsMock: vi.fn(),
  createOrderMock: vi.fn(),
  scheduleMock: vi.fn(),
  updateScheduleMock: vi.fn(),
  listTasksMock: vi.fn(),
  createTaskMock: vi.fn(),
  updateTaskMock: vi.fn(),
  deleteTaskMock: vi.fn(),
  scheduleTaskMock: vi.fn(),
  listAssignmentsMock: vi.fn(),
  assignWorkerMock: vi.fn(),
  openOrderMock: vi.fn(),
  listWorkersMock: vi.fn(),
  listTenantUsersMock: vi.fn(),
  getTenantUserMock: vi.fn(),
  updateTenantUserMock: vi.fn(),
  deactivateTenantUserMock: vi.fn(),
  activateTenantUserMock: vi.fn(),
}));

vi.mock('@/api/workOrders.api', () => ({
  workOrdersApi: {
    list: listOrdersMock,
    get: getOrderMock,
    update: updateOrderMock,
    listAssets: listAssetsMock,
    replaceAssets: replaceAssetsMock,
    getSchedule: scheduleMock,
    create: createOrderMock,
    listTasks: listTasksMock,
    listAssignments: listAssignmentsMock,
    createTask: createTaskMock,
    updateTask: updateTaskMock,
    deleteTask: deleteTaskMock,
    scheduleTask: scheduleTaskMock,
    assignWorker: assignWorkerMock,
    schedule: updateScheduleMock,
    open: openOrderMock,
    start: vi.fn(),
    complete: vi.fn(),
    cancel: vi.fn(),
  },
}));

vi.mock('@/api/properties.api', () => ({
  propertiesApi: {
    listActive: vi.fn(),
  },
}));

vi.mock('@/api/users.api', () => ({
  usersApi: {
    listMaintenanceWorkers: listWorkersMock,
    listTenantUsers: listTenantUsersMock,
  },
}));

vi.mock('@/api/identityAdmin.api', () => ({
  identityAdminApi: {
    getUser: getTenantUserMock,
    updateUser: updateTenantUserMock,
    deactivateUser: deactivateTenantUserMock,
    activateUser: activateTenantUserMock,
  },
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector: (state: typeof mockAuthState) => unknown) => selector(mockAuthState),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import ManagerDashboardPage from './ManagerDashboardPage';
import { propertiesApi } from '@/api/properties.api';

function CurrentPath() {
  const location = useLocation();
  return <span data-testid="current-path">{location.pathname}</span>;
}

function renderManager(path = '/manager/dashboard') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <MemoryRouter initialEntries={[path]}>
      <QueryClientProvider client={queryClient}>
        <Routes>
          <Route path="/manager/dashboard/*" element={<ManagerDashboardPage />} />
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>
  );
}

describe('ManagerDashboardPage', () => {
  beforeEach(() => {
    mockAuthState.user = {
      email: 'manager@cura.local',
      workerType: { code: 'PROPERTY_MANAGER' },
    };
    mockAuthState.logout.mockReset();
    listOrdersMock.mockReset().mockResolvedValue({
      success: true,
      data: [],
      meta: { pagination: { page: 1, limit: 100, total: 0, totalPages: 0 } },
    });
    getOrderMock.mockReset().mockResolvedValue(null);
    updateOrderMock.mockReset().mockResolvedValue({});
    listAssetsMock.mockReset().mockResolvedValue([]);
    replaceAssetsMock.mockReset().mockResolvedValue([]);
    createOrderMock.mockReset().mockResolvedValue({
      id: 'new-order',
      workOrderNumber: 'WO-001',
      propertyId: 'property-id',
      title: 'Réparer la pompe',
      description: null,
      status: 'DRAFT',
      scheduledStartAt: null,
      scheduledEndAt: null,
      createdAt: '2026-12-01T10:00:00.000Z',
    });
    scheduleMock.mockReset().mockResolvedValue([]);
    listTasksMock.mockReset().mockResolvedValue({ success: true, data: [] });
    listAssignmentsMock.mockReset().mockResolvedValue([]);
    createTaskMock.mockReset().mockResolvedValue({});
    updateTaskMock.mockReset().mockResolvedValue({});
    deleteTaskMock.mockReset().mockResolvedValue(null);
    scheduleTaskMock.mockReset().mockResolvedValue({});
    updateScheduleMock.mockReset().mockResolvedValue({});
    assignWorkerMock.mockReset().mockResolvedValue({});
    openOrderMock.mockReset().mockResolvedValue({});
    listWorkersMock.mockReset().mockResolvedValue({
      success: true,
      data: [
        {
          id: 'worker-id',
          email: 'worker@example.com',
          isActive: true,
          createdAt: '2026-12-01T10:00:00.000Z',
          workerType: { code: 'MAINTENANCE_STAFF', label: 'Agent' },
        },
      ],
    });
    listTenantUsersMock.mockReset().mockResolvedValue({
      success: true,
      data: [
        {
          id: 'tenant-user-id',
          email: 'client@example.com',
          isActive: true,
          createdAt: '2026-12-01T10:00:00.000Z',
          workerType: { code: 'CLIENT', label: 'Client' },
        },
      ],
      meta: { pagination: { page: 1, limit: 100, total: 1, totalPages: 1 } },
    });
    getTenantUserMock.mockReset().mockResolvedValue({
      id: 'tenant-user-id',
      tenantId: 'tenant-id',
      email: 'client@example.com',
      phoneNumber: '+33123456789',
      isActive: true,
      twoFactorEnabled: false,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
      workerType: { code: 'CLIENT', label: 'Client', isActive: true },
    });
    updateTenantUserMock.mockReset().mockResolvedValue({});
    deactivateTenantUserMock.mockReset().mockResolvedValue({});
    activateTenantUserMock.mockReset().mockResolvedValue({});
    vi.mocked(propertiesApi.listActive)
      .mockReset()
      .mockResolvedValue({
        success: true,
        data: [
          {
            id: 'property-id',
            reference: 'PROP-01',
            name: 'Villa des Oliviers',
            isActive: true,
          },
        ],
      });
  });

  it('renders the manager dashboard and its standalone hamburger menu', () => {
    renderManager();

    expect(screen.getByRole('heading', { name: 'Bonjour, Manager' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Derniers ordres de travail' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voir les interventions' })).toHaveAttribute(
      'href',
      '/manager/dashboard/interventions'
    );
    expect(screen.queryByText('CURA')).not.toBeInTheDocument();

    const menuButton = document.querySelector('.manager-dashboard__menu-button');
    expect(menuButton).not.toBeNull();
    if (!menuButton) throw new Error('Manager menu button was not rendered');
    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(
      document.querySelector('#manager-mobile-menu a[href="/manager/dashboard/interventions"]')
    ).toHaveTextContent('Interventions');
  });

  it('shows the latest work orders on the accueil page', async () => {
    listOrdersMock.mockImplementation(({ status }: { status?: string }) =>
      Promise.resolve({
        success: true,
        data: !status
          ? [
              {
                id: 'latest-order',
                workOrderNumber: 'WO-102',
                propertyId: 'property-id',
                title: 'Réparer la porte',
                description: null,
                status: 'OPEN',
                scheduledStartAt: null,
                scheduledEndAt: null,
                createdAt: '2026-12-15T10:00:00.000Z',
              },
            ]
          : [],
        meta: {
          pagination: {
            page: 1,
            limit: status ? 1 : 5,
            total: !status ? 1 : 0,
            totalPages: 1,
          },
        },
      })
    );

    renderManager();

    expect(await screen.findByText('Réparer la porte')).toBeInTheDocument();
    expect(screen.getByText(/WO-102/)).toBeInTheDocument();
    expect(screen.getByText('À réaliser')).toBeInTheDocument();
  });

  it('renders the manager mobile navigation without worker intervention actions', () => {
    renderManager();

    const bottomNav = document.querySelector('.manager-dashboard__bottom-nav');
    expect(bottomNav).not.toBeNull();
    if (!bottomNav) throw new Error('Manager bottom navigation was not rendered');
    expect(bottomNav.querySelector('a[href="/manager/dashboard"]')).toHaveTextContent('Accueil');
    expect(bottomNav.querySelector('a[href="/manager/dashboard/interventions"]')).toHaveTextContent(
      'Interv.'
    );
    expect(bottomNav.querySelector('a[href="/manager/dashboard/users"]')).toHaveTextContent(
      'Utilisateurs'
    );
    expect(bottomNav.querySelector('a[href="/manager/dashboard/account"]')).toHaveTextContent(
      'Compte'
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('loads and displays users linked to the current tenant', async () => {
    renderManager('/manager/dashboard/users');

    expect(await screen.findByRole('heading', { name: 'Utilisateurs' })).toBeInTheDocument();
    expect(await screen.findByText('client@example.com')).toBeInTheDocument();
    expect(screen.getByText('Client')).toBeInTheDocument();
    expect(screen.getByText('Actif')).toBeInTheDocument();
    expect(listTenantUsersMock).toHaveBeenCalledOnce();
  });

  it('views, edits, and changes the status of a tenant user', async () => {
    renderManager('/manager/dashboard/users');

    const userCard = (await screen.findByText('client@example.com')).closest('article');
    if (!userCard) throw new Error('Tenant user card was not rendered');

    fireEvent.click(within(userCard).getByRole('button', { name: 'Voir' }));
    expect(
      await screen.findByRole('dialog', { name: 'Informations du compte' })
    ).toBeInTheDocument();
    expect(await screen.findByText('+33123456789')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));

    fireEvent.click(within(userCard).getByRole('button', { name: 'Modifier' }));
    const editDialog = await screen.findByRole('dialog', { name: 'client@example.com' });
    fireEvent.change(within(editDialog).getByLabelText('E-mail'), {
      target: { value: 'updated@example.com' },
    });
    fireEvent.click(within(editDialog).getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() =>
      expect(updateTenantUserMock).toHaveBeenCalledWith('tenant-user-id', {
        email: 'updated@example.com',
        phoneNumber: undefined,
      })
    );

    fireEvent.click(within(userCard).getByRole('button', { name: 'Désactiver' }));
    await waitFor(() => expect(deactivateTenantUserMock).toHaveBeenCalledWith('tenant-user-id'));
  });

  it('creates a draft work order for the selected property', async () => {
    renderManager('/manager/dashboard/interventions');

    expect(
      screen.queryByRole('region', { name: 'Statistiques des ordres de travail' })
    ).not.toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: 'Créer un ordre' }));
    await screen.findByRole('option', { name: /Villa des Oliviers/ });
    fireEvent.change(screen.getByLabelText('Bien immobilier'), {
      target: { value: 'property-id' },
    });
    fireEvent.change(screen.getByLabelText('Titre'), {
      target: { value: 'Réparer la pompe' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Créer le brouillon' }));

    await waitFor(() => {
      expect(createOrderMock).toHaveBeenCalledWith({
        propertyId: 'property-id',
        title: 'Réparer la pompe',
      });
    });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('manages work-order details, tasks, assets, and lifecycle', async () => {
    const draftOrder = {
      id: 'draft-id',
      workOrderNumber: 'WO-001',
      propertyId: 'property-id',
      title: 'Réparer la pompe',
      description: null,
      status: 'DRAFT',
      scheduledStartAt: null,
      scheduledEndAt: null,
      createdAt: '2026-12-01T10:00:00.000Z',
    };
    const scheduledOrder = {
      ...draftOrder,
      scheduledStartAt: '2027-01-01T10:00:00.000Z',
      scheduledEndAt: '2027-01-01T11:00:00.000Z',
    };
    const task = {
      id: 'task-id',
      title: 'Contrôler la pompe',
      description: null,
      position: 1,
      status: 'TODO',
      scheduledStartAt: null,
      scheduledEndAt: null,
    };
    listOrdersMock.mockImplementation(({ status }: { status?: string }) =>
      Promise.resolve({
        success: true,
        data: !status || status === 'DRAFT' ? [draftOrder] : [],
        meta: {
          pagination: {
            page: 1,
            limit: 100,
            total: !status || status === 'DRAFT' ? 1 : 0,
            totalPages: 1,
          },
        },
      })
    );
    listAssignmentsMock.mockResolvedValue([
      {
        id: 'assignment-id',
        workerId: 'worker-id',
        taskId: null,
        worker: { id: 'worker-id', email: 'worker@example.com', workerType: null },
        task: null,
      },
    ]);
    updateScheduleMock.mockResolvedValue(scheduledOrder);
    getOrderMock.mockResolvedValue(draftOrder);
    updateOrderMock.mockResolvedValue({
      ...draftOrder,
      title: 'Réparer la pompe principale',
    });
    listTasksMock.mockResolvedValue({ success: true, data: [task] });
    openOrderMock.mockResolvedValue({ ...scheduledOrder, status: 'OPEN' });

    renderManager('/manager/dashboard/interventions');
    fireEvent.click(await screen.findByRole('button', { name: 'Configurer' }));

    const workOrderDialog = await screen.findByRole('dialog', {
      name: 'Réparer la pompe',
    });
    const orderInfo = (
      await within(workOrderDialog).findByRole('heading', {
        name: 'Informations de l’ordre',
      })
    )
      .closest('.manager-work-orders__section');
    if (!orderInfo) throw new Error('Order information section was not rendered');
    const editOrderButton = orderInfo.querySelector<HTMLButtonElement>('button');
    if (!editOrderButton) throw new Error('Order edit button was not rendered');
    fireEvent.click(editOrderButton);
    const titleInput = await within(workOrderDialog).findByLabelText('Titre');
    fireEvent.change(titleInput, {
      target: { value: 'Réparer la pompe principale' },
    });
    const orderEditForm = titleInput.closest('form');
    if (!orderEditForm) throw new Error('Order edit form was not rendered');
    fireEvent.click(within(orderEditForm).getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() =>
      expect(updateOrderMock).toHaveBeenCalledWith('draft-id', {
        title: 'Réparer la pompe principale',
        description: null,
      })
    );

    fireEvent.change(await within(workOrderDialog).findByLabelText('Ajouter une tâche'), {
      target: { value: 'Contrôler la pompe' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }));
    await waitFor(() => {
      expect(createTaskMock).toHaveBeenCalledWith('draft-id', {
        title: 'Contrôler la pompe',
      });
    });

    const taskTitle = (await screen.findAllByText('Contrôler la pompe')).find(
      (element) => element.tagName === 'SPAN'
    );
    if (!taskTitle) throw new Error('Task title was not rendered');
    const taskItem = taskTitle.closest('li');
    if (!taskItem) throw new Error('Task row was not rendered');
    fireEvent.click(within(taskItem).getByRole('button', { name: 'Modifier' }));
    fireEvent.change(within(taskItem).getByLabelText('Titre de la tâche'), {
      target: { value: 'Contrôler la pompe principale' },
    });
    fireEvent.click(within(taskItem).getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() =>
      expect(updateTaskMock).toHaveBeenCalledWith('draft-id', 'task-id', {
        title: 'Contrôler la pompe principale',
      })
    );

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(within(taskItem).getByRole('button', { name: 'Supprimer' }));
    await waitFor(() => expect(deleteTaskMock).toHaveBeenCalledWith('draft-id', 'task-id'));

    fireEvent.change(within(workOrderDialog).getByLabelText(/IDs des équipements/), {
      target: { value: 'asset-1, asset-2' },
    });
    fireEvent.click(within(workOrderDialog).getByRole('button', { name: 'Remplacer' }));
    await waitFor(() =>
      expect(replaceAssetsMock).toHaveBeenCalledWith('draft-id', ['asset-1', 'asset-2'])
    );

    fireEvent.change(screen.getByLabelText('Début tâche'), {
      target: { value: '2030-01-01T10:00' },
    });
    fireEvent.change(screen.getByLabelText('Fin tâche'), {
      target: { value: '2030-01-01T11:00' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Planifier' }));
    await waitFor(() => {
      expect(scheduleTaskMock).toHaveBeenCalledWith(
        'draft-id',
        'task-id',
        expect.objectContaining({ startAt: expect.any(String), endAt: expect.any(String) })
      );
    });

    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => {
      expect(updateScheduleMock).toHaveBeenCalledWith(
        'draft-id',
        expect.objectContaining({ startAt: expect.any(String), endAt: expect.any(String) })
      );
    });

    fireEvent.change(screen.getByLabelText('Travailleur'), {
      target: { value: 'worker-id' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Affecter' }));
    await waitFor(() => {
      expect(assignWorkerMock).toHaveBeenCalledWith('draft-id', { workerId: 'worker-id' });
    });

    fireEvent.click(await screen.findByRole('button', { name: 'Ouvrir l’ordre' }));
    await waitFor(() => {
      expect(openOrderMock).toHaveBeenCalledWith('draft-id');
    });
  });

  it('opens work-order creation from the mobile add button', async () => {
    renderManager('/manager/dashboard');

    const addButton = document.querySelector('.manager-dashboard__bottom-add');
    expect(addButton).not.toBeNull();
    if (!addButton) throw new Error('Manager add button was not rendered');
    fireEvent.click(addButton);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Créer un ordre de travail' })).toBeInTheDocument();
  });

  it('navigates to dedicated manager pages with their functionality', async () => {
    renderManager('/manager/dashboard');

    const bottomNav = document.querySelector<HTMLElement>('.manager-dashboard__bottom-nav');
    if (!bottomNav) throw new Error('Manager bottom navigation was not rendered');
    const usersLink = bottomNav.querySelector<HTMLAnchorElement>(
      'a[href="/manager/dashboard/users"]'
    );
    if (!usersLink) throw new Error('Manager users link was not rendered');
    fireEvent.click(usersLink);

    expect(await screen.findByRole('heading', { name: 'Utilisateurs' })).toBeInTheDocument();
    expect(await screen.findByText('client@example.com')).toBeInTheDocument();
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

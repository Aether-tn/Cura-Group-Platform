import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockAuthState,
  listEquipmentMock,
  listAssetTypesMock,
  getAssetTypeByIdMock,
  createAssetMock,
  createAssetTypeMock,
  listAgreementsMock,
  listAllAgreementsMock,
  createAgreementMock,
  addAgreementPropertyMock,
  addAgreementServiceMock,
  activateAgreementMock,
  listAgreementPropertiesMock,
  listAgreementServicesMock,
  listPartiesMock,
  listCatalogServicesMock,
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
  listIssuesMock,
  createIssueMock,
  updateIssueMock,
  deleteIssueMock,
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
    tenantId: null as string | null,
    logout: vi.fn(),
  },
  listEquipmentMock: vi.fn(),
  listAssetTypesMock: vi.fn(),
  getAssetTypeByIdMock: vi.fn(),
  createAssetMock: vi.fn(),
  createAssetTypeMock: vi.fn(),
  listAgreementsMock: vi.fn(),
  listAllAgreementsMock: vi.fn(),
  createAgreementMock: vi.fn(),
  addAgreementPropertyMock: vi.fn(),
  addAgreementServiceMock: vi.fn(),
  activateAgreementMock: vi.fn(),
  listAgreementPropertiesMock: vi.fn(),
  listAgreementServicesMock: vi.fn(),
  listPartiesMock: vi.fn(),
  listCatalogServicesMock: vi.fn(),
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
  listIssuesMock: vi.fn(),
  createIssueMock: vi.fn(),
  updateIssueMock: vi.fn(),
  deleteIssueMock: vi.fn(),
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

vi.mock('@/services/assets.api', () => ({
  assetsApi: {
    list: listEquipmentMock,
    listTypes: listAssetTypesMock,
    create: createAssetMock,
    getById: vi.fn(),
    getByReference: vi.fn(),
    update: vi.fn(),
    archive: vi.fn(),
    assignLocation: vi.fn(),
    changeStatus: vi.fn(),
    deactivate: vi.fn(),
    activate: vi.fn(),
    getTypeByCode: vi.fn(),
    getTypeById: getAssetTypeByIdMock,
    createType: createAssetTypeMock,
    updateType: vi.fn(),
    archiveType: vi.fn(),
    deactivateType: vi.fn(),
    activateType: vi.fn(),
  },
}));

vi.mock('@/services/workOrders.api', () => ({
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
    listIssues: listIssuesMock,
    createIssue: createIssueMock,
    updateIssue: updateIssueMock,
    deleteIssue: deleteIssueMock,
    assignWorker: assignWorkerMock,
    schedule: updateScheduleMock,
    open: openOrderMock,
    start: vi.fn(),
    complete: vi.fn(),
    cancel: vi.fn(),
  },
}));

vi.mock('@/services/serviceAgreements.api', () => ({
  serviceAgreementsApi: {
    list: listAgreementsMock,
    listAll: listAllAgreementsMock,
    create: createAgreementMock,
    addProperty: addAgreementPropertyMock,
    addService: addAgreementServiceMock,
    activate: activateAgreementMock,
    listProperties: listAgreementPropertiesMock,
    listServices: listAgreementServicesMock,
  },
}));

vi.mock('@/services/parties.api', () => ({
  partiesApi: {
    list: listPartiesMock,
  },
}));

vi.mock('@/services/serviceCatalog.api', () => ({
  serviceCatalogApi: {
    list: listCatalogServicesMock,
  },
}));

vi.mock('@/services/properties.api', () => ({
  propertiesApi: {
    listActive: vi.fn(),
    listLocations: vi.fn(),
  },
}));

vi.mock('@/services/users.api', () => ({
  usersApi: {
    listMaintenanceWorkers: listWorkersMock,
    listTenantUsers: listTenantUsersMock,
  },
}));

vi.mock('@/services/identityAdmin.api', () => ({
  identityAdminApi: {
    getUser: getTenantUserMock,
    updateUser: updateTenantUserMock,
    deactivateUser: deactivateTenantUserMock,
    activateUser: activateTenantUserMock,
  },
}));

vi.mock('@/app/store', () => ({
  useAuthStore: (selector: (state: typeof mockAuthState) => unknown) => selector(mockAuthState),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import ManagerDashboardPage from './ManagerDashboardPage';
import { propertiesApi } from '@/services/properties.api';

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
    mockAuthState.tenantId = 'tenant-id';
    mockAuthState.logout.mockReset();
    listEquipmentMock.mockReset().mockResolvedValue({
      success: true,
      data: [],
      meta: { pagination: { page: 1, limit: 100, total: 0, totalPages: 0 } },
    });
    listAssetTypesMock.mockReset().mockResolvedValue({
      success: true,
      data: [],
      meta: { pagination: { page: 1, limit: 100, total: 0, totalPages: 0 } },
    });
    getAssetTypeByIdMock.mockReset().mockResolvedValue({});
    createAssetMock.mockReset().mockResolvedValue({ id: 'new-asset' });
    createAssetTypeMock.mockReset().mockResolvedValue({ id: 'new-type' });
    listAgreementsMock.mockReset().mockResolvedValue({ success: true, data: [] });
    listAllAgreementsMock.mockReset().mockResolvedValue({ success: true, data: [] });
    createAgreementMock.mockReset();
    addAgreementPropertyMock.mockReset().mockResolvedValue({});
    addAgreementServiceMock.mockReset().mockResolvedValue({});
    activateAgreementMock.mockReset();
    listPartiesMock.mockReset().mockResolvedValue({ success: true, data: [] });
    listCatalogServicesMock.mockReset().mockResolvedValue({ success: true, data: [] });
    listAgreementPropertiesMock.mockReset().mockResolvedValue([]);
    listAgreementServicesMock.mockReset().mockResolvedValue([]);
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
    listIssuesMock.mockReset().mockResolvedValue([]);
    createIssueMock.mockReset().mockResolvedValue({
      id: 'issue-1',
      workOrderId: 'draft-id',
      taskId: null,
      title: 'Portail bloqué',
      description: null,
      status: 'OPEN',
      severity: 'MEDIUM',
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    });
    updateIssueMock.mockReset().mockResolvedValue({});
    deleteIssueMock.mockReset().mockResolvedValue(null);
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
          services: [
            {
              id: 'pool-service-id',
              code: 'POOL',
              name: 'Piscine',
              description: null,
              isActive: true,
            },
          ],
        },
        {
          id: 'garden-worker-id',
          email: 'garden-worker@example.com',
          isActive: true,
          createdAt: '2026-12-01T10:00:00.000Z',
          workerType: { code: 'MAINTENANCE_STAFF', label: 'Agent' },
          services: [
            {
              id: 'garden-service-id',
              code: 'GARDEN',
              name: 'Jardinage',
              description: null,
              isActive: true,
            },
          ],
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
    vi.mocked(propertiesApi.listLocations).mockReset().mockResolvedValue({
      success: true,
      data: [],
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
    expect(screen.getByText('CURA')).toBeInTheDocument();

    const menuButton = document.querySelector('.manager-dashboard__menu-button');
    expect(menuButton).not.toBeNull();
    if (!menuButton) throw new Error('Manager menu button was not rendered');
    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(
      document.querySelector('#manager-mobile-menu a[href="/manager/dashboard/interventions"]')
    ).toHaveTextContent('Interventions');
    expect(
      document.querySelector('#manager-mobile-menu a[href="/manager/dashboard/archives"]')
    ).toHaveTextContent('Archives');
    expect(
      document.querySelector('#manager-mobile-menu a[href="/manager/dashboard/properties"]')
    ).toHaveTextContent('Biens');
    expect(
      document.querySelector('#manager-mobile-menu a[href="/manager/dashboard/contracts"]')
    ).toHaveTextContent('Contrats');
    expect(
      document.querySelector('#manager-mobile-menu a[href="/manager/dashboard/parties"]')
    ).toHaveTextContent('Parties');
  });

  it('shows completed and cancelled work orders only on the archives page', async () => {
    listOrdersMock.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'active-order',
          workOrderNumber: 'WO-ACTIVE',
          propertyId: 'property-id',
          title: 'Réparation active',
          description: null,
          status: 'IN_PROGRESS',
          scheduledStartAt: null,
          scheduledEndAt: null,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
        {
          id: 'archived-order',
          workOrderNumber: 'WO-ARCHIVED',
          propertyId: 'property-id',
          title: 'Réparation terminée',
          description: null,
          status: 'COMPLETED',
          scheduledStartAt: null,
          scheduledEndAt: null,
          createdAt: '2026-01-02T00:00:00.000Z',
        },
      ],
      meta: { pagination: { page: 1, limit: 100, total: 2, totalPages: 1 } },
    });

    renderManager('/manager/dashboard/archives');

    expect(await screen.findByRole('heading', { name: 'Archives des interventions' })).toBeInTheDocument();
    expect(await screen.findByText('Réparation terminée')).toBeInTheDocument();
    expect(screen.queryByText('Réparation active')).not.toBeInTheDocument();
  });

  it('hides completed and cancelled orders from the active interventions planning', async () => {
    listOrdersMock.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'active-order',
          workOrderNumber: 'WO-ACTIVE',
          propertyId: 'property-id',
          title: 'Réparation active',
          description: null,
          status: 'OPEN',
          scheduledStartAt: '2026-12-25T15:00:00.000Z',
          scheduledEndAt: '2026-12-25T17:00:00.000Z',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
        {
          id: 'cancelled-order',
          workOrderNumber: 'WO-CANCELLED',
          propertyId: 'property-id',
          title: 'Réparation annulée',
          description: null,
          status: 'CANCELLED',
          scheduledStartAt: '2026-12-25T15:00:00.000Z',
          scheduledEndAt: '2026-12-26T16:00:00.000Z',
          createdAt: '2026-01-02T00:00:00.000Z',
        },
      ],
      meta: { pagination: { page: 1, limit: 100, total: 2, totalPages: 1 } },
    });
    scheduleMock.mockResolvedValue([
      {
        id: 'active-order',
        workOrderId: 'active-order',
        workOrderNumber: 'WO-ACTIVE',
        workOrderTitle: 'Réparation active',
        propertyId: 'property-id',
        taskId: null,
        taskTitle: null,
        startAt: '2026-12-25T15:00:00.000Z',
        endAt: '2026-12-25T17:00:00.000Z',
        status: 'OPEN',
      },
      {
        id: 'cancelled-order',
        workOrderId: 'cancelled-order',
        workOrderNumber: 'WO-CANCELLED',
        workOrderTitle: 'Réparation annulée',
        propertyId: 'property-id',
        taskId: null,
        taskTitle: null,
        startAt: '2026-12-25T15:00:00.000Z',
        endAt: '2026-12-26T16:00:00.000Z',
        status: 'CANCELLED',
      },
    ]);

    renderManager('/manager/dashboard/interventions');

    expect(await screen.findAllByText('Réparation active')).toHaveLength(2);
    expect(screen.queryByText('Réparation annulée')).not.toBeInTheDocument();
    expect(screen.queryByText('WO-CANCELLED')).not.toBeInTheDocument();
    expect(screen.getAllByText('WO-ACTIVE').length).toBeGreaterThan(0);
  });

  it('opens the separate equipment page from the menu and creates equipment', async () => {
    listAssetTypesMock.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'asset-type-id',
          tenantId: 'tenant-id',
          code: 'PUMP',
          label: 'Pompe',
          description: null,
          configuration: {},
          isActive: true,
          archivedAt: null,
          createdAt: '2026-12-01T10:00:00.000Z',
          updatedAt: '2026-12-01T10:00:00.000Z',
        },
      ],
      meta: { pagination: { page: 1, limit: 100, total: 1, totalPages: 1 } },
    });

    renderManager();
    const menuButton = document.querySelector('.manager-dashboard__menu-button');
    if (!menuButton) throw new Error('Manager menu button was not rendered');
    fireEvent.click(menuButton);
    fireEvent.click(screen.getByRole('link', { name: 'Équipements' }));

    expect(await screen.findByRole('heading', { name: 'Équipements' })).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter un équipement' }));
    fireEvent.change(screen.getByLabelText('Bien immobilier'), {
      target: { value: 'property-id' },
    });
    fireEvent.change(screen.getByLabelText('Type d’équipement'), {
      target: { value: 'asset-type-id' },
    });
    fireEvent.change(screen.getByLabelText('Référence'), {
      target: { value: 'PUMP-001' },
    });
    fireEvent.change(screen.getByLabelText('Nom'), {
      target: { value: 'Pompe principale' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Créer l’équipement' }));

    await waitFor(() =>
      expect(createAssetMock).toHaveBeenCalledWith({
        propertyId: 'property-id',
        locationId: null,
        assetTypeId: 'asset-type-id',
        reference: 'PUMP-001',
        name: 'Pompe principale',
        description: null,
        serialNumber: null,
        manufacturer: null,
        model: null,
        purchaseDate: null,
        warrantyEndDate: null,
      })
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('creates an equipment type with a boolean configuration checkbox', async () => {
    renderManager('/manager/dashboard/assets');

    fireEvent.click(await screen.findByRole('tab', { name: 'Types d’équipement' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Créer un type' }));
    fireEvent.change(screen.getByLabelText('Code'), { target: { value: 'PUMP' } });
    fireEvent.change(screen.getByLabelText('Libellé'), { target: { value: 'Pompe' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une propriété' }));
    fireEvent.change(screen.getByLabelText('Nom de propriété 1'), {
      target: { value: 'requiresInspection' },
    });
    fireEvent.change(screen.getByLabelText('Type de propriété 1'), {
      target: { value: 'boolean' },
    });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Valeur booléenne 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Créer le type' }));

    await waitFor(() =>
      expect(createAssetTypeMock).toHaveBeenCalledWith({
        code: 'PUMP',
        label: 'Pompe',
        description: '',
        configuration: { requiresInspection: true },
      })
    );
  });

  it('shows type configuration as readable settings when viewing an equipment type', async () => {
    const poolType = {
      id: 'pool-type-id',
      tenantId: 'tenant-id',
      code: 'PISCINE',
      label: 'Piscine',
      description: 'Équipement de piscine',
      configuration: {
        requiresSafetyCheck: true,
        requiresWaterTesting: true,
        maintenanceIntervalDays: 30,
      },
      isActive: true,
      archivedAt: null,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    };
    listAssetTypesMock.mockResolvedValue({
      success: true,
      data: [poolType],
      meta: { pagination: { page: 1, limit: 100, total: 1, totalPages: 1 } },
    });
    getAssetTypeByIdMock.mockResolvedValue(poolType);

    renderManager('/manager/dashboard/assets');
    fireEvent.click(await screen.findByRole('tab', { name: 'Types d’équipement' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Voir' }));

    const dialog = await screen.findByRole('dialog', { name: 'Piscine' });
    expect(within(dialog).getByText('Équipement de piscine')).toBeInTheDocument();
    expect(within(dialog).getByText('Contrôle de sécurité')).toBeInTheDocument();
    expect(within(dialog).getByText('Analyse de l’eau')).toBeInTheDocument();
    expect(within(dialog).getByText('30 jours')).toBeInTheDocument();
    expect(
      within(dialog).getByRole('checkbox', { name: 'Contrôle de sécurité : oui' })
    ).toBeChecked();
    expect(within(dialog).getByText('Actif')).toBeInTheDocument();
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
    expect(bottomNav.querySelector('a[href="/manager/dashboard/assets"]')).toHaveTextContent(
      'Équip.'
    );
    expect(bottomNav.querySelector('a[href="/manager/dashboard/users"]')).toHaveTextContent(
      'Utilisateurs'
    );
    expect(bottomNav.querySelector('a[href="/manager/dashboard/account"]')).toBeNull();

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
    const equipment = (id: string, name: string, reference: string) => ({
      id,
      tenantId: 'tenant-id',
      propertyId: 'property-id',
      locationId: null,
      assetTypeId: 'pump-type-id',
      assetTypeTenantId: 'tenant-id',
      reference,
      name,
      description: null,
      serialNumber: null,
      manufacturer: null,
      model: null,
      status: 'IN_SERVICE',
      isActive: true,
      archivedAt: null,
      purchaseDate: null,
      warrantyEndDate: null,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    });
    listEquipmentMock.mockImplementation(({ page }: { page: number }) =>
      Promise.resolve({
        success: true,
        data: [
          page === 1
            ? equipment('asset-1', 'Pompe principale', 'PUMP-001')
            : equipment('asset-2', 'Pompe secondaire', 'PUMP-002'),
        ],
        meta: {
          pagination: { page, limit: 100, total: 2, totalPages: 2 },
        },
      })
    );
    const draftOrder = {
      id: 'draft-id',
      workOrderNumber: 'WO-001',
      propertyId: 'property-id',
      serviceAgreementId: 'agreement-id',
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
    listAgreementsMock.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'agreement-id',
          agreementNumber: 'AGR-001',
          title: 'Entretien piscine',
          description: null,
          status: 'ACTIVE',
          archivedAt: null,
        },
      ],
    });
    listAgreementPropertiesMock.mockResolvedValue([
      { id: 'agreement-property', serviceAgreementId: 'agreement-id', propertyId: 'property-id' },
    ]);
    listAgreementServicesMock.mockResolvedValue([
      {
        id: 'pool-agreement-service',
        serviceAgreementId: 'agreement-id',
        serviceCode: 'POOL',
        serviceName: 'Piscine',
        description: null,
      },
    ]);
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
    ).closest('.manager-work-orders__section');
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
        serviceAgreementId: 'agreement-id',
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

    const assetPicker = within(workOrderDialog).getByText(/Choisir les équipements/);
    fireEvent.click(assetPicker);
    const assetSearch = within(workOrderDialog).getByLabelText('Rechercher par nom ou référence');
    fireEvent.change(assetSearch, { target: { value: 'secondaire' } });
    fireEvent.click(
      within(workOrderDialog).getByRole('checkbox', { name: /Pompe secondaire PUMP-002/ })
    );
    fireEvent.change(assetSearch, { target: { value: '' } });
    fireEvent.click(
      within(workOrderDialog).getByRole('checkbox', { name: /Pompe principale PUMP-001/ })
    );
    fireEvent.click(within(workOrderDialog).getByRole('button', { name: 'Remplacer' }));
    await waitFor(() =>
      expect(replaceAssetsMock).toHaveBeenCalledWith('draft-id', ['asset-2', 'asset-1'])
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

    expect(screen.getByText('worker@example.com')).toBeInTheDocument();
    expect(
      screen.queryByRole('checkbox', { name: /garden-worker@example.com/ })
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: /^worker@example.com/ })).not.toBeInTheDocument();

    fireEvent.click(await screen.findByRole('button', { name: 'Ouvrir l’ordre' }));
    await waitFor(() => {
      expect(openOrderMock).toHaveBeenCalledWith('draft-id');
    });
  });

  it('assigns several workers when the draft has no service agreement', async () => {
    const draftOrder = {
      id: 'draft-id',
      workOrderNumber: 'WO-001',
      propertyId: 'property-id',
      serviceAgreementId: null,
      title: 'Réparer la pompe',
      description: null,
      status: 'DRAFT' as const,
      scheduledStartAt: null,
      scheduledEndAt: null,
      createdAt: '2026-12-01T10:00:00.000Z',
    };
    listOrdersMock.mockResolvedValue({
      success: true,
      data: [draftOrder],
      meta: { pagination: { page: 1, limit: 100, total: 1, totalPages: 1 } },
    });
    getOrderMock.mockResolvedValue(draftOrder);
    listAssignmentsMock.mockResolvedValue([]);

    renderManager('/manager/dashboard/interventions');
    fireEvent.click(await screen.findByRole('button', { name: 'Configurer' }));

    expect(
      await screen.findByRole('checkbox', { name: /^worker@example.com/ })
    ).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /garden-worker@example.com/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: /^worker@example.com/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /garden-worker@example.com/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Affecter 2 travailleurs' }));

    await waitFor(() => {
      expect(assignWorkerMock).toHaveBeenCalledWith('draft-id', { workerId: 'worker-id' });
      expect(assignWorkerMock).toHaveBeenCalledWith('draft-id', { workerId: 'garden-worker-id' });
    });
  });

  it('lets a manager create, update, and delete a work-order issue', async () => {
    const draftOrder = {
      id: 'draft-id',
      workOrderNumber: 'WO-001',
      propertyId: 'property-id',
      serviceAgreementId: null,
      title: 'Réparer la pompe',
      description: null,
      status: 'DRAFT' as const,
      scheduledStartAt: null,
      scheduledEndAt: null,
      createdAt: '2026-12-01T10:00:00.000Z',
    };
    const issue = {
      id: 'issue-1',
      workOrderId: 'draft-id',
      taskId: null,
      title: 'Portail bloqué',
      description: 'Le portail ne s’ouvre plus',
      status: 'OPEN' as const,
      severity: 'HIGH' as const,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    };
    listOrdersMock.mockResolvedValue({
      success: true,
      data: [draftOrder],
      meta: { pagination: { page: 1, limit: 100, total: 1, totalPages: 1 } },
    });
    getOrderMock.mockResolvedValue(draftOrder);
    listIssuesMock.mockResolvedValueOnce([]).mockResolvedValue([issue]);
    createIssueMock.mockResolvedValue(issue);
    updateIssueMock.mockResolvedValue({ ...issue, status: 'IN_PROGRESS' });
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderManager('/manager/dashboard/interventions');
    fireEvent.click(await screen.findByRole('button', { name: 'Configurer' }));

    const workOrderDialog = await screen.findByRole('dialog', { name: 'Réparer la pompe' });
    const issuesHeading = await within(workOrderDialog).findByRole('heading', { name: 'Problèmes' });
    const issuesSection = issuesHeading.closest('.manager-work-orders__section');
    if (!(issuesSection instanceof HTMLElement)) {
      throw new Error('Issues section was not rendered');
    }

    fireEvent.change(within(issuesSection).getByLabelText('Titre du problème'), {
      target: { value: 'Portail bloqué' },
    });
    fireEvent.change(within(issuesSection).getByLabelText('Description du problème'), {
      target: { value: 'Le portail ne s’ouvre plus' },
    });
    fireEvent.change(within(issuesSection).getByLabelText('Urgence'), {
      target: { value: 'HIGH' },
    });
    fireEvent.click(within(issuesSection).getByRole('button', { name: 'Ajouter le problème' }));

    await waitFor(() => {
      expect(createIssueMock).toHaveBeenCalledWith('draft-id', {
        title: 'Portail bloqué',
        description: 'Le portail ne s’ouvre plus',
        severity: 'HIGH',
      });
    });

    expect(await within(issuesSection).findByText('Portail bloqué')).toBeInTheDocument();
    fireEvent.click(within(issuesSection).getByRole('button', { name: 'Modifier' }));
    fireEvent.change(within(issuesSection).getByLabelText('Statut'), {
      target: { value: 'IN_PROGRESS' },
    });
    fireEvent.click(within(issuesSection).getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() => {
      expect(updateIssueMock).toHaveBeenCalledWith(
        'draft-id',
        'issue-1',
        expect.objectContaining({ title: 'Portail bloqué', status: 'IN_PROGRESS' })
      );
    });

    fireEvent.click(within(issuesSection).getByRole('button', { name: 'Supprimer' }));
    await waitFor(() => {
      expect(deleteIssueMock).toHaveBeenCalledWith('draft-id', 'issue-1');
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

  it('creates and activates a contract from the contracts page', async () => {
    listPartiesMock.mockResolvedValue({
      success: true,
      data: [{ id: 'party-id', displayName: 'Famille Martin', status: 'ACTIVE' }],
    });
    listCatalogServicesMock.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'service-id',
          code: 'JARDINAGE',
          name: 'Jardinage',
          isActive: true,
          archivedAt: null,
        },
        {
          id: 'pool-service-id',
          code: 'PISCINE',
          name: 'Piscine',
          isActive: true,
          archivedAt: null,
        },
      ],
    });
    createAgreementMock.mockResolvedValue({
      id: 'agreement-id',
      agreementNumber: 'SA-000001',
      title: 'Entretien Villa paradis',
      description: null,
      status: 'DRAFT',
      archivedAt: null,
    });
    activateAgreementMock.mockResolvedValue({
      id: 'agreement-id',
      agreementNumber: 'SA-000001',
      title: 'Entretien Villa paradis',
      description: null,
      status: 'ACTIVE',
      archivedAt: null,
    });
    listAllAgreementsMock
      .mockResolvedValueOnce({
        success: true,
        data: [],
      })
      .mockResolvedValue({
        success: true,
        data: [
          {
            id: 'agreement-id',
            agreementNumber: 'SA-000001',
            title: 'Entretien Villa paradis',
            description: null,
            status: 'ACTIVE',
            archivedAt: null,
          },
        ],
      });
    listAgreementPropertiesMock.mockResolvedValue([
      {
        id: 'link-id',
        serviceAgreementId: 'agreement-id',
        propertyId: 'property-id',
        property: {
          id: 'property-id',
          reference: 'PROP-01',
          name: 'Villa des Oliviers',
          isActive: true,
          archivedAt: null,
        },
      },
    ]);
    listAgreementServicesMock.mockResolvedValue([
      {
        id: 'agreement-service-id',
        serviceAgreementId: 'agreement-id',
        serviceCatalogItemId: 'service-id',
        serviceCode: 'JARDINAGE',
        serviceName: 'Jardinage',
        description: null,
      },
      {
        id: 'agreement-pool-service-id',
        serviceAgreementId: 'agreement-id',
        serviceCatalogItemId: 'pool-service-id',
        serviceCode: 'PISCINE',
        serviceName: 'Piscine',
        description: null,
      },
    ]);

    renderManager('/manager/dashboard/contracts');

    expect(await screen.findByRole('heading', { name: 'Contrats' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Créer un contrat' }));

    const dialog = await screen.findByRole('dialog', { name: 'Créer un contrat' });
    expect(await within(dialog).findByRole('option', { name: 'Famille Martin' })).toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText('Client'), {
      target: { value: 'party-id' },
    });
    fireEvent.change(within(dialog).getByLabelText('Titre'), {
      target: { value: 'Entretien Villa paradis' },
    });
    fireEvent.change(within(dialog).getByLabelText('Bien'), {
      target: { value: 'property-id' },
    });
    fireEvent.click(await within(dialog).findByLabelText('Jardinage · JARDINAGE'));
    fireEvent.click(within(dialog).getByLabelText('Piscine · PISCINE'));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Créer et activer' }));

    await waitFor(() => {
      expect(createAgreementMock).toHaveBeenCalledWith(
        expect.objectContaining({
          partyId: 'party-id',
          title: 'Entretien Villa paradis',
        })
      );
    });
    expect(addAgreementPropertyMock).toHaveBeenCalledWith('agreement-id', 'property-id');
    expect(addAgreementServiceMock).toHaveBeenCalledWith('agreement-id', {
      serviceCatalogItemId: 'service-id',
      quantity: '1',
    });
    expect(addAgreementServiceMock).toHaveBeenCalledWith('agreement-id', {
      serviceCatalogItemId: 'pool-service-id',
      quantity: '1',
    });
    expect(activateAgreementMock).toHaveBeenCalledWith('agreement-id');
    expect(await screen.findByText('PROP-01 — Villa des Oliviers')).toBeInTheDocument();
    expect(screen.getByText('Jardinage · JARDINAGE')).toBeInTheDocument();
    expect(screen.getByText('Piscine · PISCINE')).toBeInTheDocument();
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

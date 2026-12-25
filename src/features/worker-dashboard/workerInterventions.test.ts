import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/http';
import { workerDashboardThemes } from './workerDashboard.config';

const { listMock, listAssignmentsMock, listTasksMock, getPropertyMock } = vi.hoisted(() => ({
  listMock: vi.fn(),
  listAssignmentsMock: vi.fn(),
  listTasksMock: vi.fn(),
  getPropertyMock: vi.fn(),
}));

vi.mock('@/services/workOrders.api', () => ({
  workOrdersApi: {
    list: listMock,
    listAssignments: listAssignmentsMock,
    listTasks: listTasksMock,
    listEvidence: vi.fn(async () => []),
    listIssues: vi.fn(async () => []),
  },
}));

vi.mock('@/services/properties.api', () => ({
  propertiesApi: {
    get: getPropertyMock,
  },
}));

vi.mock('@/services/serviceAgreements.api', () => ({
  serviceAgreementsApi: {
    listServices: vi.fn(async () => []),
  },
}));

import { loadWorkerInterventions } from './workerInterventions';

describe('loadWorkerInterventions', () => {
  beforeEach(() => {
    listMock.mockReset();
    listAssignmentsMock.mockReset();
    listTasksMock.mockReset();
    getPropertyMock.mockReset();
  });

  it('asks for a forbidden property only once and keeps the intervention visible', async () => {
    listMock.mockResolvedValue({
      data: [
        {
          id: 'order-1',
          workOrderNumber: 'WO-1',
          propertyId: 'property-1',
          title: 'Entretien 1',
          description: null,
          status: 'OPEN',
          scheduledStartAt: null,
          scheduledEndAt: null,
          createdAt: '2026-12-23T08:00:00.000Z',
        },
        {
          id: 'order-2',
          workOrderNumber: 'WO-2',
          propertyId: 'property-1',
          title: 'Entretien 2',
          description: null,
          status: 'IN_PROGRESS',
          scheduledStartAt: null,
          scheduledEndAt: null,
          createdAt: '2026-12-23T08:00:00.000Z',
        },
      ],
      meta: { pagination: { page: 1, limit: 100, total: 2, totalPages: 1 } },
    });
    listAssignmentsMock.mockResolvedValue([{ id: 'assignment-1', workerId: 'worker-1', taskId: null }]);
    listTasksMock.mockResolvedValue({ data: [] });
    getPropertyMock.mockRejectedValue(
      new ApiError('FORBIDDEN', "Accès refusé. Vous n'avez pas la permission requise.", 403)
    );

    const interventions = await loadWorkerInterventions(
      'worker-1',
      workerDashboardThemes.GARDEN_WORKER
    );

    expect(getPropertyMock).toHaveBeenCalledTimes(1);
    expect(interventions).toHaveLength(2);
    expect(interventions[0]?.propertyName).toBe('Bien assigné');
  });
});

import { ApiError } from '@/lib/http';
import { propertiesApi } from '@/services/properties.api';
import { serviceAgreementsApi } from '@/services/serviceAgreements.api';
import {
  workOrdersApi,
  type WorkOrder,
  type WorkOrderAssignment,
  type WorkOrderTask,
} from '@/services/workOrders.api';
import {
  agreementMatchesService,
  type WorkerDashboardTheme,
} from './workerDashboard.config';
import type {
  WorkerActivityItem,
  WorkerIntervention,
  WorkerPlanningItem,
} from './workerDashboard.types';

const visibleStatuses = new Set(['OPEN', 'IN_PROGRESS', 'COMPLETED']);

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'Une erreur est survenue. Veuillez réessayer.';
}

export function formatClock(value: string | null | undefined): string {
  if (!value) return '—';
  return new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(
    new Date(value)
  );
}

export function formatInterventionTime(
  startAt: string | null,
  endAt: string | null
): string {
  if (!startAt) return 'Non planifiée';
  const start = new Date(startAt);
  const today = new Date();
  const sameDay =
    start.getFullYear() === today.getFullYear() &&
    start.getMonth() === today.getMonth() &&
    start.getDate() === today.getDate();
  const dayLabel = sameDay
    ? 'Aujourd’hui'
    : new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(start);
  const startLabel = formatClock(startAt);
  if (!endAt) return `${dayLabel} ${startLabel}`;
  return `${dayLabel} ${startLabel}–${formatClock(endAt)}`;
}

export function statusLabel(status: WorkOrder['status'] | WorkOrderTask['status']): string {
  if (status === 'COMPLETED') return 'Terminée';
  if (status === 'IN_PROGRESS') return 'En cours';
  if (status === 'CANCELLED') return 'Annulée';
  return 'À faire';
}

export function statusKey(
  status: WorkOrder['status'] | WorkOrderTask['status']
): WorkerPlanningItem['statusKey'] {
  if (status === 'COMPLETED') return 'done';
  if (status === 'IN_PROGRESS') return 'progress';
  return 'todo';
}

function isSameDay(value: string | null | undefined, day: Date): boolean {
  if (!value) return false;
  const date = new Date(value);
  return (
    date.getFullYear() === day.getFullYear() &&
    date.getMonth() === day.getMonth() &&
    date.getDate() === day.getDate()
  );
}

function isAssignedToWorker(assignments: WorkOrderAssignment[], workerId: string): boolean {
  return assignments.some((assignment) => assignment.workerId === workerId);
}

function visibleTasks(tasks: WorkOrderTask[], assignments: WorkOrderAssignment[], workerId: string) {
  const mine = assignments.filter((assignment) => assignment.workerId === workerId);
  if (mine.some((assignment) => assignment.taskId === null)) return tasks;
  const taskIds = new Set(mine.map((assignment) => assignment.taskId).filter(Boolean));
  return tasks.filter((task) => taskIds.has(task.id));
}

async function listAllWorkOrders(): Promise<WorkOrder[]> {
  const items: WorkOrder[] = [];
  let page = 1;
  let totalPages: number;

  do {
    const response = await workOrdersApi.list({ page, limit: 100, sort: 'createdAt:desc' });
    items.push(...response.data);
    totalPages = response.meta?.pagination?.totalPages ?? 1;
    page += 1;
  } while (page <= totalPages && page <= 20);

  return items.filter((order) => visibleStatuses.has(order.status));
}

const fallbackProperty = {
  name: 'Bien assigné',
  address: 'Adresse indisponible',
};

async function agreementServiceCodes(agreementId: string): Promise<string[] | null> {
  try {
    const services = await serviceAgreementsApi.listServices(agreementId);
    return services.map((service) => service.serviceCode);
  } catch {
    return null;
  }
}

function createPropertyLookup() {
  const lookups = new Map<string, Promise<{ name: string; address: string }>>();
  let propertyReadDenied = false;

  return (propertyId: string) => {
    const existing = lookups.get(propertyId);
    if (existing) return existing;

    const lookup = (async () => {
      if (propertyReadDenied) return fallbackProperty;

      try {
        const property = await propertiesApi.get(propertyId);
        return {
          name: property.name,
          address: property.address?.trim() || property.name,
        };
      } catch (error) {
        if (error instanceof ApiError && error.status === 403) {
          propertyReadDenied = true;
        }
        return fallbackProperty;
      }
    })();

    lookups.set(propertyId, lookup);
    return lookup;
  };
}

export async function loadWorkerInterventions(
  workerId: string,
  theme: WorkerDashboardTheme
): Promise<WorkerIntervention[]> {
  const orders = await listAllWorkOrders();
  const agreementLookups = new Map<string, Promise<string[] | null>>();
  const resolveProperty = createPropertyLookup();

  const interventions = await Promise.all(
    orders.map(async (order) => {
      const assignments = await workOrdersApi.listAssignments(order.id);
      if (!isAssignedToWorker(assignments, workerId)) return null;

      if (order.serviceAgreementId) {
        if (!agreementLookups.has(order.serviceAgreementId)) {
          agreementLookups.set(
            order.serviceAgreementId,
            agreementServiceCodes(order.serviceAgreementId)
          );
        }
        const codes = await agreementLookups.get(order.serviceAgreementId);
        if (codes && codes.length > 0 && !agreementMatchesService(codes, theme.serviceFamily)) {
          return null;
        }
      }

      const [tasksResponse, evidence, issues, property] = await Promise.all([
        workOrdersApi.listTasks(order.id),
        workOrdersApi.listEvidence(order.id).catch(() => []),
        workOrdersApi.listIssues(order.id).catch(() => []),
        resolveProperty(order.propertyId),
      ]);
      const tasks = visibleTasks(tasksResponse.data, assignments, workerId).sort(
        (left, right) => left.position - right.position
      );

      return {
        id: order.id,
        number: order.workOrderNumber,
        title: order.title,
        description: order.description,
        status: order.status,
        propertyName: property.name,
        address: property.address,
        scheduledStartAt: order.scheduledStartAt,
        scheduledEndAt: order.scheduledEndAt,
        completedAt: order.completedAt ?? null,
        updatedAt: order.updatedAt ?? order.createdAt,
        tasks,
        evidence,
        issues,
      } satisfies WorkerIntervention;
    })
  );

  return interventions
    .filter((intervention): intervention is WorkerIntervention => intervention !== null)
    .sort((left, right) => {
      const leftTime = left.scheduledStartAt ? new Date(left.scheduledStartAt).getTime() : Infinity;
      const rightTime = right.scheduledStartAt
        ? new Date(right.scheduledStartAt).getTime()
        : Infinity;
      return leftTime - rightTime || left.title.localeCompare(right.title, 'fr');
    });
}

export function pickCurrentIntervention(
  interventions: WorkerIntervention[]
): WorkerIntervention | null {
  return (
    interventions.find((intervention) => intervention.status === 'IN_PROGRESS') ??
    interventions.find((intervention) => intervention.status === 'OPEN') ??
    null
  );
}

export function interventionsForDay(
  interventions: WorkerIntervention[],
  showAll: boolean,
  day = new Date()
): WorkerIntervention[] {
  if (showAll) return interventions;
  return interventions.filter((intervention) => {
    if (intervention.status === 'IN_PROGRESS') return true;
    if (intervention.status === 'OPEN' && !intervention.scheduledStartAt) return true;
    if (isSameDay(intervention.scheduledStartAt, day)) return true;
    return intervention.status === 'COMPLETED' && isSameDay(intervention.completedAt ?? intervention.updatedAt, day);
  });
}

export function dayCounts(interventions: WorkerIntervention[], day = new Date()) {
  const todays = interventionsForDay(interventions, false, day);
  return {
    todoCount: todays.filter((intervention) => intervention.status === 'OPEN').length,
    inProgressCount: todays.filter((intervention) => intervention.status === 'IN_PROGRESS').length,
    doneCount: todays.filter((intervention) => intervention.status === 'COMPLETED').length,
  };
}

export function toPlanningItems(interventions: WorkerIntervention[]): WorkerPlanningItem[] {
  return interventions.map((intervention) => ({
    id: intervention.id,
    time: formatClock(intervention.scheduledStartAt),
    title: intervention.title,
    status: statusLabel(intervention.status),
    statusKey: statusKey(intervention.status),
  }));
}

export function toActivityItems(interventions: WorkerIntervention[]): WorkerActivityItem[] {
  const items: Array<WorkerActivityItem & { at: number }> = [];

  for (const intervention of interventions) {
    for (const evidence of intervention.evidence) {
      items.push({
        id: `evidence-${evidence.id}`,
        title: 'Preuve ajoutée',
        detail: intervention.title,
        time: formatClock(evidence.createdAt),
        kind: 'evidence',
        at: new Date(evidence.createdAt).getTime(),
      });
    }
    for (const task of intervention.tasks) {
      if (task.status !== 'COMPLETED' || !task.updatedAt) continue;
      items.push({
        id: `task-${task.id}`,
        title: 'Tâche terminée',
        detail: task.title,
        time: formatClock(task.updatedAt),
        kind: 'task',
        at: new Date(task.updatedAt).getTime(),
      });
    }
    if (intervention.status === 'IN_PROGRESS' || intervention.status === 'COMPLETED') {
      items.push({
        id: `start-${intervention.id}`,
        title: 'Intervention démarrée',
        detail: intervention.title,
        time: formatClock(intervention.updatedAt),
        kind: 'start',
        at: new Date(intervention.updatedAt).getTime(),
      });
    }
  }

  return items
    .sort((left, right) => right.at - left.at)
    .slice(0, 6)
    .map((item) => ({
      id: item.id,
      title: item.title,
      detail: item.detail,
      time: item.time,
      kind: item.kind,
    }));
}

export function currentTaskLabel(intervention: WorkerIntervention | null): string {
  if (!intervention) return 'Aucune tâche en cours';
  const active =
    intervention.tasks.find((task) => task.status === 'IN_PROGRESS') ??
    intervention.tasks.find((task) => task.status === 'TODO') ??
    intervention.tasks[intervention.tasks.length - 1];
  return active?.title ?? intervention.title;
}

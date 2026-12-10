import { api } from '@/lib/http';

export type WorkOrderStatus = 'DRAFT' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface WorkOrder {
  id: string;
  workOrderNumber: string;
  propertyId: string;
  title: string;
  description: string | null;
  status: WorkOrderStatus;
  scheduledStartAt: string | null;
  scheduledEndAt: string | null;
  createdAt: string;
}

export interface WorkOrderTask {
  id: string;
  title: string;
  description: string | null;
  position: number;
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  scheduledStartAt: string | null;
  scheduledEndAt: string | null;
}

export interface WorkOrderAssignment {
  id: string;
  workerId: string;
  taskId: string | null;
  worker: {
    id: string;
    email: string;
    workerType: { code: string; label: string } | null;
  };
  task: { id: string; title: string } | null;
}

export interface WorkOrderScheduleEntry {
  id: string;
  workOrderId: string;
  workOrderNumber: string;
  workOrderTitle: string;
  propertyId: string;
  taskId: string | null;
  taskTitle: string | null;
  startAt: string;
  endAt: string;
  status: string;
}

export interface WorkOrderListParams {
  page: number;
  limit: number;
  sort?: string;
  status?: WorkOrderStatus;
}

const basePath = '/work-management/work-orders';

export const workOrdersApi = {
  list: (params: WorkOrderListParams) => api.getWithMeta<WorkOrder[]>(basePath, { params }),
  getSchedule: (from: string, to: string) =>
    api.get<WorkOrderScheduleEntry[]>(`${basePath}/schedule`, { params: { from, to } }),
  create: (input: { propertyId: string; title: string; description?: string }) =>
    api.post<WorkOrder>(basePath, input),
  listTasks: (workOrderId: string) =>
    api.getWithMeta<WorkOrderTask[]>(`${basePath}/${workOrderId}/tasks`, {
      params: { page: 1, limit: 100 },
    }),
  createTask: (workOrderId: string, input: { title: string; description?: string }) =>
    api.post<WorkOrderTask>(`${basePath}/${workOrderId}/tasks`, input),
  scheduleTask: (workOrderId: string, taskId: string, input: { startAt: string; endAt: string }) =>
    api.patch<WorkOrderTask>(`${basePath}/${workOrderId}/tasks/${taskId}/schedule`, input),
  listAssignments: (workOrderId: string) =>
    api.get<WorkOrderAssignment[]>(`${basePath}/${workOrderId}/assignments`),
  assignWorker: (workOrderId: string, input: { workerId: string; taskId?: string | null }) =>
    api.post<WorkOrderAssignment>(`${basePath}/${workOrderId}/assignments`, input),
  schedule: (workOrderId: string, input: { startAt: string; endAt: string }) =>
    api.patch<WorkOrder>(`${basePath}/${workOrderId}/schedule`, input),
  open: (workOrderId: string) => api.post<WorkOrder>(`${basePath}/${workOrderId}/open`),
  start: (workOrderId: string) => api.post<WorkOrder>(`${basePath}/${workOrderId}/start`),
  complete: (workOrderId: string) => api.post<WorkOrder>(`${basePath}/${workOrderId}/complete`),
  cancel: (workOrderId: string) => api.post<WorkOrder>(`${basePath}/${workOrderId}/cancel`),
};

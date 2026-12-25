import { api } from '@/lib/http';

export type WorkOrderStatus = 'DRAFT' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type WorkOrderTaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type WorkOrderIssueStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type WorkOrderIssueSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface WorkOrder {
  id: string;
  workOrderNumber: string;
  propertyId: string;
  serviceAgreementId?: string | null;
  title: string;
  description: string | null;
  status: WorkOrderStatus;
  scheduledStartAt: string | null;
  scheduledEndAt: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface WorkOrderTask {
  id: string;
  title: string;
  description: string | null;
  position: number;
  status: WorkOrderTaskStatus;
  scheduledStartAt: string | null;
  scheduledEndAt: string | null;
  updatedAt?: string;
}

export interface WorkOrderEvidence {
  id: string;
  workOrderId: string;
  taskId: string | null;
  url: string;
  createdAt: string;
}

export interface WorkOrderIssue {
  id: string;
  workOrderId: string;
  taskId: string | null;
  title: string;
  description: string | null;
  status: WorkOrderIssueStatus;
  severity: WorkOrderIssueSeverity;
  createdAt: string;
  updatedAt: string;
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

export interface WorkOrderAsset {
  id: string;
  code?: string | null;
  name?: string | null;
  label?: string | null;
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
  get: (id: string) => api.get<WorkOrder>(`${basePath}/${encodeURIComponent(id)}`),
  getSchedule: (from: string, to: string) =>
    api.get<WorkOrderScheduleEntry[]>(`${basePath}/schedule`, { params: { from, to } }),
  create: (input: {
    propertyId: string;
    title: string;
    description?: string;
    serviceAgreementId?: string | null;
  }) => api.post<WorkOrder>(basePath, input),
  update: (
    id: string,
    input: {
      propertyId?: string;
      title?: string;
      description?: string | null;
      serviceAgreementId?: string | null;
    }
  ) => api.patch<WorkOrder>(`${basePath}/${encodeURIComponent(id)}`, input),
  listAssets: (workOrderId: string) =>
    api.get<WorkOrderAsset[]>(`${basePath}/${encodeURIComponent(workOrderId)}/assets`),
  replaceAssets: (workOrderId: string, assetIds: string[]) =>
    api.put<WorkOrderAsset[]>(`${basePath}/${encodeURIComponent(workOrderId)}/assets`, {
      assetIds,
    }),
  listTasks: (workOrderId: string) =>
    api.getWithMeta<WorkOrderTask[]>(`${basePath}/${workOrderId}/tasks`, {
      params: { page: 1, limit: 100 },
    }),
  createTask: (workOrderId: string, input: { title: string; description?: string }) =>
    api.post<WorkOrderTask>(`${basePath}/${workOrderId}/tasks`, input),
  updateTask: (
    workOrderId: string,
    taskId: string,
    input: { title?: string; description?: string | null; status?: WorkOrderTaskStatus }
  ) =>
    api.patch<WorkOrderTask>(
      `${basePath}/${encodeURIComponent(workOrderId)}/tasks/${encodeURIComponent(taskId)}`,
      input
    ),
  deleteTask: (workOrderId: string, taskId: string) =>
    api.delete<null>(
      `${basePath}/${encodeURIComponent(workOrderId)}/tasks/${encodeURIComponent(taskId)}`
    ),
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
  listEvidence: (workOrderId: string) =>
    api.get<WorkOrderEvidence[]>(`${basePath}/${encodeURIComponent(workOrderId)}/evidence`),
  createEvidence: (workOrderId: string, input: { url: string; taskId?: string }) =>
    api.post<WorkOrderEvidence>(`${basePath}/${encodeURIComponent(workOrderId)}/evidence`, input),
  listIssues: (workOrderId: string) =>
    api.get<WorkOrderIssue[]>(`${basePath}/${encodeURIComponent(workOrderId)}/issues`),
  createIssue: (
    workOrderId: string,
    input: {
      title: string;
      description?: string;
      taskId?: string | null;
      severity?: WorkOrderIssueSeverity;
    }
  ) => api.post<WorkOrderIssue>(`${basePath}/${encodeURIComponent(workOrderId)}/issues`, input),
  updateIssue: (
    workOrderId: string,
    issueId: string,
    input: {
      title?: string;
      description?: string | null;
      taskId?: string | null;
      status?: WorkOrderIssueStatus;
      severity?: WorkOrderIssueSeverity;
    }
  ) =>
    api.patch<WorkOrderIssue>(
      `${basePath}/${encodeURIComponent(workOrderId)}/issues/${encodeURIComponent(issueId)}`,
      input
    ),
  deleteIssue: (workOrderId: string, issueId: string) =>
    api.delete<null>(
      `${basePath}/${encodeURIComponent(workOrderId)}/issues/${encodeURIComponent(issueId)}`
    ),
};

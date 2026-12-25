import type { UiIcon } from '@/components/ui/icons';
import type {
  WorkOrderEvidence,
  WorkOrderIssue,
  WorkOrderStatus,
  WorkOrderTask,
} from '@/services/workOrders.api';

export interface WorkerIntervention {
  id: string;
  number: string;
  title: string;
  description: string | null;
  status: WorkOrderStatus;
  propertyName: string;
  address: string;
  scheduledStartAt: string | null;
  scheduledEndAt: string | null;
  completedAt: string | null;
  updatedAt: string;
  tasks: WorkOrderTask[];
  evidence: WorkOrderEvidence[];
  issues: WorkOrderIssue[];
}

export interface WorkerPlanningItem {
  id: string;
  time: string;
  title: string;
  status: string;
  statusKey: 'done' | 'progress' | 'todo';
}

export interface WorkerActivityItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  kind: 'evidence' | 'task' | 'start';
}

export interface WorkerDashboardView {
  className: string;
  service: string;
  image: string;
  title: string;
  address: string;
  time: string;
  currentTask: string;
  completedSteps: number;
  totalSteps: number;
  statusLabel: string;
  availability: string;
  todoCount: number;
  inProgressCount: number;
  doneCount: number;
  planning: WorkerPlanningItem[];
  activity: WorkerActivityItem[];
  loading: boolean;
  error: string | null;
  hasCurrent: boolean;
}

export type WorkerServiceIcon = UiIcon;

import type { LucideIcon } from 'lucide-react';

export interface WorkerDashboardData {
  className: string;
  workerId: string;
  service: string;
  title: string;
  address: string;
  time: string;
  image: string;
  current: string;
  tasks: ReadonlyArray<{ title: string; time: string; status: string }>;
}

export type WorkerServiceIcon = LucideIcon;

import type { User } from '@/types/auth';
import { api } from '@/lib/http';

export type DashboardUser = Pick<User, 'id' | 'email' | 'isActive' | 'createdAt' | 'workerType'>;

export const usersApi = {
  listRecent: () =>
    api.getWithMeta<DashboardUser[]>('/identity/users', {
      params: { page: 1, limit: 5, sort: 'createdAt:desc' },
    }),
  listMaintenanceWorkers: () =>
    api.getWithMeta<DashboardUser[]>('/identity/users', {
      params: {
        page: 1,
        limit: 100,
        workerTypeCode: 'MAINTENANCE_STAFF',
        isActive: true,
        sort: 'createdAt:desc',
      },
    }),
};

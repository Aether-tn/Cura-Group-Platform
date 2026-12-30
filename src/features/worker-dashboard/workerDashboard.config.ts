import type { WorkerDashboardCode } from '@/utils/workerDashboard';
import { publicAsset } from '@/lib/publicAsset';

export interface WorkerDashboardTheme {
  className: 'garden' | 'pool' | 'cleaning';
  service: string;
  serviceFamily: 'GARDEN' | 'POOL' | 'CLEANING';
  fallbackTitle: string;
  image: string;
}

export const workerDashboardThemes: Record<WorkerDashboardCode, WorkerDashboardTheme> = {
  GARDEN_WORKER: {
    className: 'garden',
    service: 'Jardinage',
    serviceFamily: 'GARDEN',
    fallbackTitle: 'Entretien des espaces verts',
    image: publicAsset('jardinage-login.png'),
  },
  POOL_WORKER: {
    className: 'pool',
    service: 'Piscine',
    serviceFamily: 'POOL',
    fallbackTitle: 'Entretien piscine',
    image: publicAsset('piscine-login.jpg'),
  },
  CLEANING_WORKER: {
    className: 'cleaning',
    service: 'Nettoyage',
    serviceFamily: 'CLEANING',
    fallbackTitle: 'Nettoyage de la résidence',
    image: publicAsset('nettoyage-login.png'),
  },
};

const serviceFamilyCodes: Record<WorkerDashboardTheme['serviceFamily'], readonly string[]> = {
  GARDEN: ['GARDEN', 'LAWN_MAINTENANCE'],
  POOL: ['POOL', 'POOL_CLEANING'],
  CLEANING: ['CLEANING', 'MOVE_IN_OUT_CLEANING', 'WINDOW_CLEANING'],
};

export function agreementMatchesService(
  serviceCodes: readonly string[],
  family: WorkerDashboardTheme['serviceFamily']
): boolean {
  const accepted = serviceFamilyCodes[family];
  return serviceCodes.some((code) => accepted.includes(code) || code.startsWith(`${family}_`));
}

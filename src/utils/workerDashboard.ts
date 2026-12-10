export type WorkerDashboardCode = 'GARDEN_WORKER' | 'POOL_WORKER' | 'CLEANING_WORKER';

const serviceDashboardCodes: Record<string, WorkerDashboardCode> = {
  GARDEN: 'GARDEN_WORKER',
  POOL: 'POOL_WORKER',
  CLEANING: 'CLEANING_WORKER',
};

const legacyWorkerTypes: Record<string, WorkerDashboardCode> = {
  GARDEN_WORKER: 'GARDEN_WORKER',
  POOL_WORKER: 'POOL_WORKER',
  CLEANING_WORKER: 'CLEANING_WORKER',
};

export function getWorkerDashboardCode(
  workerTypeCode: string | null | undefined,
  serviceCodes: readonly string[]
): WorkerDashboardCode | undefined {
  const legacyDashboardCode = workerTypeCode ? legacyWorkerTypes[workerTypeCode] : undefined;
  if (legacyDashboardCode) return legacyDashboardCode;

  if (workerTypeCode !== 'MAINTENANCE_STAFF') {
    return undefined;
  }

  return serviceCodes
    .map((serviceCode) => serviceDashboardCodes[serviceCode])
    .find((dashboardCode) => dashboardCode !== undefined);
}

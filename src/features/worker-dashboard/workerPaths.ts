export const workerPaths = {
  home: '/worker/dashboard',
  interventions: '/worker/dashboard/interventions',
  planning: '/worker/dashboard/planning',
  properties: '/worker/dashboard/properties',
  service: '/worker/dashboard/service',
  history: '/worker/dashboard/history',
  issues: '/worker/dashboard/issues',
  account: '/worker/dashboard/account',
} as const;

export type WorkerSection =
  | 'home'
  | 'interventions'
  | 'planning'
  | 'properties'
  | 'service'
  | 'history'
  | 'issues'
  | 'account';

export function getWorkerSection(pathname: string): WorkerSection {
  if (pathname.endsWith('/interventions')) return 'interventions';
  if (pathname.endsWith('/planning')) return 'planning';
  if (pathname.endsWith('/properties')) return 'properties';
  if (pathname.endsWith('/service')) return 'service';
  if (pathname.endsWith('/history')) return 'history';
  if (pathname.endsWith('/issues')) return 'issues';
  if (pathname.endsWith('/account')) return 'account';
  return 'home';
}

export const workerSectionTitles: Record<WorkerSection, string> = {
  home: 'Tableau de bord',
  interventions: 'Interventions',
  planning: 'Planning',
  properties: 'Biens',
  service: 'Service',
  history: 'Historique',
  issues: 'Problèmes',
  account: 'Compte',
};

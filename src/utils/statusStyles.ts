// Display helpers for domain statuses. Kept here (not in a module)
// because they're shared across work-management, financial, and
// commercial modules once those exist.
const STATUS_COLORS: Record<string, string> = {
  PLANIFIEE: 'text-blue-500 bg-blue-500/10',
  EN_COURS: 'text-yellow-500 bg-yellow-500/10',
  TERMINEE: 'text-green-500 bg-green-500/10',
  VALIDEE: 'text-emerald-500 bg-emerald-500/10',
  A_REFAIRE: 'text-red-500 bg-red-500/10',
  ANNULEE: 'text-gray-500 bg-gray-500/10',
};

const STATUS_LABELS: Record<string, string> = {
  PLANIFIEE: 'Planifiée',
  EN_COURS: 'En cours',
  TERMINEE: 'Terminée',
  VALIDEE: 'Validée',
  A_REFAIRE: 'À refaire',
  ANNULEE: 'Annulée',
};

export function getStatusColor(status: string): string {
  return STATUS_COLORS[status] ?? 'text-gray-500 bg-gray-500/10';
}

export function getStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

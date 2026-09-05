export const formatDate = (date: string | Date): string => {
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const formatDateTime = (date: string | Date): string => {
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    PLANIFIEE: 'text-blue-500 bg-blue-500/10',
    EN_COURS: 'text-yellow-500 bg-yellow-500/10',
    TERMINEE: 'text-green-500 bg-green-500/10',
    VALIDEE: 'text-emerald-500 bg-emerald-500/10',
    A_REFAIRE: 'text-red-500 bg-red-500/10',
    ANNULEE: 'text-gray-500 bg-gray-500/10',
  };
  return colors[status] || 'text-gray-500 bg-gray-500/10';
};

export const getStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    PLANIFIEE: 'Planifiée',
    EN_COURS: 'En cours',
    TERMINEE: 'Terminée',
    VALIDEE: 'Validée',
    A_REFAIRE: 'À refaire',
    ANNULEE: 'Annulée',
  };
  return labels[status] || status;
};

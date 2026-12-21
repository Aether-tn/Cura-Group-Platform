import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CalendarDays, ClipboardList, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { workOrdersApi, type WorkOrderStatus } from '@/services/workOrders.api';

const STATUS_LABELS: Record<WorkOrderStatus, string> = {
  DRAFT: 'Brouillon',
  OPEN: 'À réaliser',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminée',
  CANCELLED: 'Annulée',
};

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export default function ManagerOverviewSection() {
  const latestOrdersQuery = useQuery({
    queryKey: ['manager-dashboard', 'latest-work-orders'],
    queryFn: () => workOrdersApi.list({ page: 1, limit: 5, sort: 'createdAt:desc' }),
  });
  const draftsQuery = useQuery({
    queryKey: ['manager-dashboard', 'draft-work-orders'],
    queryFn: () => workOrdersApi.list({ page: 1, limit: 1, status: 'DRAFT' }),
  });
  const inProgressQuery = useQuery({
    queryKey: ['manager-dashboard', 'in-progress-work-orders'],
    queryFn: () => workOrdersApi.list({ page: 1, limit: 1, status: 'IN_PROGRESS' }),
  });

  const latestOrders = latestOrdersQuery.data?.data ?? [];
  const hasError = latestOrdersQuery.isError || draftsQuery.isError || inProgressQuery.isError;

  return (
    <>
      <section className="manager-dashboard__stats" aria-label="Résumé des interventions">
        <article>
          <span className="manager-dashboard__stat-icon manager-dashboard__stat-icon--green">
            <ClipboardList size={18} aria-hidden="true" />
          </span>
          <span>
            <strong>{latestOrdersQuery.data?.meta?.pagination?.total ?? '—'}</strong>
            <small>Ordres de travail</small>
          </span>
        </article>
        <article>
          <span className="manager-dashboard__stat-icon manager-dashboard__stat-icon--orange">
            <CalendarDays size={18} aria-hidden="true" />
          </span>
          <span>
            <strong>{draftsQuery.data?.meta?.pagination?.total ?? '—'}</strong>
            <small>Brouillons à planifier</small>
          </span>
        </article>
        <article>
          <span className="manager-dashboard__stat-icon manager-dashboard__stat-icon--blue">
            <Users size={18} aria-hidden="true" />
          </span>
          <span>
            <strong>{inProgressQuery.data?.meta?.pagination?.total ?? '—'}</strong>
            <small>Interventions en cours</small>
          </span>
        </article>
      </section>

      <section className="manager-dashboard__panel manager-overview">
        <div className="manager-dashboard__section-heading">
          <div>
            <span className="manager-dashboard__eyebrow">Quoi de neuf ?</span>
            <h2>Derniers ordres de travail</h2>
          </div>
          <Link to="/manager/dashboard/interventions">
            Voir les interventions
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {hasError ? (
          <p className="manager-dashboard__empty-state manager-users__error" role="alert">
            Impossible de charger les dernières interventions.
          </p>
        ) : latestOrdersQuery.isPending ? (
          <p className="manager-dashboard__empty-state" role="status">
            Chargement des dernières interventions…
          </p>
        ) : latestOrders.length === 0 ? (
          <p className="manager-dashboard__empty-state">
            Aucun nouvel ordre de travail pour le moment.
          </p>
        ) : (
          <div className="manager-overview__list">
            {latestOrders.map((order) => (
              <article key={order.id}>
                <span className="manager-dashboard__service-dot" aria-hidden="true" />
                <span>
                  <strong>{order.title}</strong>
                  <small>
                    {order.workOrderNumber} · {formatDate(order.createdAt)}
                  </small>
                </span>
                <span
                  className={`manager-work-orders__status manager-work-orders__status--${order.status.toLowerCase()}`}
                >
                  {STATUS_LABELS[order.status]}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

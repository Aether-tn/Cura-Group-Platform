import { Card } from '@/components/ui/card';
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

const STATUS_CLASS: Record<WorkOrderStatus, string> = {
  DRAFT: 'bg-[#fff3df] text-[#9b6200]',
  OPEN: 'bg-[#eaf3ff] text-[#176bc3]',
  IN_PROGRESS: 'bg-[#f0f0f0] text-[#111111] dark:text-[#f4f4f4]',
  COMPLETED: 'bg-[#f0f0f0] text-[#286744]',
  CANCELLED: 'bg-[#f1f2f2] text-[#68737a]',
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
      <section
        className="grid grid-cols-4 gap-3.5 max-[760px]:grid-cols-2"
        aria-label="Résumé des interventions"
      >
        <Card as="article" className="flex items-center gap-3 p-[18px]">
          <span className="grid h-[38px] w-[38px] place-items-center rounded-[11px] bg-[#f0f0f0] text-[#111111] dark:text-[#f4f4f4]">
            <ClipboardList size={18} aria-hidden="true" />
          </span>
          <span className="grid gap-1">
            <strong className="text-[23px] leading-none">
              {latestOrdersQuery.data?.meta?.pagination?.total ?? '—'}
            </strong>
            <small className="text-[11px] text-[#737373] dark:text-[#a3a3a3]">
              Ordres de travail
            </small>
          </span>
        </Card>
        <Card as="article" className="flex items-center gap-3 p-[18px]">
          <span className="grid h-[38px] w-[38px] place-items-center rounded-[11px] bg-[#fff3e7] text-[#d97725]">
            <CalendarDays size={18} aria-hidden="true" />
          </span>
          <span className="grid gap-1">
            <strong className="text-[23px] leading-none">
              {draftsQuery.data?.meta?.pagination?.total ?? '—'}
            </strong>
            <small className="text-[11px] text-[#737373] dark:text-[#a3a3a3]">
              Brouillons à planifier
            </small>
          </span>
        </Card>
        <Card as="article" className="flex items-center gap-3 p-[18px]">
          <span className="grid h-[38px] w-[38px] place-items-center rounded-[11px] bg-[#eaf4ff] text-[#2183e8]">
            <Users size={18} aria-hidden="true" />
          </span>
          <span className="grid gap-1">
            <strong className="text-[23px] leading-none">
              {inProgressQuery.data?.meta?.pagination?.total ?? '—'}
            </strong>
            <small className="text-[11px] text-[#737373] dark:text-[#a3a3a3]">
              Interventions en cours
            </small>
          </span>
        </Card>
      </section>

      <Card as="section" className="p-[22px]">
        <div className="mb-[17px] flex items-center justify-between gap-5">
          <div>
            <span className="mb-1.5 block text-[10px] font-[750] tracking-[0.12em] text-[#111111] uppercase dark:text-[#f4f4f4]">
              Quoi de neuf ?
            </span>
            <h2 className="m-0 text-lg tracking-[-0.04em]">Derniers ordres de travail</h2>
          </div>
          <Link
            className="flex items-center gap-1 text-[11px] font-bold text-[#111111] no-underline dark:text-[#f4f4f4]"
            to="/manager/dashboard/interventions"
          >
            Voir les interventions
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {hasError ? (
          <p
            className="m-0 rounded-xl border border-dashed border-[#f2cbc7] px-3.5 py-[18px] text-center text-[13px] text-[#b42318]"
            role="alert"
          >
            Impossible de charger les dernières interventions.
          </p>
        ) : latestOrdersQuery.isPending ? (
          <p
            className="m-0 rounded-xl border border-dashed border-[#e5e5e5] px-3.5 py-[18px] text-center text-[13px] text-[#737373] dark:border-[#2e2e2e] dark:text-[#a3a3a3]"
            role="status"
          >
            Chargement des dernières interventions…
          </p>
        ) : latestOrders.length === 0 ? (
          <p className="m-0 rounded-xl border border-dashed border-[#e5e5e5] px-3.5 py-[18px] text-center text-[13px] text-[#737373] dark:border-[#2e2e2e] dark:text-[#a3a3a3]">
            Aucun nouvel ordre de travail pour le moment.
          </p>
        ) : (
          <div className="grid gap-2.5">
            {latestOrders.map((order) => (
              <Card as="article" className="flex min-h-[58px] items-center gap-3 px-3 py-2.5 max-[760px]:flex-wrap" key={order.id}>
                <span className="h-[9px] w-[9px] shrink-0 rounded-full" aria-hidden="true" />
                <span className="grid min-w-0 flex-1 gap-1 max-[760px]:basis-[calc(100%-28px)]">
                  <strong className="overflow-hidden text-xs text-ellipsis whitespace-nowrap">
                    {order.title}
                  </strong>
                  <small className="text-[10px] text-[#737373] dark:text-[#a3a3a3]">
                    {order.workOrderNumber} · {formatDate(order.createdAt)}
                  </small>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-[5px] text-[10px] font-bold ${STATUS_CLASS[order.status]} max-[760px]:ml-[21px]`}
                >
                  {STATUS_LABELS[order.status]}
                </span>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}

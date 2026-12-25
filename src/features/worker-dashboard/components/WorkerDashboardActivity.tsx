import { ArrowIcon, PhotoIcon, CheckIcon, NextIcon, AlertIcon } from '@/components/ui/icons';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { WorkerDashboardView, WorkerServiceIcon } from '../workerDashboard.types';

const statusClassByKey = {
  done: 'bg-[#e4f3e8] text-[#1e8e3e]',
  progress: 'bg-[#d4e5f9] text-[#2563eb]',
  todo: 'bg-[#e3e2dc] text-[#5f6b66]',
} as const;

const markerClassByKey = {
  done: 'border-[#1e8e3e] bg-[#1e8e3e] dark:bg-[var(--worker-accent)]',
  progress:
    'border-[var(--worker-accent)] bg-[var(--worker-accent)] shadow-[0_0_0_4px_var(--worker-tint)] dark:bg-[var(--worker-accent)]',
  todo: 'border-[#b5c0ba] bg-[var(--worker-surface)] dark:bg-[#1d2822]',
} as const;

export default function WorkerDashboardActivity({
  dashboard,
  ServiceIcon,
  showAll,
  onShowAll,
  onSelectIntervention,
  onReportIssue,
  onAddEvidence,
}: {
  dashboard: WorkerDashboardView;
  ServiceIcon: WorkerServiceIcon;
  showAll: boolean;
  onShowAll: () => void;
  onSelectIntervention: (id: string) => void;
  onReportIssue: () => void;
  onAddEvidence: () => void;
}) {
  return (
    <>
      <Card
        as="section"
        className="col-span-full min-w-0 p-[21px] min-[900px]:col-span-7 max-[540px]:p-3"
        id="worker-tasks"
        aria-labelledby="worker-tasks-title"
      >
        <div className="mb-4 flex items-center justify-between gap-4 max-[540px]:mb-2">
          <div>
            <span className="mb-1 block text-[9px] font-[750] tracking-[0.12em] text-[var(--worker-accent-dark)] uppercase max-[540px]:mb-0.5 max-[540px]:text-[8px]">
              Votre planning
            </span>
            <h2
              id="worker-tasks-title"
              className="m-0 text-[17px] font-[750] tracking-[-0.025em] max-[540px]:text-xs"
            >
              Mes interventions
            </h2>
          </div>
          <button
            type="button"
            onClick={onShowAll}
            className="flex shrink-0 items-center gap-0.5 border-0 bg-transparent p-0 text-[11px] font-bold text-[var(--worker-accent-dark)] max-[540px]:text-[9px]"
          >
            {showAll ? 'Aujourd’hui' : 'Voir tout'} <NextIcon size={15} />
          </button>
        </div>
        {dashboard.loading ? (
          <p className="m-0 text-sm text-[var(--worker-muted)]">Chargement des interventions…</p>
        ) : dashboard.planning.length === 0 ? (
          <p className="m-0 text-sm text-[var(--worker-muted)]">
            Aucune intervention assignée pour ce service.
          </p>
        ) : (
          <ul className="m-0 grid list-none p-0">
            {dashboard.planning.map((task) => (
              <li
                key={task.id}
                className="relative flex min-h-16 items-center gap-[13px] border-b border-[#eff2f0] last:border-b-0 max-[540px]:min-h-[39px] max-[540px]:gap-[7px] dark:border-[#35423b]"
              >
                <span className="w-[43px] shrink-0 text-[11px] font-[650] text-[#758179] max-[540px]:w-8 max-[540px]:text-[8px]">
                  {task.time}
                </span>
                <span
                  className={cn(
                    'relative h-[11px] w-[11px] shrink-0 rounded-full border-2',
                    markerClassByKey[task.statusKey]
                  )}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  className="min-w-0 flex-1 border-0 bg-transparent p-0 text-left"
                  onClick={() => onSelectIntervention(task.id)}
                >
                  <strong className="block overflow-hidden text-xs font-[650] text-ellipsis whitespace-nowrap max-[540px]:text-[9px]">
                    {task.title}
                  </strong>
                </button>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-[9px] py-1.5 text-[10px] font-[650] whitespace-nowrap max-[540px]:px-1.5 max-[540px]:py-1 max-[540px]:text-[8px] max-[360px]:!px-1.5 max-[360px]:!text-[8px]',
                    statusClassByKey[task.statusKey]
                  )}
                >
                  {task.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card
        as="section"
        className="col-span-full min-w-0 p-[21px] min-[900px]:col-span-5 max-[540px]:p-3"
        id="worker-planning"
        aria-labelledby="worker-activity-title"
      >
        <div className="mb-4 flex items-center justify-between gap-4 max-[540px]:mb-2">
          <div>
            <span className="mb-1 block text-[9px] font-[750] tracking-[0.12em] text-[var(--worker-accent-dark)] uppercase max-[540px]:mb-0.5 max-[540px]:text-[8px]">
              Suivi
            </span>
            <h2
              id="worker-activity-title"
              className="m-0 text-[17px] font-[750] tracking-[-0.025em] max-[540px]:text-xs"
            >
              Activité récente
            </h2>
          </div>
          <span className="rounded-full bg-[var(--worker-tint)] px-[9px] py-1.5 text-[10px] font-[650] text-[var(--worker-accent-dark)] max-[540px]:text-[9px]">
            Aujourd’hui
          </span>
        </div>
        {dashboard.activity.length === 0 ? (
          <p className="m-0 text-sm text-[var(--worker-muted)]">Aucune activité récente.</p>
        ) : (
          <ul className="m-0 grid list-none p-0">
            {dashboard.activity.map((item, index) => {
              const Icon = item.kind === 'evidence' ? PhotoIcon : item.kind === 'task' ? CheckIcon : ServiceIcon;
              return (
                <li
                  key={item.id}
                  className={cn(
                    'flex min-h-[61px] items-center gap-[11px] max-[540px]:min-h-[39px] max-[540px]:gap-[7px]',
                    index < dashboard.activity.length - 1 &&
                      'border-b border-[#eff2f0] dark:border-[#35423b]'
                  )}
                >
                  <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-xl bg-[var(--worker-tint)] text-[var(--worker-accent-dark)] max-[540px]:h-[25px] max-[540px]:w-[25px] max-[540px]:rounded-[9px] max-[540px]:[&_svg]:h-[11px] max-[540px]:[&_svg]:w-[11px]">
                    <Icon size={13} aria-hidden="true" />
                  </span>
                  <span className="grid min-w-0 flex-1 gap-1">
                    <strong className="overflow-hidden text-xs font-[650] text-ellipsis whitespace-nowrap max-[540px]:text-[9px]">
                      {item.title}
                    </strong>
                    <small className="text-[10px] text-[#8a958e] max-[540px]:text-[8px]">
                      {item.detail}
                    </small>
                  </span>
                  <time className="shrink-0 text-[10px] text-[#8a958e] max-[540px]:text-[8px]">
                    {item.time}
                  </time>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card
        as="section"
        className="col-span-full grid min-w-0 grid-cols-2 items-center gap-3 p-[21px] min-[900px]:col-span-6 max-[540px]:gap-1.5 max-[540px]:p-3"
        aria-labelledby="worker-actions-title"
      >
        <div className="col-span-full">
          <span className="mb-1 block text-[9px] font-[750] tracking-[0.12em] text-[var(--worker-accent-dark)] uppercase max-[540px]:mb-0.5 max-[540px]:text-[8px]">
            Besoin d’agir ?
          </span>
          <h2
            id="worker-actions-title"
            className="m-0 text-[17px] font-[750] tracking-[-0.025em] max-[540px]:text-xs"
          >
            Actions rapides
          </h2>
        </div>
        <Button
          type="button"
          variant="primary"
          size="sm"
          className="max-[540px]:min-h-[31px] max-[540px]:gap-1 max-[540px]:px-2 max-[540px]:text-[8px]"
          onClick={onReportIssue}
        >
          <AlertIcon size={14} aria-hidden="true" />
          Signaler un problème
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="max-[540px]:min-h-[31px] max-[540px]:gap-1 max-[540px]:px-2 max-[540px]:text-[8px]"
          onClick={onAddEvidence}
        >
          <PhotoIcon size={14} aria-hidden="true" />
          Ajouter une preuve
        </Button>
      </Card>

      <Card
        as="section"
        className="col-span-full flex min-w-0 items-center justify-between gap-4 p-[21px] min-[900px]:col-span-6 max-[540px]:gap-[7px] max-[540px]:p-3"
        id="worker-help"
        aria-labelledby="worker-help-title"
      >
        <div className="flex min-w-0 flex-wrap items-center gap-x-2.5">
          <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[11px] bg-[#fbf2df] text-[#84692f]">
            <AlertIcon size={17} aria-hidden="true" />
          </span>
          <h2
            id="worker-help-title"
            className="m-0 self-center text-[17px] font-[750] tracking-[-0.025em] max-[540px]:text-xs"
          >
            Besoin d’aide ?
          </h2>
          <p className="mt-[7px] mb-0 ml-11 w-full text-[11px] leading-normal text-[var(--worker-muted)] max-[540px]:mt-1 max-[540px]:text-[8px]">
            En cas de problème ou d’urgence, contactez votre responsable.
          </p>
        </div>
        <Link
          to="/worker/dashboard/account"
          className={buttonVariants({
            variant: 'secondary',
            size: 'sm',
            className: 'shrink-0 no-underline max-[540px]:gap-1 max-[540px]:px-2 max-[540px]:text-[8px]',
          })}
        >
          Contacter <ArrowIcon size={14} />
        </Link>
      </Card>
    </>
  );
}

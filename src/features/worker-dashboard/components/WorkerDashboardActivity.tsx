import { ArrowRight, Camera, Check, ChevronRight, CircleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { WorkerDashboardData, WorkerServiceIcon } from '../workerDashboard.types';

const statusClassByKey = {
  done: 'bg-[#eaf6ed] text-[#26743a]',
  progress: 'bg-[#eaf1ff] text-[#285db0]',
  todo: 'bg-[#f1f3f1] text-[#717a75]',
} as const;

const markerClassByKey = {
  done: 'border-[#2b9b58] bg-[#2b9b58] dark:bg-[var(--worker-accent)]',
  progress:
    'border-[var(--worker-accent)] bg-[var(--worker-accent)] shadow-[0_0_0_4px_var(--worker-tint)] dark:bg-[var(--worker-accent)]',
  todo: 'border-[#b5c0ba] bg-[var(--worker-surface)] dark:bg-[#1d2822]',
} as const;

export default function WorkerDashboardActivity({
  dashboard,
  ServiceIcon,
}: {
  dashboard: WorkerDashboardData;
  ServiceIcon: WorkerServiceIcon;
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
          <a
            href="#worker-planning"
            className="flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-[var(--worker-accent-dark)] no-underline max-[540px]:text-[9px]"
          >
            Voir tout <ChevronRight size={15} />
          </a>
        </div>
        <ul className="m-0 grid list-none p-0">
          {dashboard.tasks.map((task) => {
            const statusClass =
              task.status === 'Terminée'
                ? 'done'
                : task.status === 'En cours'
                  ? 'progress'
                  : 'todo';
            return (
              <li
                key={task.title}
                className="relative flex min-h-16 items-center gap-[13px] border-b border-[#eff2f0] last:border-b-0 max-[540px]:min-h-[39px] max-[540px]:gap-[7px] dark:border-[#35423b]"
              >
                <span className="w-[43px] shrink-0 text-[11px] font-[650] text-[#758179] max-[540px]:w-8 max-[540px]:text-[8px]">
                  {task.time}
                </span>
                <span
                  className={cn(
                    'relative h-[11px] w-[11px] shrink-0 rounded-full border-2',
                    markerClassByKey[statusClass]
                  )}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <strong className="block overflow-hidden text-xs font-[650] text-ellipsis whitespace-nowrap max-[540px]:text-[9px]">
                    {task.title}
                  </strong>
                </span>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-[9px] py-1.5 text-[10px] font-[650] whitespace-nowrap max-[540px]:px-1.5 max-[540px]:py-1 max-[540px]:text-[8px] max-[360px]:!px-1.5 max-[360px]:!text-[8px]',
                    statusClassByKey[statusClass]
                  )}
                >
                  {task.status}
                </span>
              </li>
            );
          })}
        </ul>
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
        <ul className="m-0 grid list-none p-0">
          <li className="flex min-h-[61px] items-center gap-[11px] border-b border-[#eff2f0] max-[540px]:min-h-[39px] max-[540px]:gap-[7px] dark:border-[#35423b]">
            <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-xl bg-[var(--worker-tint)] text-[var(--worker-accent-dark)] max-[540px]:h-[25px] max-[540px]:w-[25px] max-[540px]:rounded-[9px] max-[540px]:[&_svg]:h-[11px] max-[540px]:[&_svg]:w-[11px]">
              <Camera size={13} aria-hidden="true" />
            </span>
            <span className="grid min-w-0 flex-1 gap-1">
              <strong className="overflow-hidden text-xs font-[650] text-ellipsis whitespace-nowrap max-[540px]:text-[9px]">
                Preuve ajoutée
              </strong>
              <small className="text-[10px] text-[#8a958e] max-[540px]:text-[8px]">
                {dashboard.current}
              </small>
            </span>
            <time className="shrink-0 text-[10px] text-[#8a958e] max-[540px]:text-[8px]">
              13:02
            </time>
          </li>
          <li className="flex min-h-[61px] items-center gap-[11px] border-b border-[#eff2f0] max-[540px]:min-h-[39px] max-[540px]:gap-[7px] dark:border-[#35423b]">
            <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-xl bg-[var(--worker-tint)] text-[var(--worker-accent-dark)] max-[540px]:h-[25px] max-[540px]:w-[25px] max-[540px]:rounded-[9px] max-[540px]:[&_svg]:h-[11px] max-[540px]:[&_svg]:w-[11px]">
              <Check size={13} aria-hidden="true" />
            </span>
            <span className="grid min-w-0 flex-1 gap-1">
              <strong className="overflow-hidden text-xs font-[650] text-ellipsis whitespace-nowrap max-[540px]:text-[9px]">
                Tâche terminée
              </strong>
              <small className="text-[10px] text-[#8a958e] max-[540px]:text-[8px]">
                {dashboard.tasks[0].title}
              </small>
            </span>
            <time className="shrink-0 text-[10px] text-[#8a958e] max-[540px]:text-[8px]">
              13:10
            </time>
          </li>
          <li className="flex min-h-[61px] items-center gap-[11px] last:border-b-0 max-[540px]:min-h-[39px] max-[540px]:gap-[7px]">
            <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-xl bg-[var(--worker-tint)] text-[var(--worker-accent-dark)] max-[540px]:h-[25px] max-[540px]:w-[25px] max-[540px]:rounded-[9px] max-[540px]:[&_svg]:h-[11px] max-[540px]:[&_svg]:w-[11px]">
              <ServiceIcon size={13} aria-hidden="true" />
            </span>
            <span className="grid min-w-0 flex-1 gap-1">
              <strong className="overflow-hidden text-xs font-[650] text-ellipsis whitespace-nowrap max-[540px]:text-[9px]">
                Intervention démarrée
              </strong>
              <small className="text-[10px] text-[#8a958e] max-[540px]:text-[8px]">
                {dashboard.service}
              </small>
            </span>
            <time className="shrink-0 text-[10px] text-[#8a958e] max-[540px]:text-[8px]">
              12:00
            </time>
          </li>
        </ul>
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
        <a
          className={buttonVariants({
            variant: 'primary',
            size: 'sm',
            className:
              'no-underline max-[540px]:min-h-[31px] max-[540px]:gap-1 max-[540px]:px-2 max-[540px]:text-[8px]',
          })}
          href="#worker-help"
        >
          <CircleAlert size={14} aria-hidden="true" />
          Signaler un problème
        </a>
        <a
          className={buttonVariants({
            variant: 'secondary',
            size: 'sm',
            className:
              'no-underline max-[540px]:min-h-[31px] max-[540px]:gap-1 max-[540px]:px-2 max-[540px]:text-[8px]',
          })}
          href="#worker-tasks"
        >
          <Camera size={14} aria-hidden="true" />
          Ajouter une preuve
        </a>
      </Card>

      <Card
        as="section"
        className="col-span-full flex min-w-0 items-center justify-between gap-4 p-[21px] min-[900px]:col-span-6 max-[540px]:gap-[7px] max-[540px]:p-3"
        id="worker-help"
        aria-labelledby="worker-help-title"
      >
        <div className="flex min-w-0 flex-wrap items-center gap-x-2.5">
          <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[11px] bg-[#fff4e6] text-[#b87924]">
            <CircleAlert size={17} aria-hidden="true" />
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
          to="/profile"
          className={buttonVariants({
            variant: 'secondary',
            size: 'sm',
            className: 'shrink-0 no-underline max-[540px]:gap-1 max-[540px]:px-2 max-[540px]:text-[8px]',
          })}
        >
          Contacter <ArrowRight size={14} />
        </Link>
      </Card>
    </>
  );
}

import { Card } from '@/components/ui/card';
import {
  CalendarIcon,
  CheckIcon,
  DocumentIcon,
  TimeIcon,
  AddressIcon,
  ArrowIcon,
} from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import type { WorkerDashboardView, WorkerServiceIcon } from '../workerDashboard.types';

export default function WorkerDashboardOverview({
  dashboard,
  displayName,
  date,
  ServiceIcon,
  onContinue,
}: {
  dashboard: WorkerDashboardView;
  displayName: string;
  date: string;
  ServiceIcon: WorkerServiceIcon;
  onContinue: () => void;
}) {
  const progress =
    dashboard.totalSteps > 0 ? Math.round((dashboard.completedSteps / dashboard.totalSteps) * 100) : 0;

  return (
    <>
      <div className="col-span-full flex min-w-0 items-center justify-between max-[540px]:items-start max-[540px]:gap-1.5">
        <div className="min-w-0">
          <span className="mb-1.5 block text-[10px] font-[750] tracking-[0.12em] text-[var(--worker-accent-dark)] uppercase max-[540px]:mb-[3px] max-[540px]:text-[8px]">
            Votre espace de travail
          </span>
          <h1 className="m-0 text-[clamp(24px,3vw,32px)] leading-[1.2] font-[750] tracking-[-0.045em] max-[540px]:text-[clamp(19px,5.5vw,23px)]">
            Bonjour, {displayName}
          </h1>
          <p className="mt-[7px] mb-0 text-sm text-[var(--worker-muted)] max-[540px]:mt-[3px] max-[540px]:max-w-[260px] max-[540px]:text-[10px]">
            Voici le programme de vos interventions du jour.
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--worker-accent)_22%,white)] bg-[var(--worker-tint)] px-[13px] py-[9px] text-xs font-[650] text-[var(--worker-accent-dark)] max-[540px]:gap-1 max-[540px]:px-2 max-[540px]:py-1.5 max-[540px]:text-[9px] max-[360px]:!px-[7px]">
          <i aria-hidden="true" className="h-[7px] w-[7px] shrink-0 rounded-full bg-current" />{' '}
          {dashboard.availability}
        </span>
      </div>

      <div className="col-span-full flex min-h-10 min-w-0 items-center justify-between px-px text-xs text-[var(--worker-muted)] max-[540px]:min-h-6 max-[540px]:text-[9px]">
        <span className="flex items-center gap-2">
          <CalendarIcon size={13} aria-hidden="true" />
          {date}
        </span>
        <span className="flex items-center gap-1.5">
          {dashboard.service}
        </span>
      </div>

      {dashboard.error && (
        <p className="col-span-full m-0 rounded-2xl border border-[#f1c0c0] bg-[#fdecec] px-4 py-3 text-sm text-[#9f1d1d]">
          {dashboard.error}
        </p>
      )}

      <section
        className="relative isolate col-span-full flex min-h-[310px] flex-col justify-between overflow-hidden rounded-3xl bg-[var(--worker-hero)] bg-cover bg-center p-[23px] text-white shadow-[0_16px_36px_rgb(29_44_36_/_12%)] before:absolute before:inset-0 before:-z-10 before:bg-[linear-gradient(105deg,var(--worker-overlay-strong)_0%,var(--worker-overlay-mid)_44%,var(--worker-overlay-soft)_100%)] before:content-[''] min-[900px]:col-span-7 max-[899px]:min-h-[245px] max-[540px]:min-h-[205px] max-[540px]:rounded-2xl max-[540px]:p-[13px] max-[540px]:before:bg-[linear-gradient(90deg,var(--worker-overlay-mobile-strong),var(--worker-overlay-mobile-soft)_100%)] max-[360px]:!p-3.5"
        aria-labelledby="worker-current-title"
        style={{ backgroundImage: `url("${dashboard.image}")` }}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="flex min-h-8 items-center gap-[7px] rounded-full border border-[rgb(255_255_255_/_24%)] bg-[rgb(255_255_255_/_15%)] px-[11px] py-[7px] text-[11px] font-[650] text-white backdrop-blur-[10px] max-[540px]:min-h-[23px] max-[540px]:gap-1 max-[540px]:px-[7px] max-[540px]:py-1 max-[540px]:text-[8px]">
            <ServiceIcon size={14} aria-hidden="true" />
            {dashboard.hasCurrent ? 'Intervention en cours' : 'Aucune intervention'}
          </span>
          <span className="flex min-h-8 items-center gap-[7px] rounded-full border border-[rgb(255_255_255_/_24%)] bg-[rgb(255_255_255_/_15%)] px-[11px] py-[7px] text-[11px] font-[650] text-white backdrop-blur-[10px] max-[540px]:min-h-[23px] max-[540px]:gap-1 max-[540px]:px-[7px] max-[540px]:py-1 max-[540px]:text-[8px] max-[360px]:text-[8px]">
            <i aria-hidden="true" className="h-[7px] w-[7px] shrink-0 rounded-full bg-[#e0a030]" />{' '}
            {dashboard.statusLabel}
          </span>
        </div>
        <div className="mt-auto mb-5 pt-6 max-[540px]:mb-2.5 max-[540px]:pt-3">
          <h2
            id="worker-current-title"
            className="mb-3 max-w-[440px] text-[clamp(24px,3vw,34px)] leading-[1.08] font-[750] tracking-[-0.04em] max-[540px]:mb-[7px] max-[540px]:max-w-[260px] max-[540px]:text-[clamp(19px,5.5vw,23px)]"
          >
            {dashboard.title}
          </h2>
          <p className="my-[7px] flex items-center gap-2 text-[13px] font-[550] text-[rgb(255_255_255_/_88%)] max-[540px]:my-1 max-[540px]:text-[9px]">
            <AddressIcon size={13} aria-hidden="true" />
            {dashboard.address}
          </p>
          <p className="my-[7px] flex items-center gap-2 text-[13px] font-[550] text-[rgb(255_255_255_/_88%)] max-[540px]:my-1 max-[540px]:text-[9px]">
            <TimeIcon size={13} aria-hidden="true" />
            {dashboard.time}
          </p>
        </div>
        <div className="flex items-center justify-between gap-4 max-[540px]:items-end max-[540px]:gap-2.5">
          <div className="grid min-w-0 flex-1 grid-cols-[1fr_auto] items-center gap-x-3 gap-y-[9px] text-[11px] text-[rgb(255_255_255_/_93%)] max-[540px]:gap-x-2 max-[540px]:gap-y-[5px] max-[540px]:text-[8px]">
            <span className="overflow-hidden font-[650] text-ellipsis whitespace-nowrap">
              {dashboard.currentTask}
            </span>
            <span className="text-[rgb(255_255_255_/_76%)]">
              {dashboard.completedSteps} sur {dashboard.totalSteps} étapes
            </span>
            <i
              aria-hidden="true"
              className="col-span-full h-[5px] overflow-hidden rounded-full bg-[rgb(255_255_255_/_30%)]"
            >
              <b
                className="block h-full rounded-[inherit] bg-[var(--worker-surface)]"
                style={{ width: `${progress}%` }}
              />
            </i>
          </div>
          <Button
            type="button"
            variant="primary"
            className="worker-dashboard__continue shrink-0 max-[540px]:min-h-10 max-[540px]:gap-1 max-[540px]:px-[13px] max-[540px]:text-[11px]"
            disabled={!dashboard.hasCurrent || dashboard.loading}
            onClick={onContinue}
          >
            Continuer <ArrowIcon size={16} aria-hidden="true" />
          </Button>
        </div>
      </section>

      <Card
        as="section"
        className="col-span-full grid content-start gap-3.5 p-5 min-[900px]:col-span-5 max-[899px]:gap-2.5 max-[540px]:p-3"
        aria-labelledby="worker-stats-title"
      >
        <h2
          id="worker-stats-title"
          className="m-0 text-base font-[750] tracking-[-0.02em] max-[540px]:text-[13px]"
        >
          Votre journée
        </h2>
        <div className="grid grid-cols-3 gap-2.5 max-[540px]:gap-1.5">
          <Card
            as="div"
            className="grid min-w-0 content-start gap-[9px] px-3 py-[15px] max-[540px]:grid-cols-[26px_1fr] max-[540px]:items-center max-[540px]:gap-x-[7px] max-[540px]:gap-y-1 max-[540px]:p-2"
          >
            <span className="grid h-[34px] w-[34px] place-items-center rounded-[11px] bg-[#f2f4f3] text-[#7b8780] max-[540px]:row-span-2 max-[540px]:h-[25px] max-[540px]:w-[25px] max-[540px]:[&_svg]:h-3.5 max-[540px]:[&_svg]:w-3.5">
              <DocumentIcon size={17} aria-hidden="true" />
            </span>
            <strong className="text-[26px] leading-none font-[750] tracking-[-0.05em] max-[540px]:text-lg">
              {dashboard.todoCount}
            </strong>
            <span className="text-[11px] text-[var(--worker-muted)] max-[540px]:text-[8px]">
              À faire
            </span>
          </Card>
          <Card
            as="div"
            className="grid min-w-0 content-start gap-[9px] px-3 py-[15px] max-[540px]:grid-cols-[26px_1fr] max-[540px]:items-center max-[540px]:gap-x-[7px] max-[540px]:gap-y-1 max-[540px]:p-2"
          >
            <span className="grid h-[34px] w-[34px] place-items-center rounded-[11px] bg-[#d4e5f9] text-[#2563eb] max-[540px]:row-span-2 max-[540px]:h-[25px] max-[540px]:w-[25px] max-[540px]:[&_svg]:h-3.5 max-[540px]:[&_svg]:w-3.5">
              <TimeIcon size={17} aria-hidden="true" />
            </span>
            <strong className="text-[26px] leading-none font-[750] tracking-[-0.05em] max-[540px]:text-lg">
              {dashboard.inProgressCount}
            </strong>
            <span className="text-[11px] text-[var(--worker-muted)] max-[540px]:text-[8px]">
              En cours
            </span>
          </Card>
          <Card
            as="div"
            className="grid min-w-0 content-start gap-[9px] px-3 py-[15px] max-[540px]:grid-cols-[26px_1fr] max-[540px]:items-center max-[540px]:gap-x-[7px] max-[540px]:gap-y-1 max-[540px]:p-2"
          >
            <span className="grid h-[34px] w-[34px] place-items-center rounded-[11px] bg-[#e4f3e8] text-[#1e8e3e] max-[540px]:row-span-2 max-[540px]:h-[25px] max-[540px]:w-[25px] max-[540px]:[&_svg]:h-3.5 max-[540px]:[&_svg]:w-3.5">
              <CheckIcon size={17} aria-hidden="true" />
            </span>
            <strong className="text-[26px] leading-none font-[750] tracking-[-0.05em] max-[540px]:text-lg">
              {dashboard.doneCount}
            </strong>
            <span className="text-[11px] text-[var(--worker-muted)] max-[540px]:text-[8px]">
              Terminées
            </span>
          </Card>
        </div>
      </Card>
    </>
  );
}

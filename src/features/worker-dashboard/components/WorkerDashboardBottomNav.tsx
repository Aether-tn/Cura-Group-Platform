import { CalendarIcon, PhotoIcon, DocumentIcon, HomeIcon, UserIcon } from '@/components/ui/icons';
import type { RefObject } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { Button, buttonVariants } from '@/components/ui/button';
import { workerPaths } from '../workerPaths';

const itemClass =
  'flex min-h-[46px] flex-col items-center justify-center gap-1 text-[9px] no-underline';

export default function WorkerDashboardBottomNav({
  triggerRef,
  workflowOpen,
  onOpenWorkflow,
}: {
  triggerRef: RefObject<HTMLButtonElement | null>;
  workflowOpen: boolean;
  onOpenWorkflow: (step: number) => void;
}) {
  const { pathname } = useLocation();

  return (
    <nav
      className="worker-dashboard__bottom-nav fixed right-0 bottom-[max(12px,env(safe-area-inset-bottom))] left-0 z-20 mx-auto hidden w-[min(calc(100%-24px),600px)] grid-cols-5 items-center rounded-3xl border border-[#e8eae7] bg-[color-mix(in_srgb,var(--worker-surface)_96%,transparent)] px-3.5 py-[9px] shadow-[0_-7px_26px_rgb(29_44_36_/_8%)] backdrop-blur-[14px] max-[899px]:grid dark:border-[#35423b] dark:bg-[rgb(29_40_34_/_96%)]"
      aria-label="Navigation principale"
    >
      <Link
        className={buttonVariants({
          variant: 'ghost',
          className: cn(itemClass, pathname === workerPaths.home && 'bg-muted font-bold text-foreground'),
        })}
        to={workerPaths.home}
      >
        <HomeIcon size={17} aria-hidden="true" />
        <span>Accueil</span>
      </Link>
      <Link
        className={buttonVariants({
          variant: 'ghost',
          className: cn(
            itemClass,
            'worker-dashboard__bottom-nav-interventions',
            pathname === workerPaths.interventions && 'bg-muted font-bold text-foreground'
          ),
        })}
        to={workerPaths.interventions}
        aria-label="Ouvrir les interventions"
      >
        <DocumentIcon size={17} aria-hidden="true" />
        <span>Interv.</span>
      </Link>
      <Button
        ref={triggerRef}
        variant="primary"
        size="icon"
        className="worker-dashboard__bottom-camera -mt-6 h-[52px] min-h-[52px] w-[52px] justify-self-center rounded-full border-[5px] border-white"
        type="button"
        aria-label="Ajouter une preuve avec la caméra"
        aria-expanded={workflowOpen}
        aria-controls="worker-flow-dialog"
        onClick={() => onOpenWorkflow(2)}
      >
        <PhotoIcon size={19} aria-hidden="true" />
      </Button>
      <Link
        className={buttonVariants({
          variant: 'ghost',
          className: cn(itemClass, pathname === workerPaths.planning && 'bg-muted font-bold text-foreground'),
        })}
        to={workerPaths.planning}
      >
        <CalendarIcon size={17} aria-hidden="true" />
        <span>Planning</span>
      </Link>
      <Link
        className={buttonVariants({
          variant: 'ghost',
          className: cn(itemClass, pathname === workerPaths.account && 'bg-muted font-bold text-foreground'),
        })}
        to={workerPaths.account}
      >
        <UserIcon size={17} aria-hidden="true" />
        <span>Compte</span>
      </Link>
    </nav>
  );
}

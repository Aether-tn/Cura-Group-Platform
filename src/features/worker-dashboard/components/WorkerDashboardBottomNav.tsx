import { CalendarDays, Camera, ClipboardList, Home, UserRound } from 'lucide-react';
import type { RefObject } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { Button, buttonVariants } from '@/components/ui/button';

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
  return (
    <nav
      className="worker-dashboard__bottom-nav fixed right-0 bottom-[max(12px,env(safe-area-inset-bottom))] left-0 z-20 mx-auto hidden w-[min(calc(100%-24px),600px)] grid-cols-5 items-center rounded-3xl border border-[#e8eae7] bg-[color-mix(in_srgb,var(--worker-surface)_96%,transparent)] px-3.5 py-[9px] shadow-[0_-7px_26px_rgb(29_44_36_/_8%)] backdrop-blur-[14px] max-[899px]:grid dark:border-[#35423b] dark:bg-[rgb(29_40_34_/_96%)]"
      aria-label="Navigation principale"
    >
      <a
        className={buttonVariants({
          variant: 'ghost',
          className: cn(itemClass, 'bg-muted font-bold text-foreground'),
        })}
        href="#worker-dashboard"
      >
        <Home size={17} aria-hidden="true" />
        <span>Accueil</span>
      </a>
      <Button
        variant="ghost"
        className={cn(
          itemClass,
          'worker-dashboard__bottom-nav-interventions'
        )}
        type="button"
        aria-label="Ouvrir les interventions"
        onClick={() => onOpenWorkflow(0)}
      >
        <ClipboardList size={17} aria-hidden="true" />
        <span>Interv.</span>
      </Button>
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
        <Camera size={19} aria-hidden="true" />
      </Button>
      <a
        className={buttonVariants({ variant: 'ghost', className: itemClass })}
        href="#worker-planning"
      >
        <CalendarDays size={17} aria-hidden="true" />
        <span>Planning</span>
      </a>
      <Link
        className={buttonVariants({ variant: 'ghost', className: itemClass })}
        to="/profile"
      >
        <UserRound size={17} aria-hidden="true" />
        <span>Compte</span>
      </Link>
    </nav>
  );
}

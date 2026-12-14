import { CalendarDays, Camera, ClipboardList, Home, UserRound } from 'lucide-react';
import type { RefObject } from 'react';
import { Link } from 'react-router-dom';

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
    <nav className="worker-dashboard__bottom-nav" aria-label="Navigation principale">
      <a className="is-active" href="#worker-dashboard">
        <Home size={17} aria-hidden="true" />
        <span>Accueil</span>
      </a>
      <button
        className="worker-dashboard__bottom-nav-interventions"
        type="button"
        aria-label="Ouvrir les interventions"
        onClick={() => onOpenWorkflow(0)}
      >
        <ClipboardList size={17} aria-hidden="true" />
        <span>Interv.</span>
      </button>
      <button
        ref={triggerRef}
        className="worker-dashboard__bottom-camera"
        type="button"
        aria-label="Ajouter une preuve avec la caméra"
        aria-expanded={workflowOpen}
        aria-controls="worker-flow-dialog"
        onClick={() => onOpenWorkflow(2)}
      >
        <Camera size={19} aria-hidden="true" />
      </button>
      <a href="#worker-planning">
        <CalendarDays size={17} aria-hidden="true" />
        <span>Planning</span>
      </a>
      <Link to="/profile">
        <UserRound size={17} aria-hidden="true" />
        <span>Compte</span>
      </Link>
    </nav>
  );
}

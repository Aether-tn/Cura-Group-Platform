import { ClipboardList, Home, Plus, UserRound, UsersRound } from 'lucide-react';

export default function ManagerDashboardBottomNav({
  onCreateOrder,
  onNavigate,
}: {
  onCreateOrder: () => void;
  onNavigate: () => void;
}) {
  return (
    <nav className="manager-dashboard__bottom-nav" aria-label="Navigation du manager">
      <a className="is-active" href="#manager-dashboard" onClick={onNavigate}>
        <Home size={18} aria-hidden="true" />
        <span>Accueil</span>
      </a>
      <a href="#manager-interventions" onClick={onNavigate}>
        <ClipboardList size={18} aria-hidden="true" />
        <span>Interv.</span>
      </a>
      <button
        className="manager-dashboard__bottom-add"
        type="button"
        aria-label="Créer un ordre de travail"
        onClick={onCreateOrder}
      >
        <Plus size={21} aria-hidden="true" />
      </button>
      <a href="#manager-users" onClick={onNavigate}>
        <UsersRound size={18} aria-hidden="true" />
        <span>Utilisateurs</span>
      </a>
      <a href="#manager-account" onClick={onNavigate}>
        <UserRound size={18} aria-hidden="true" />
        <span>Compte</span>
      </a>
    </nav>
  );
}

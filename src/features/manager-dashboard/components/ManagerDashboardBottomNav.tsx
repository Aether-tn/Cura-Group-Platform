import { Boxes, ClipboardList, Home, Plus, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ManagerDashboardBottomNav({
  onCreateOrder,
  onNavigate,
  activeSection,
}: {
  onCreateOrder: () => void;
  onNavigate: () => void;
  activeSection: 'overview' | 'interventions' | 'archives' | 'assets' | 'users' | 'account';
}) {
  return (
    <nav className="manager-dashboard__bottom-nav" aria-label="Navigation du manager">
      <Link
        className={activeSection === 'overview' ? 'is-active' : ''}
        to="/manager/dashboard"
        onClick={onNavigate}
      >
        <Home size={18} aria-hidden="true" />
        <span>Accueil</span>
      </Link>
      <Link
        className={activeSection === 'interventions' ? 'is-active' : ''}
        to="/manager/dashboard/interventions"
        onClick={onNavigate}
      >
        <ClipboardList size={18} aria-hidden="true" />
        <span>Interv.</span>
      </Link>
      <button
        className="manager-dashboard__bottom-add"
        type="button"
        aria-label="Créer un ordre de travail"
        onClick={onCreateOrder}
      >
        <Plus size={21} aria-hidden="true" />
      </button>
      <Link
        className={activeSection === 'assets' ? 'is-active' : ''}
        to="/manager/dashboard/assets"
        onClick={onNavigate}
      >
        <Boxes size={18} aria-hidden="true" />
        <span>Équip.</span>
      </Link>
      <Link
        className={activeSection === 'users' ? 'is-active' : ''}
        to="/manager/dashboard/users"
        onClick={onNavigate}
      >
        <UsersRound size={18} aria-hidden="true" />
        <span>Utilisateurs</span>
      </Link>
    </nav>
  );
}

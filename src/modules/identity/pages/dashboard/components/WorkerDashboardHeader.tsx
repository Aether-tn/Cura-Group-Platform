import { Bell, CalendarDays, ClipboardList, Home, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function WorkerDashboardHeader({
  service,
  workerId,
  isMenuOpen,
  onMenuToggle,
}: {
  service: string;
  workerId: string;
  isMenuOpen: boolean;
  onMenuToggle: () => void;
}) {
  return (
    <header className="worker-dashboard__header">
      <div className="worker-dashboard__brand">
        <button
          className="worker-dashboard__menu-button"
          type="button"
          aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={isMenuOpen}
          aria-controls="worker-menu"
          onClick={onMenuToggle}
        >
          {isMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
        <Link to="/" aria-label="CURA Groupe, accueil">
          <span>
            <strong>CURA</strong>
            <small>{service}</small>
          </span>
        </Link>
      </div>
      <nav className="worker-dashboard__desktop-nav" aria-label="Navigation principale">
        <a className="is-active" href="#worker-dashboard">
          <Home size={16} aria-hidden="true" />
          Accueil
        </a>
        <a href="#worker-tasks">
          <ClipboardList size={16} aria-hidden="true" />
          Interventions
        </a>
        <a href="#worker-planning">
          <CalendarDays size={16} aria-hidden="true" />
          Planning
        </a>
      </nav>
      <div className="worker-dashboard__header-actions">
        <span className="worker-dashboard__worker-id">{workerId}</span>
        <button type="button" className="worker-dashboard__icon-button" aria-label="Notifications">
          <Bell size={17} aria-hidden="true" />
          <span className="worker-dashboard__notification-dot" />
        </button>
      </div>
    </header>
  );
}

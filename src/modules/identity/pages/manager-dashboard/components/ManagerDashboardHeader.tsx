import { LogOut, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ManagerDashboardHeader({
  managerName,
  isMenuOpen,
  activeSection,
  onMenuToggle,
  onLogout,
}: {
  managerName: string;
  isMenuOpen: boolean;
  activeSection: 'overview' | 'interventions' | 'users' | 'account';
  onMenuToggle: () => void;
  onLogout: () => void;
}) {
  return (
    <>
      <header className="manager-dashboard__header">
        <div className="manager-dashboard__brand">
          <button
            type="button"
            className="manager-dashboard__menu-button"
            aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={isMenuOpen}
            aria-controls="manager-mobile-menu"
            onClick={onMenuToggle}
          >
            {isMenuOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
        <nav className="manager-dashboard__nav" aria-label="Navigation principale">
          <Link className={activeSection === 'overview' ? 'is-active' : ''} to="/manager/dashboard">
            Tableau de bord
          </Link>
          <Link
            className={activeSection === 'interventions' ? 'is-active' : ''}
            to="/manager/dashboard/interventions"
          >
            Interventions
          </Link>
          <Link
            className={activeSection === 'users' ? 'is-active' : ''}
            to="/manager/dashboard/users"
          >
            Utilisateurs
          </Link>
          <Link
            className={activeSection === 'account' ? 'is-active' : ''}
            to="/manager/dashboard/account"
          >
            Compte
          </Link>
        </nav>
        <div className="manager-dashboard__profile">
          <span className="manager-dashboard__avatar" aria-hidden="true">
            {managerName.slice(0, 2).toLocaleUpperCase('fr-FR')}
          </span>
          <span>
            <strong>{managerName}</strong>
            <small>Responsable</small>
          </span>
          <button type="button" aria-label="Déconnexion" onClick={onLogout}>
            <LogOut size={17} aria-hidden="true" />
          </button>
        </div>
      </header>

      {isMenuOpen && (
        <nav
          className="manager-dashboard__mobile-menu"
          id="manager-mobile-menu"
          aria-label="Menu de navigation"
        >
          <Link to="/manager/dashboard" onClick={onMenuToggle}>
            Tableau de bord
          </Link>
          <Link to="/manager/dashboard/interventions" onClick={onMenuToggle}>
            Interventions
          </Link>
          <Link to="/manager/dashboard/users" onClick={onMenuToggle}>
            Utilisateurs
          </Link>
          <Link to="/manager/dashboard/account" onClick={onMenuToggle}>
            Compte
          </Link>
          <button type="button" onClick={onLogout}>
            Déconnexion
          </button>
        </nav>
      )}
    </>
  );
}

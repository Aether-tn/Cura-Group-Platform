import { Archive, Boxes, Building2, LogOut, Menu, UsersRound, X } from 'lucide-react';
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
  activeSection: 'overview' | 'interventions' | 'archives' | 'assets' | 'users' | 'account';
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
            className={activeSection === 'assets' ? 'is-active' : ''}
            to="/manager/dashboard/assets"
          >
            <Boxes size={15} aria-hidden="true" />
            Équipements
          </Link>
          <Link
            className={activeSection === 'archives' ? 'is-active' : ''}
            to="/manager/dashboard/archives"
          >
            <Archive size={15} aria-hidden="true" />
            Archives
          </Link>
          <Link to="/properties">
            <Building2 size={15} aria-hidden="true" />
            Biens
          </Link>
          <Link to="/parties">
            <UsersRound size={15} aria-hidden="true" />
            Parties
          </Link>
          <Link
            className={activeSection === 'users' ? 'is-active' : ''}
            to="/manager/dashboard/users"
          >
            Utilisateurs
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
          <Link to="/manager/dashboard/assets" onClick={onMenuToggle}>
            Équipements
          </Link>
          <Link to="/manager/dashboard/archives" onClick={onMenuToggle}>
            Archives
          </Link>
          <Link to="/properties" onClick={onMenuToggle}>
            Biens
          </Link>
          <Link to="/parties" onClick={onMenuToggle}>
            Parties
          </Link>
          <Link to="/manager/dashboard/users" onClick={onMenuToggle}>
            Utilisateurs
          </Link>
          <button type="button" onClick={onLogout}>
            Déconnexion
          </button>
        </nav>
      )}
    </>
  );
}

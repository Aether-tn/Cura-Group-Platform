import { useState } from 'react';
import { CalendarDays, ClipboardList, Home, LogOut, Menu, Plus, UserRound, X } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import ManagerWorkOrdersPanel from './components/ManagerWorkOrdersPanel';
import './manager-dashboard.css';

function getManagerName(email: string | undefined): string {
  const localPart = email?.split('@', 1)[0]?.trim();
  if (!localPart) return 'Manager';

  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toLocaleUpperCase('fr-FR')}${part.slice(1)}`)
    .join(' ');
}

export default function ManagerDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const workerTypeCode = useAuthStore((state) => state.workerTypeCode);
  const logout = useAuthStore((state) => state.logout);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCreateOrderOpen, setIsCreateOrderOpen] = useState(false);

  if (!user || (user.workerType?.code ?? workerTypeCode) !== 'PROPERTY_MANAGER') {
    return <Navigate to="/dashboard" replace />;
  }

  const managerName = getManagerName(user.email);

  async function handleLogout() {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('identity.logout.error'));
    }
  }

  return (
    <div className="manager-dashboard">
      <header className="manager-dashboard__header">
        <div className="manager-dashboard__brand">
          <button
            type="button"
            className="manager-dashboard__menu-button"
            aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={isMenuOpen}
            aria-controls="manager-mobile-menu"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
        <nav className="manager-dashboard__nav" aria-label="Navigation principale">
          <a className="is-active" href="#manager-dashboard">
            Tableau de bord
          </a>
          <a href="#manager-interventions">Interventions</a>
          <a href="#manager-account">Compte</a>
        </nav>
        <div className="manager-dashboard__profile">
          <span className="manager-dashboard__avatar" aria-hidden="true">
            {managerName.slice(0, 2).toLocaleUpperCase('fr-FR')}
          </span>
          <span>
            <strong>{managerName}</strong>
            <small>Responsable</small>
          </span>
          <button type="button" aria-label="Déconnexion" onClick={() => void handleLogout()}>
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
          <a href="#manager-dashboard" onClick={() => setIsMenuOpen(false)}>
            Tableau de bord
          </a>
          <a href="#manager-interventions" onClick={() => setIsMenuOpen(false)}>
            Interventions
          </a>
          <a href="#manager-account" onClick={() => setIsMenuOpen(false)}>
            Compte
          </a>
          <button type="button" onClick={() => void handleLogout()}>
            Déconnexion
          </button>
        </nav>
      )}

      <main className="manager-dashboard__content" id="manager-dashboard">
        <div className="manager-dashboard__welcome">
          <div>
            <span className="manager-dashboard__eyebrow">Vue d’ensemble</span>
            <h1>Bonjour, {managerName}</h1>
            <p>Organisez les interventions et suivez leur avancement.</p>
          </div>
          <span className="manager-dashboard__date">
            <CalendarDays size={15} aria-hidden="true" />
            {new Intl.DateTimeFormat('fr-FR', {
              weekday: 'long',
              day: '2-digit',
              month: 'long',
            }).format(new Date())}
          </span>
        </div>

        <ManagerWorkOrdersPanel
          isCreateOpen={isCreateOrderOpen}
          onCreateOpenChange={setIsCreateOrderOpen}
        />

        <section className="manager-dashboard__panel" id="manager-account">
          <div className="manager-dashboard__section-heading">
            <div>
              <span className="manager-dashboard__eyebrow">Votre espace</span>
              <h2>Compte</h2>
            </div>
            <UserRound size={19} aria-hidden="true" />
          </div>
          <div className="manager-dashboard__account">
            <span className="manager-dashboard__avatar" aria-hidden="true">
              {managerName.slice(0, 2).toLocaleUpperCase('fr-FR')}
            </span>
            <span>
              <strong>{managerName}</strong>
              <small>{user.email}</small>
            </span>
          </div>
        </section>
      </main>

      <nav className="manager-dashboard__bottom-nav" aria-label="Navigation du manager">
        <a className="is-active" href="#manager-dashboard" onClick={() => setIsMenuOpen(false)}>
          <Home size={18} aria-hidden="true" />
          <span>Accueil</span>
        </a>
        <a href="#manager-interventions" onClick={() => setIsMenuOpen(false)}>
          <ClipboardList size={18} aria-hidden="true" />
          <span>Interv.</span>
        </a>
        <button
          className="manager-dashboard__bottom-add"
          type="button"
          aria-label="Créer un ordre de travail"
          onClick={() => setIsCreateOrderOpen(true)}
        >
          <Plus size={21} aria-hidden="true" />
        </button>
        <a href="#manager-account" onClick={() => setIsMenuOpen(false)}>
          <UserRound size={18} aria-hidden="true" />
          <span>Compte</span>
        </a>
      </nav>
    </div>
  );
}

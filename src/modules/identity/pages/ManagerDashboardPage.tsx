import { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  FileText,
  Home,
  LogOut,
  Menu,
  Plus,
  Receipt,
  Users,
  UserRound,
  X,
} from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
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
  const logout = useAuthStore((state) => state.logout);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (user?.workerType?.code !== 'PROPERTY_MANAGER') {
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
          <a href="#manager-team">Équipe</a>
          <a href="#manager-invoices">Factures</a>
          <a href="#manager-account">Compte</a>
        </nav>
        <div className="manager-dashboard__profile">
          <span className="manager-dashboard__manager-id">MGR-01</span>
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
          <a href="#manager-team" onClick={() => setIsMenuOpen(false)}>
            Équipe
          </a>
          <a href="#manager-invoices" onClick={() => setIsMenuOpen(false)}>
            Factures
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
            <p>Voici l’activité de vos équipes aujourd’hui.</p>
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

        <section className="manager-dashboard__stats" aria-label="Statistiques">
          <article>
            <span className="manager-dashboard__stat-icon manager-dashboard__stat-icon--green">
              <ClipboardList size={18} />
            </span>
            <span>
              <strong>8</strong>
              <small>Interventions aujourd’hui</small>
            </span>
          </article>
          <article>
            <span className="manager-dashboard__stat-icon manager-dashboard__stat-icon--blue">
              <Users size={18} />
            </span>
            <span>
              <strong>12</strong>
              <small>Collaborateurs assignés</small>
            </span>
          </article>
          <article>
            <span className="manager-dashboard__stat-icon manager-dashboard__stat-icon--orange">
              <CircleAlert size={18} />
            </span>
            <span>
              <strong>5</strong>
              <small>En cours</small>
            </span>
          </article>
          <article>
            <span className="manager-dashboard__stat-icon manager-dashboard__stat-icon--purple">
              <Check size={18} />
            </span>
            <span>
              <strong>3</strong>
              <small>Terminées</small>
            </span>
          </article>
        </section>

        <section className="manager-dashboard__panel" id="manager-interventions">
          <div className="manager-dashboard__section-heading">
            <div>
              <span className="manager-dashboard__eyebrow">Suivi opérationnel</span>
              <h2>Interventions du jour</h2>
            </div>
            <a href="#manager-interventions">
              Voir tout <ChevronRight size={15} />
            </a>
          </div>
          <div className="manager-dashboard__interventions">
            <ManagerIntervention
              color="green"
              title="Taille des haies"
              worker="Jardinier"
              time="10:00"
              status="En cours"
            />
            <ManagerIntervention
              color="blue"
              title="Entretien piscine"
              worker="Pisciniste"
              time="14:00"
              status="À faire"
            />
            <ManagerIntervention
              color="grey"
              title="Nettoyage résidence"
              worker="Agent de nettoyage"
              time="14:00"
              status="À faire"
            />
          </div>
        </section>

        <section className="manager-dashboard__panel" id="manager-team">
          <div className="manager-dashboard__section-heading">
            <div>
              <span className="manager-dashboard__eyebrow">Vos équipes</span>
              <h2>Activité par service</h2>
            </div>
          </div>
          <div className="manager-dashboard__services">
            <ManagerService color="green" name="Jardinage" count="3 collaborateurs" />
            <ManagerService color="blue" name="Piscine" count="4 collaborateurs" />
            <ManagerService color="grey" name="Nettoyage" count="5 collaborateurs" />
          </div>
        </section>

        <section className="manager-dashboard__panel" id="manager-invoices">
          <div className="manager-dashboard__section-heading">
            <div>
              <span className="manager-dashboard__eyebrow">Suivi financier</span>
              <h2>Factures</h2>
            </div>
            <Receipt size={19} aria-hidden="true" />
          </div>
          <p className="manager-dashboard__empty-state">Aucune facture récente à afficher.</p>
        </section>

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
          aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={isMenuOpen}
          aria-controls="manager-mobile-menu"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X size={21} aria-hidden="true" /> : <Plus size={21} aria-hidden="true" />}
        </button>
        <a href="#manager-invoices" onClick={() => setIsMenuOpen(false)}>
          <FileText size={18} aria-hidden="true" />
          <span>Factures</span>
        </a>
        <a href="#manager-account" onClick={() => setIsMenuOpen(false)}>
          <UserRound size={18} aria-hidden="true" />
          <span>Compte</span>
        </a>
      </nav>
    </div>
  );
}

function ManagerIntervention({
  color,
  title,
  worker,
  time,
  status,
}: {
  color: 'green' | 'blue' | 'grey';
  title: string;
  worker: string;
  time: string;
  status: string;
}) {
  return (
    <article
      className={`manager-dashboard__intervention manager-dashboard__intervention--${color}`}
    >
      <span className="manager-dashboard__service-dot" aria-hidden="true" />
      <span className="manager-dashboard__intervention-copy">
        <strong>{title}</strong>
        <small>
          {worker} · Aujourd’hui à {time}
        </small>
      </span>
      <span className="manager-dashboard__status">{status}</span>
      <ChevronRight size={17} aria-hidden="true" />
    </article>
  );
}

function ManagerService({
  color,
  name,
  count,
}: {
  color: 'green' | 'blue' | 'grey';
  name: string;
  count: string;
}) {
  return (
    <article className={`manager-dashboard__service manager-dashboard__service--${color}`}>
      <span className="manager-dashboard__service-bar" aria-hidden="true" />
      <span>
        <strong>{name}</strong>
        <small>{count}</small>
      </span>
      <ArrowRight size={17} aria-hidden="true" />
    </article>
  );
}

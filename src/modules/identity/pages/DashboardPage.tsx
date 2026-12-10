import { useCallback, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  Clock3,
  CreditCard,
  FileSignature,
  Home,
  History,
  Leaf,
  LogOut,
  Menu,
  MapPin,
  Moon,
  Receipt,
  Settings,
  X,
  Sparkles,
  Sun,
  UserRound,
  Users,
  Wrench,
  Waves,
} from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { getWorkerDashboardCode } from '@/utils/workerDashboard';
import AdminDashboardPage from './AdminDashboardPage';
import WorkerInterventionWorkflow from './WorkerInterventionWorkflow';
import './worker-dashboard.css';

const workerDashboards = {
  GARDEN_WORKER: {
    className: 'garden',
    workerId: 'WRK-02',
    service: 'Jardinage',
    title: 'Entretien des espaces verts',
    address: 'Villa Boumoussa',
    time: 'Aujourd’hui 10:00',
    image: '/jardinage-login.png',
    current: 'Taille des haies',
    tasks: [
      { title: 'Taille des haies', time: '09:00', status: 'En cours' },
      { title: 'Entretien du jardin', time: '11:30', status: 'À faire' },
      { title: 'Arrosage des espaces verts', time: '15:00', status: 'Terminée' },
    ],
  },
  POOL_WORKER: {
    className: 'pool',
    workerId: 'WRK-03',
    service: 'Piscine',
    title: 'Entretien piscine',
    address: 'Villa Boumoussa',
    time: 'Aujourd’hui 14:00',
    image: '/piscine-login.jpg',
    current: 'Nettoyage du bassin',
    tasks: [
      { title: 'Nettoyage intérieur', time: '09:00', status: 'Terminée' },
      { title: 'Entretien piscine', time: '11:30', status: 'En cours' },
      { title: 'Inspection climatisation', time: '15:00', status: 'À faire' },
    ],
  },
  CLEANING_WORKER: {
    className: 'cleaning',
    workerId: 'WRK-04',
    service: 'Nettoyage',
    title: 'Nettoyage de la résidence',
    address: 'Villa Boumoussa',
    time: 'Aujourd’hui 14:00',
    image: '/nettoyage-login.png',
    current: 'Nettoyage des vitres',
    tasks: [
      { title: 'Nettoyage des vitres', time: '09:00', status: 'Terminée' },
      { title: 'Nettoyage de la résidence', time: '11:30', status: 'En cours' },
      { title: 'Nettoyage des parties communes', time: '15:00', status: 'À faire' },
    ],
  },
} as const;

function getWorkerDisplayName(email: string | undefined): string {
  const localPart = email?.split('@', 1)[0]?.trim();
  if (!localPart) return 'Travailleur';

  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toLocaleUpperCase('fr-FR')}${part.slice(1)}`)
    .join(' ');
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const workerTypeCode = useAuthStore((state) => state.workerTypeCode);
  const serviceCodes = useAuthStore((state) => state.serviceCodes);
  const logout = useAuthStore((state) => state.logout);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [workflowStep, setWorkflowStep] = useState<number | null>(null);
  const workflowTriggerRef = useRef<HTMLButtonElement>(null);
  const closeWorkflow = useCallback(() => setWorkflowStep(null), []);
  const location = useLocation();
  const navigate = useNavigate();
  const workerType = user?.workerType?.code ?? workerTypeCode;

  if (workerType === 'PROPERTY_MANAGER') {
    return <Navigate to="/manager/dashboard" replace />;
  }

  if (workerType === 'ADMINISTRATOR') {
    return <AdminDashboardPage />;
  }

  const dashboardCode = getWorkerDashboardCode(workerType, serviceCodes);
  if (!dashboardCode) {
    return <h1 className="text-2xl font-semibold">{t('identity.dashboard.title')}</h1>;
  }

  const dashboard = workerDashboards[dashboardCode];
  const date = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  }).format(new Date());
  const ServiceIcon =
    dashboardCode === 'POOL_WORKER' ? Waves : dashboardCode === 'CLEANING_WORKER' ? Sparkles : Leaf;
  const menuItems = [
    { label: 'Tableau de bord', href: '#worker-dashboard', Icon: Home },
    { label: 'Utilisateurs', Icon: Users },
    { label: 'Biens', href: '/properties', Icon: Building2 },
    { label: 'Services', href: '/services', Icon: BriefcaseBusiness },
    { label: 'Devis', Icon: FileSignature },
    { label: 'Contrats', Icon: FileSignature },
    { label: 'Interventions', href: '#worker-tasks', Icon: ClipboardList },
    { label: 'Équipements', Icon: Wrench },
    { label: 'Maintenance', Icon: History },
    { label: 'Factures', Icon: Receipt },
    { label: 'Paiements', Icon: CreditCard },
    { label: 'Documents', Icon: ClipboardList },
    { label: 'Historique', href: '#worker-planning', Icon: History },
    { label: 'Paramètres', href: '/profile', Icon: Settings },
  ];
  const initials = user?.email?.slice(0, 2).toLocaleUpperCase('fr-FR') || 'CU';
  const workerDisplayName = getWorkerDisplayName(user?.email);

  async function handleLogout() {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('identity.logout.error'));
    }
  }

  return (
    <div
      className={`worker-dashboard worker-dashboard--${dashboard.className}${isDarkMode ? ' worker-dashboard--dark' : ''}`}
      id="worker-dashboard"
    >
      <div className="worker-dashboard__shell">
        {workflowStep !== null && (
          <WorkerInterventionWorkflow
            step={workflowStep}
            onClose={closeWorkflow}
            onStepChange={setWorkflowStep}
            triggerRef={workflowTriggerRef}
          />
        )}
        <header className="worker-dashboard__header">
          <div className="worker-dashboard__brand">
            <button
              className="worker-dashboard__menu-button"
              type="button"
              aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={isMenuOpen}
              aria-controls="worker-menu"
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              {isMenuOpen ? (
                <X size={20} aria-hidden="true" />
              ) : (
                <Menu size={20} aria-hidden="true" />
              )}
            </button>
            <Link to="/" aria-label="CURA Groupe, accueil">
              <span>
                <strong>CURA</strong>
                <small>{dashboard.service}</small>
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
            <span className="worker-dashboard__worker-id">{dashboard.workerId}</span>
            <button
              type="button"
              className="worker-dashboard__icon-button"
              aria-label="Notifications"
            >
              <Bell size={17} aria-hidden="true" />
              <span className="worker-dashboard__notification-dot" />
            </button>
          </div>
        </header>

        {isMenuOpen && (
          <>
            <button
              className="worker-dashboard__menu-backdrop"
              type="button"
              aria-label="Fermer le menu"
              onClick={() => setIsMenuOpen(false)}
            />
            <aside
              className="worker-dashboard__menu"
              id="worker-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu de navigation"
            >
              <div className="worker-dashboard__menu-heading">
                <span className="worker-dashboard__menu-profile">
                  <span className="worker-dashboard__menu-avatar" aria-hidden="true">
                    {initials}
                  </span>
                  <span className="worker-dashboard__menu-identity">
                    <strong>{user?.email}</strong>
                    <small>
                      {dashboard.service} · {dashboard.workerId}
                    </small>
                  </span>
                </span>
                <button
                  type="button"
                  aria-label="Fermer le menu"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <X size={19} aria-hidden="true" />
                </button>
              </div>
              <nav className="worker-dashboard__menu-nav" aria-label="Navigation principale">
                {menuItems.map(({ label, href, Icon }) => {
                  const isActive = href?.startsWith('#')
                    ? location.hash === href ||
                      (href === '#worker-dashboard' &&
                        location.pathname === '/dashboard' &&
                        !location.hash)
                    : href !== undefined && location.pathname === href;
                  const className = isActive ? 'is-active' : undefined;
                  const content = (
                    <>
                      <Icon size={17} aria-hidden="true" />
                      <span>{label}</span>
                    </>
                  );

                  if (!href) {
                    return (
                      <button
                        key={label}
                        className="worker-dashboard__menu-link"
                        type="button"
                        onClick={() => toast.info(`${label} n’est pas encore disponible.`)}
                      >
                        {content}
                      </button>
                    );
                  }

                  return href.startsWith('#') ? (
                    <a
                      key={label}
                      className={className}
                      href={href}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {content}
                    </a>
                  ) : (
                    <Link
                      key={label}
                      className={className}
                      to={href}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {content}
                    </Link>
                  );
                })}
              </nav>
              <footer className="worker-dashboard__menu-footer">
                <button type="button" onClick={() => void handleLogout()}>
                  <LogOut size={17} aria-hidden="true" />
                  <span>Déconnexion</span>
                </button>
                <button
                  type="button"
                  className="worker-dashboard__theme-toggle"
                  role="switch"
                  aria-checked={isDarkMode}
                  onClick={() => setIsDarkMode((dark) => !dark)}
                >
                  {isDarkMode ? (
                    <Sun size={17} aria-hidden="true" />
                  ) : (
                    <Moon size={17} aria-hidden="true" />
                  )}
                  <span>Mode sombre</span>
                  <span className="worker-dashboard__switch" aria-hidden="true">
                    <i />
                  </span>
                </button>
              </footer>
            </aside>
          </>
        )}

        <main className="worker-dashboard__content">
          <div className="worker-dashboard__welcome">
            <div>
              <span className="worker-dashboard__welcome-kicker">Votre espace de travail</span>
              <h1>Bonjour, {workerDisplayName}</h1>
              <p>Voici le programme de vos interventions du jour.</p>
            </div>
            <span className="worker-dashboard__availability">
              <i aria-hidden="true" /> Disponible
            </span>
          </div>

          <div className="worker-dashboard__dayline">
            <span>
              <CalendarDays size={13} aria-hidden="true" />
              {date}
            </span>
            <span className="worker-dashboard__weather">
              ☀ <strong>28°C</strong> Ensoleillé
            </span>
          </div>

          <section
            className="worker-dashboard__hero"
            aria-labelledby="worker-current-title"
            style={{ backgroundImage: `url("${dashboard.image}")` }}
          >
            <div className="worker-dashboard__hero-top">
              <span className="worker-dashboard__eyebrow">
                <ServiceIcon size={14} aria-hidden="true" />
                Intervention en cours
              </span>
              <span className="worker-dashboard__status">
                <i aria-hidden="true" /> Priorité haute
              </span>
            </div>
            <div className="worker-dashboard__hero-copy">
              <h2 id="worker-current-title">{dashboard.title}</h2>
              <p>
                <MapPin size={13} aria-hidden="true" />
                {dashboard.address}
              </p>
              <p>
                <Clock3 size={13} aria-hidden="true" />
                {dashboard.time}
              </p>
            </div>
            <div className="worker-dashboard__hero-footer">
              <div className="worker-dashboard__progress">
                <span>{dashboard.current}</span>
                <span>2 sur 5 étapes</span>
                <i aria-hidden="true">
                  <b />
                </i>
              </div>
              <a className="worker-dashboard__continue" href="#worker-tasks">
                Continuer <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </section>

          <section className="worker-dashboard__stats" aria-labelledby="worker-stats-title">
            <h2 id="worker-stats-title">Votre journée</h2>
            <div className="worker-dashboard__stat-grid">
              <div className="worker-dashboard__stat worker-dashboard__stat--todo">
                <span className="worker-dashboard__stat-icon">
                  <ClipboardList size={17} />
                </span>
                <strong>3</strong>
                <span>À faire</span>
              </div>
              <div className="worker-dashboard__stat worker-dashboard__stat--progress">
                <span className="worker-dashboard__stat-icon">
                  <Clock3 size={17} />
                </span>
                <strong>1</strong>
                <span>En cours</span>
              </div>
              <div className="worker-dashboard__stat worker-dashboard__stat--done">
                <span className="worker-dashboard__stat-icon">
                  <Check size={17} />
                </span>
                <strong>5</strong>
                <span>Terminées</span>
              </div>
            </div>
          </section>

          <section
            className="worker-dashboard__card worker-dashboard__tasks"
            id="worker-tasks"
            aria-labelledby="worker-tasks-title"
          >
            <div className="worker-dashboard__section-heading">
              <div>
                <span className="worker-dashboard__section-kicker">Votre planning</span>
                <h2 id="worker-tasks-title">Mes interventions</h2>
              </div>
              <a href="#worker-planning">
                Voir tout <ChevronRight size={15} />
              </a>
            </div>
            <ul className="worker-dashboard__task-list">
              {dashboard.tasks.map((task) => (
                <li key={task.title}>
                  <span className="worker-dashboard__task-time">{task.time}</span>
                  <span
                    className={`worker-dashboard__task-marker worker-dashboard__task-marker--${task.status === 'Terminée' ? 'done' : task.status === 'En cours' ? 'progress' : 'todo'}`}
                    aria-hidden="true"
                  />
                  <span className="worker-dashboard__task-copy">
                    <strong>{task.title}</strong>
                  </span>
                  <span
                    className={`worker-dashboard__task-status worker-dashboard__task-status--${
                      task.status === 'Terminée'
                        ? 'done'
                        : task.status === 'En cours'
                          ? 'progress'
                          : 'todo'
                    }`}
                  >
                    {task.status}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section
            className="worker-dashboard__card worker-dashboard__activity"
            id="worker-planning"
            aria-labelledby="worker-activity-title"
          >
            <div className="worker-dashboard__section-heading">
              <div>
                <span className="worker-dashboard__section-kicker">Suivi</span>
                <h2 id="worker-activity-title">Activité récente</h2>
              </div>
              <span className="worker-dashboard__activity-count">Aujourd’hui</span>
            </div>
            <ul className="worker-dashboard__activity-list">
              <li>
                <span className="worker-dashboard__activity-icon">
                  <Camera size={13} />
                </span>
                <span>
                  <strong>Preuve ajoutée</strong>
                  <small>{dashboard.current}</small>
                </span>
                <time>13:02</time>
              </li>
              <li>
                <span className="worker-dashboard__activity-icon">
                  <Check size={13} />
                </span>
                <span>
                  <strong>Tâche terminée</strong>
                  <small>{dashboard.tasks[0].title}</small>
                </span>
                <time>13:10</time>
              </li>
              <li>
                <span className="worker-dashboard__activity-icon">
                  <ServiceIcon size={13} />
                </span>
                <span>
                  <strong>Intervention démarrée</strong>
                  <small>{dashboard.service}</small>
                </span>
                <time>12:00</time>
              </li>
            </ul>
          </section>

          <section
            className="worker-dashboard__quick-actions"
            aria-labelledby="worker-actions-title"
          >
            <div>
              <span className="worker-dashboard__section-kicker">Besoin d’agir ?</span>
              <h2 id="worker-actions-title">Actions rapides</h2>
            </div>
            <a className="worker-dashboard__report" href="#worker-help">
              <CircleAlert size={14} aria-hidden="true" />
              Signaler un problème
            </a>
            <a className="worker-dashboard__proof" href="#worker-tasks">
              <Camera size={14} aria-hidden="true" />
              Ajouter une preuve
            </a>
          </section>

          <section
            className="worker-dashboard__help"
            id="worker-help"
            aria-labelledby="worker-help-title"
          >
            <div>
              <span className="worker-dashboard__help-icon">
                <CircleAlert size={17} />
              </span>
              <h2 id="worker-help-title">Besoin d’aide ?</h2>
              <p>En cas de problème ou d’urgence, contactez votre responsable.</p>
            </div>
            <Link to="/profile">
              Contacter <ArrowRight size={14} />
            </Link>
          </section>
        </main>

        <nav className="worker-dashboard__bottom-nav" aria-label="Navigation principale">
          <a className="is-active" href="#worker-dashboard">
            <Home size={17} aria-hidden="true" />
            <span>Accueil</span>
          </a>
          <button
            className="worker-dashboard__bottom-nav-interventions"
            type="button"
            aria-label="Ouvrir les interventions"
            onClick={() => {
              setIsMenuOpen(false);
              setWorkflowStep(0);
            }}
          >
            <ClipboardList size={17} aria-hidden="true" />
            <span>Interv.</span>
          </button>
          <button
            ref={workflowTriggerRef}
            className="worker-dashboard__bottom-camera"
            type="button"
            aria-label="Ajouter une preuve avec la caméra"
            aria-expanded={workflowStep !== null}
            aria-controls="worker-flow-dialog"
            onClick={() => {
              setIsMenuOpen(false);
              setWorkflowStep(2);
            }}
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
      </div>
    </div>
  );
}

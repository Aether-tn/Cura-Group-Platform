import {
  BriefcaseBusiness,
  Building2,
  CreditCard,
  FileSignature,
  History,
  Home,
  LogOut,
  Moon,
  Receipt,
  Settings,
  Sun,
  Users,
  Wrench,
  ClipboardList,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { toast } from 'sonner';

const menuItems: Array<{ label: string; href?: string; Icon: LucideIcon }> = [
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

export default function WorkerDashboardMenu({
  email,
  service,
  workerId,
  initials,
  isDarkMode,
  onDarkModeToggle,
  onLogout,
  onClose,
}: {
  email?: string;
  service: string;
  workerId: string;
  initials: string;
  isDarkMode: boolean;
  onDarkModeToggle: () => void;
  onLogout: () => void;
  onClose: () => void;
}) {
  const location = useLocation();

  return (
    <>
      <button
        className="worker-dashboard__menu-backdrop"
        type="button"
        aria-label="Fermer le menu"
        onClick={onClose}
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
              <strong>{email}</strong>
              <small>
                {service} · {workerId}
              </small>
            </span>
          </span>
          <button type="button" aria-label="Fermer le menu" onClick={onClose}>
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
              <a key={label} className={className} href={href} onClick={onClose}>
                {content}
              </a>
            ) : (
              <Link key={label} className={className} to={href} onClick={onClose}>
                {content}
              </Link>
            );
          })}
        </nav>
        <footer className="worker-dashboard__menu-footer">
          <button type="button" onClick={onLogout}>
            <LogOut size={17} aria-hidden="true" />
            <span>Déconnexion</span>
          </button>
          <button
            type="button"
            className="worker-dashboard__theme-toggle"
            role="switch"
            aria-checked={isDarkMode}
            onClick={onDarkModeToggle}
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
  );
}

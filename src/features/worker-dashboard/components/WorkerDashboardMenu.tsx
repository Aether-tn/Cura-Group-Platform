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
import { cn } from '@/utils/cn';
import { Button, buttonVariants } from '@/components/ui/button';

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
  displayName,
  service,
  workerId,
  initials,
  isDarkMode,
  isOpen,
  onDarkModeToggle,
  onLogout,
  onClose,
}: {
  email?: string;
  displayName: string;
  service: string;
  workerId: string;
  initials: string;
  isDarkMode: boolean;
  isOpen: boolean;
  onDarkModeToggle: () => void;
  onLogout: () => void;
  onClose: () => void;
}) {
  const location = useLocation();

  return (
    <>
      {isOpen ? (
        <Button
          variant="plain"
          className="fixed inset-0 z-[29] hidden cursor-default border-0 bg-[rgb(20_30_25_/_40%)] max-[899px]:block"
          type="button"
          aria-label="Fermer le menu"
          onClick={onClose}
        />
      ) : null}
      <aside
        className={cn(
          'sticky top-0 z-30 flex h-svh w-[248px] shrink-0 flex-col overflow-hidden border-r border-[var(--worker-line)] bg-[var(--worker-surface)] dark:bg-[#1d2822] dark:text-[var(--worker-ink)]',
          'max-[899px]:fixed max-[899px]:inset-y-0 max-[899px]:left-0 max-[899px]:w-[min(84vw,320px)] max-[899px]:shadow-[14px_0_40px_rgb(16_32_23_/_18%)]',
          isOpen ? 'max-[899px]:flex' : 'max-[899px]:hidden'
        )}
        id="worker-menu"
        role={isOpen ? 'dialog' : undefined}
        aria-modal={isOpen ? true : undefined}
        aria-label="Menu de navigation"
      >
        <div className="flex min-h-[78px] items-center justify-between gap-[11px] border-b border-[var(--worker-line)] px-5 py-3.5">
          <Link
            to="/"
            aria-label="CURA Groupe, accueil"
            className="flex min-w-0 items-center gap-[11px] text-inherit no-underline"
          >
            <img src="/cura-mark.png" alt="" className="h-9 w-9 object-contain" />
            <span className="grid min-w-0 gap-[3px]">
              <strong className="text-[13px] tracking-[0.18em]">CURA</strong>
              <small className="text-[9px] tracking-[0.16em] text-[var(--worker-muted)] uppercase">
                {service}
              </small>
            </span>
          </Link>
          <Button
            type="button"
            aria-label="Fermer le menu"
            onClick={onClose}
            variant="icon" className="hidden max-[899px]:grid"
          >
            <X size={19} aria-hidden="true" />
          </Button>
        </div>
        <nav
          className="grid flex-1 content-start gap-[5px] overflow-y-auto px-3 py-[18px]"
          aria-label="Navigation principale"
        >
          {menuItems.map(({ label, href, Icon }) => {
            const isActive = href?.startsWith('#')
              ? location.hash === href ||
                (href === '#worker-dashboard' &&
                  location.pathname === '/dashboard' &&
                  !location.hash)
              : href !== undefined && location.pathname === href;
            const className = buttonVariants({
              variant: 'nav',
              className: 'no-underline',
            });
            const content = (
              <>
                <Icon size={18} aria-hidden="true" className="shrink-0 text-current" />
                <span>{label}</span>
              </>
            );

            if (!href) {
              return (
                <Button
                  key={label}
                  variant="nav"
                  className={isActive ? 'bg-muted text-foreground' : undefined}
                  type="button"
                  onClick={() => toast.info(`${label} n’est pas encore disponible.`)}
                >
                  {content}
                </Button>
              );
            }

            return href.startsWith('#') ? (
              <a
                key={label}
                className={className}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                onClick={onClose}
              >
                {content}
              </a>
            ) : (
              <Link
                key={label}
                className={className}
                to={href}
                aria-current={isActive ? 'page' : undefined}
                onClick={onClose}
              >
                {content}
              </Link>
            );
          })}
        </nav>
        <footer className="mt-auto grid gap-[9px] border-t border-[var(--worker-line)] px-3 pt-3.5 pb-[18px]">
          <div className="flex min-w-0 items-center gap-[9px] px-1 py-[5px]">
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--worker-tint)] text-[10px] font-bold text-[var(--worker-accent-dark)]"
            >
              {initials}
            </span>
            <span className="grid min-w-0 gap-[3px]">
              <strong className="overflow-hidden text-[11px] text-ellipsis whitespace-nowrap">
                {displayName}
              </strong>
              <small className="overflow-hidden text-[9px] text-ellipsis whitespace-nowrap text-[var(--worker-muted)]">
                {email} · {workerId}
              </small>
            </span>
          </div>
          <Button
            type="button"
            onClick={onLogout}
            variant="nav" className="text-[#a63e38]"
          >
            <LogOut size={17} aria-hidden="true" />
            <span>Déconnexion</span>
          </Button>
          <Button
            type="button"
            role="switch"
            aria-checked={isDarkMode}
            onClick={onDarkModeToggle}
            variant="nav"
          >
            {isDarkMode ? (
              <Sun size={17} aria-hidden="true" />
            ) : (
              <Moon size={17} aria-hidden="true" />
            )}
            <span className="flex-1">Mode sombre</span>
            <span
              className={cn(
                'flex h-5 w-[34px] items-center rounded-full bg-[#c9d0cc] p-0.5 transition-[background] duration-150',
                isDarkMode && 'bg-[var(--worker-accent)]'
              )}
              aria-hidden="true"
            >
              <i
                className={cn(
                  'block h-4 w-4 rounded-full bg-[var(--worker-surface)] shadow-[0_1px_3px_rgb(0_0_0_/_20%)] transition-transform duration-150',
                  isDarkMode && 'translate-x-[14px]'
                )}
              />
            </span>
          </Button>
        </footer>
      </aside>
    </>
  );
}

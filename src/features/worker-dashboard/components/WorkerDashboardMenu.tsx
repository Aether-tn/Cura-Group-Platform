import { BriefcaseIcon, PropertyIcon, DocumentIcon, HistoryIcon, HomeIcon, LogoutIcon, MoonIcon, SettingsIcon, SunIcon, CloseIcon, CalendarIcon, AlertIcon } from '@/components/ui/icons';
import type { UiIcon } from '@/components/ui/icons';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { Button, buttonVariants } from '@/components/ui/button';
import { workerPaths } from '../workerPaths';
import { publicAsset } from '@/lib/publicAsset';

const menuItems: Array<{ label: string; href: string; Icon: UiIcon }> = [
  { label: 'Tableau de bord', href: workerPaths.home, Icon: HomeIcon },
  { label: 'Interventions', href: workerPaths.interventions, Icon: DocumentIcon },
  { label: 'Planning', href: workerPaths.planning, Icon: CalendarIcon },
  { label: 'Biens', href: workerPaths.properties, Icon: PropertyIcon },
  { label: 'Service', href: workerPaths.service, Icon: BriefcaseIcon },
  { label: 'Historique', href: workerPaths.history, Icon: HistoryIcon },
  { label: 'Problèmes', href: workerPaths.issues, Icon: AlertIcon },
  { label: 'Compte', href: workerPaths.account, Icon: SettingsIcon },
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
            to={workerPaths.home}
            aria-label="CURA Groupe, accueil"
            className="flex min-w-0 items-center gap-[11px] text-inherit no-underline"
          >
            <img src={publicAsset('cura-mark.png')} alt="" className="h-9 w-9 object-contain" />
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
            <CloseIcon size={19} aria-hidden="true" />
          </Button>
        </div>
        <nav
          className="grid flex-1 content-start gap-[5px] overflow-y-auto px-3 py-[18px]"
          aria-label="Navigation principale"
        >
          {menuItems.map(({ label, href, Icon }) => {
            const isActive =
              href === workerPaths.home
                ? location.pathname === workerPaths.home
                : location.pathname === href;
            const className = buttonVariants({
              variant: 'nav',
              className: cn('no-underline', isActive && 'bg-muted text-foreground'),
            });

            return (
              <Link
                key={label}
                className={className}
                to={href}
                aria-current={isActive ? 'page' : undefined}
                onClick={onClose}
              >
                <Icon size={18} aria-hidden="true" className="shrink-0 text-current" />
                <span>{label}</span>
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
            variant="nav" className="text-[#dc2626]"
          >
            <LogoutIcon size={17} aria-hidden="true" />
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
              <SunIcon size={17} aria-hidden="true" />
            ) : (
              <MoonIcon size={17} aria-hidden="true" />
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

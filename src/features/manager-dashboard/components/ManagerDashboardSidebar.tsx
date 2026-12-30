import { ArchiveIcon, EquipmentIcon, PropertyIcon, DocumentIcon, HomeIcon, LogoutIcon, MoonIcon, SunIcon, TeamIcon, CloseIcon, PaymentIcon } from '@/components/ui/icons';
import type { UiIcon } from '@/components/ui/icons';
import { Link } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cn';
import { Button, buttonVariants } from '@/components/ui/button';
import { publicAsset } from '@/lib/publicAsset';

export type ManagerSection =
  | 'overview'
  | 'interventions'
  | 'archives'
  | 'assets'
  | 'properties'
  | 'contracts'
  | 'parties'
  | 'users'
  | 'account';

const menuItems: Array<{ id: ManagerSection; label: string; href: string; Icon: UiIcon }> = [
  { id: 'overview', label: 'Tableau de bord', href: '/manager/dashboard', Icon: HomeIcon },
  {
    id: 'interventions',
    label: 'Interventions',
    href: '/manager/dashboard/interventions',
    Icon: DocumentIcon,
  },
  { id: 'assets', label: 'Équipements', href: '/manager/dashboard/assets', Icon: EquipmentIcon },
  { id: 'archives', label: 'Archives', href: '/manager/dashboard/archives', Icon: ArchiveIcon },
  { id: 'properties', label: 'Biens', href: '/manager/dashboard/properties', Icon: PropertyIcon },
  { id: 'contracts', label: 'Contrats', href: '/manager/dashboard/contracts', Icon: PaymentIcon },
  { id: 'parties', label: 'Parties', href: '/manager/dashboard/parties', Icon: TeamIcon },
  { id: 'users', label: 'Utilisateurs', href: '/manager/dashboard/users', Icon: TeamIcon },
];

export default function ManagerDashboardSidebar({
  managerName,
  email,
  activeSection,
  isOpen,
  onClose,
  onLogout,
}: {
  managerName: string;
  email?: string;
  activeSection: ManagerSection;
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}) {
  const { isDarkMode, toggleTheme } = useTheme();
  const initials = managerName.slice(0, 2).toLocaleUpperCase('fr-FR');

  return (
    <>
      {isOpen ? (
        <Button
          variant="plain"
          className="fixed inset-0 z-[29] hidden cursor-default border-0 bg-[rgb(17_17_17_/_40%)] max-[899px]:block"
          type="button"
          aria-label="Fermer le menu"
          onClick={onClose}
        />
      ) : null}
      <aside
        className={cn(
          'sticky top-0 z-30 flex h-svh w-[248px] shrink-0 flex-col overflow-hidden border-r border-[#e5e5e5] bg-white dark:border-[#2e2e2e] dark:bg-[#1a1a1a]',
          'max-[899px]:fixed max-[899px]:inset-y-0 max-[899px]:left-0 max-[899px]:w-[min(84vw,320px)] max-[899px]:shadow-[14px_0_40px_rgb(17_17_17_/_18%)]',
          isOpen ? 'max-[899px]:flex' : 'max-[899px]:hidden'
        )}
        id="manager-mobile-menu"
        role={isOpen ? 'dialog' : undefined}
        aria-modal={isOpen ? true : undefined}
        aria-label="Menu de navigation"
      >
        <div className="flex min-h-[78px] items-center justify-between gap-[11px] border-b border-[#e5e5e5] px-5 py-3.5 dark:border-[#2e2e2e]">
          <Link
            to="/manager/dashboard"
            aria-label="CURA Groupe, tableau de bord"
            className="flex min-w-0 items-center gap-[11px] text-inherit no-underline"
            onClick={onClose}
          >
            <img src={publicAsset('cura-mark.png')} alt="" className="h-9 w-9 object-contain" />
            <span className="grid min-w-0 gap-[3px]">
              <strong className="text-[13px] tracking-[0.18em]">CURA</strong>
              <small className="text-[9px] tracking-[0.16em] text-[#737373] uppercase dark:text-[#a3a3a3]">
                Responsable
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
          {menuItems.map(({ id, label, href, Icon }) => (
            <Link
              key={id}
              className={buttonVariants({ variant: 'nav', className: 'no-underline' })}
              to={href}
              aria-current={activeSection === id ? 'page' : undefined}
              onClick={onClose}
            >
              <Icon size={18} aria-hidden="true" className="shrink-0 text-current" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <footer className="mt-auto grid gap-[9px] border-t border-[#e5e5e5] px-3 pt-3.5 pb-[18px] dark:border-[#2e2e2e]">
          <div className="flex min-w-0 items-center gap-[9px] px-1 py-[5px]">
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#111111] text-[10px] font-bold text-white dark:bg-[#f4f4f4] dark:text-[#111111]"
            >
              {initials}
            </span>
            <span className="grid min-w-0 gap-[3px]">
              <strong className="overflow-hidden text-[11px] text-ellipsis whitespace-nowrap">
                {managerName}
              </strong>
              <small className="overflow-hidden text-[9px] text-ellipsis whitespace-nowrap text-[#737373] dark:text-[#a3a3a3]">
                {email}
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
            onClick={() => toggleTheme()}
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
                isDarkMode && 'bg-[#111111] dark:bg-[#f4f4f4]'
              )}
              aria-hidden="true"
            >
              <i
                className={cn(
                  'block h-4 w-4 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0_/_20%)] transition-transform duration-150',
                  isDarkMode && 'translate-x-[14px] dark:bg-[#111111]'
                )}
              />
            </span>
          </Button>
        </footer>
      </aside>
    </>
  );
}

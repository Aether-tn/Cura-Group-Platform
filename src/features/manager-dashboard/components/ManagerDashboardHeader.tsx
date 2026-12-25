import { MenuIcon, CloseIcon } from '@/components/ui/icons';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import type { ManagerSection } from './ManagerDashboardSidebar';
import { Button } from '@/components/ui/button';

const SECTION_TITLES: Record<ManagerSection, string> = {
  overview: 'Tableau de bord',
  interventions: 'Interventions',
  archives: 'Archives',
  assets: 'Équipements',
  properties: 'Biens',
  contracts: 'Contrats',
  parties: 'Parties',
  users: 'Utilisateurs',
  account: 'Compte',
};

export default function ManagerDashboardHeader({
  managerName,
  isMenuOpen,
  activeSection,
  onMenuToggle,
}: {
  managerName: string;
  isMenuOpen: boolean;
  activeSection: ManagerSection;
  onMenuToggle: () => void;
}) {
  return (
    <header className="sticky top-0 z-10 flex min-h-16 items-center justify-between gap-4 border-b border-[#e5e5e5] bg-white/94 px-6 py-2.5 backdrop-blur-[12px] dark:border-[#2e2e2e] dark:bg-[#1a1a1a]/94 max-[899px]:px-5 max-[760px]:px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <Button
          variant="icon" className="manager-dashboard__menu-button hidden max-[899px]:grid"
          type="button"
          aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={isMenuOpen}
          aria-controls="manager-mobile-menu"
          onClick={onMenuToggle}
        >
          {isMenuOpen ? <CloseIcon size={20} aria-hidden="true" /> : <MenuIcon size={20} aria-hidden="true" />}
        </Button>
        <h1 className="m-0 truncate text-[17px] font-bold">{SECTION_TITLES[activeSection]}</h1>
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <ThemeToggle compact />
        <span
          className="grid h-[38px] w-[38px] place-items-center rounded-full bg-[#111111] text-[11px] font-[750] text-white dark:bg-[#f4f4f4] dark:text-[#111111]"
          aria-hidden="true"
        >
          {managerName.slice(0, 2).toLocaleUpperCase('fr-FR')}
        </span>
        <span className="grid gap-0.5 max-[760px]:hidden">
          <strong className="text-xs">{managerName}</strong>
          <small className="text-[10px] text-[#737373] dark:text-[#a3a3a3]">Responsable</small>
        </span>
      </div>
    </header>
  );
}

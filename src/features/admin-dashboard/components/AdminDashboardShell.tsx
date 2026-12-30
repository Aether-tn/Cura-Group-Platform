import type { ReactNode } from 'react';
import { LogoutIcon, PlusIcon, SettingsIcon, SecurityIcon, TeamIcon, HomeIcon } from '@/components/ui/icons';
import type { UiIcon } from '@/components/ui/icons';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import type { AdminAccessTab, AdminSection } from '../adminDashboard.types';
import { adminWorkspaceClass } from './adminIdentityStyles';
import { Button } from '@/components/ui/button';
import { publicAsset } from '@/lib/publicAsset';

const bottomNavItemClass =
  'flex min-h-[42px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[#737373] aria-[current=page]:text-[#111111] dark:text-[#a3a3a3] dark:aria-[current=page]:text-[#f4f4f4]';

export default function AdminDashboardShell({
  activeSection,
  displayName,
  initials,
  userEmail,
  onSectionChange,
  onAccessTabChange,
  onCreateUser,
  onLogout,
  children,
}: {
  activeSection: AdminSection;
  displayName: string;
  initials: string;
  userEmail?: string;
  onSectionChange: (section: AdminSection) => void;
  onAccessTabChange: (tab: AdminAccessTab) => void;
  onCreateUser: () => void;
  onLogout: () => void;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const navigationItems: Array<{ id: AdminSection; label: string; icon: UiIcon }> = [
    { id: 'overview', label: t('identity.dashboard.title'), icon: HomeIcon },
    { id: 'users', label: t('identity.dashboard.admin.access.users'), icon: TeamIcon },
    { id: 'access', label: t('identity.dashboard.admin.access.matrixTitle'), icon: SecurityIcon },
    { id: 'settings', label: t('identity.dashboard.admin.settings'), icon: SettingsIcon },
  ];
  const sectionTitle =
    navigationItems.find((item) => item.id === activeSection)?.label ??
    t('identity.dashboard.title');

  return (
    <div className={adminWorkspaceClass}>
      <aside className="admin-workspace__sidebar sticky top-0 hidden h-svh w-[248px] shrink-0 flex-col border-r border-[#e5e5e5] bg-white md:flex dark:border-[#2e2e2e] dark:bg-[#1a1a1a]">
        <Link
          className="admin-workspace__brand flex min-h-[78px] items-center gap-[11px] border-b border-[#e5e5e5] px-5 py-3.5 text-inherit no-underline dark:border-[#2e2e2e]"
          to="/dashboard"
          onClick={() => onSectionChange('overview')}
        >
          <img className="h-9 w-9 object-contain" src={publicAsset('cura-mark.png')} alt="" />
          <span className="grid min-w-0 gap-[3px]">
            <strong className="text-[13px] tracking-[0.18em]">CURA</strong>
            <small className="text-[9px] tracking-[0.16em] text-[#737373] dark:text-[#a3a3a3]">
              {t('common.group')}
            </small>
          </span>
        </Link>

        <nav
          className="admin-workspace__navigation grid content-start gap-[5px] px-3 py-[18px]"
          aria-label={t('common.navigation')}
        >
          {navigationItems.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant="nav"
              type="button"
              aria-current={activeSection === id ? 'page' : undefined}
              onClick={() => onSectionChange(id)}
            >
              <Icon aria-hidden="true" size={18} />
              <span>{label}</span>
            </Button>
          ))}
        </nav>

        <div className="admin-workspace__sidebar-footer mt-auto grid gap-[9px] border-t border-[#e5e5e5] px-3 pt-3.5 pb-[18px] dark:border-[#2e2e2e]">
          <div className="admin-workspace__user flex min-w-0 items-center gap-[9px] px-1 py-[5px]">
            <span
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f0f0f0] text-[10px] font-bold text-[#111111] dark:bg-[#2a2a2a] dark:text-[#f4f4f4]"
              aria-hidden="true"
            >
              {initials}
            </span>
            <span className="grid min-w-0 gap-[3px]">
              <strong className="overflow-hidden text-[11px] text-ellipsis whitespace-nowrap">
                {displayName}
              </strong>
              <small className="overflow-hidden text-[9px] text-ellipsis whitespace-nowrap text-[#737373] dark:text-[#a3a3a3]">
                {userEmail}
              </small>
            </span>
          </div>
          <Button
            variant="nav" className="text-[#dc2626]"
            type="button"
            onClick={onLogout}
          >
            <LogoutIcon aria-hidden="true" size={17} />
            {t('common.logout')}
          </Button>
        </div>
      </aside>

      <div className="admin-workspace__main flex min-w-0 flex-1 flex-col max-md:min-h-svh">
        <header
          className={`admin-workspace__topbar sticky top-0 z-10 flex min-h-16 items-center justify-between gap-4 border-b border-[#e5e5e5] bg-white/94 px-6 py-2.5 backdrop-blur-[12px] max-md:min-h-[54px] max-md:px-3.5 max-md:py-2 dark:border-[#2e2e2e] dark:bg-[#1a1a1a]/94 ${
            activeSection === 'overview' ? 'admin-workspace__topbar--overview max-md:hidden' : ''
          }`}
        >
          <h1 className="m-0 text-[17px] font-bold max-md:text-[15px]">{sectionTitle}</h1>
          <div className="admin-workspace__topbar-actions flex items-center gap-2">
            <ThemeToggle compact />
            <LanguageSwitcher />
          </div>
        </header>

        <main className="admin-workspace__content w-full flex-1 p-6 max-md:px-0 max-md:pt-0 max-md:pb-[calc(92px+env(safe-area-inset-bottom))]">
          {children}
        </main>

        <nav
          className="admin-dashboard__bottom-nav fixed right-[max(12px,env(safe-area-inset-right))] bottom-[max(12px,env(safe-area-inset-bottom))] left-[max(12px,env(safe-area-inset-left))] z-[25] mx-auto flex min-h-14 w-[min(430px,calc(100%-24px))] items-center justify-around gap-0.5 rounded-[18px] border border-[#e5e5e5] bg-white/96 px-2 py-[5px] shadow-[0_8px_24px_rgb(17_17_17_/_13%)] backdrop-blur-[14px] md:hidden dark:border-[#2e2e2e] dark:bg-[#1a1a1a]/96"
          aria-label={t('identity.dashboard.admin.mobileNavigation')}
        >
          <Button
            variant="ghost"
            className={bottomNavItemClass}
            type="button"
            aria-label={t('identity.dashboard.title')}
            aria-current={activeSection === 'overview' ? 'page' : undefined}
            onClick={() => onSectionChange('overview')}
          >
            <HomeIcon aria-hidden="true" size={17} />
            <span className="max-w-full overflow-hidden text-[8px] leading-[1.2] text-ellipsis whitespace-nowrap">
              {t('identity.dashboard.admin.home')}
            </span>
          </Button>
          <Button
            variant="ghost"
            className={bottomNavItemClass}
            type="button"
            aria-label={t('identity.dashboard.admin.access.users')}
            aria-current={activeSection === 'users' ? 'page' : undefined}
            onClick={() => onSectionChange('users')}
          >
            <TeamIcon aria-hidden="true" size={17} />
            <span className="max-w-full overflow-hidden text-[8px] leading-[1.2] text-ellipsis whitespace-nowrap">
              {t('identity.dashboard.admin.access.users')}
            </span>
          </Button>
          <Button
            variant="primary"
            size="icon"
            className="admin-dashboard__add-button h-[38px] min-h-[38px] w-[38px] min-w-[38px] shrink-0 grow-0 basis-[38px] rounded-full"
            type="button"
            aria-label={t('identity.dashboard.admin.openCreateUser')}
            onClick={onCreateUser}
          >
            <PlusIcon aria-hidden="true" size={21} />
          </Button>
          <Button
            variant="ghost"
            className={bottomNavItemClass}
            type="button"
            aria-label={t('identity.dashboard.admin.access.matrixTitle')}
            aria-current={activeSection === 'access' ? 'page' : undefined}
            onClick={() => onAccessTabChange('roles')}
          >
            <SecurityIcon aria-hidden="true" size={17} />
            <span className="max-w-full overflow-hidden text-[8px] leading-[1.2] text-ellipsis whitespace-nowrap">
              {t('identity.dashboard.admin.access.roles')}
            </span>
          </Button>
          <Button
            variant="ghost"
            className={bottomNavItemClass}
            type="button"
            aria-label={t('identity.dashboard.admin.settings')}
            aria-current={activeSection === 'settings' ? 'page' : undefined}
            onClick={() => onSectionChange('settings')}
          >
            <SettingsIcon aria-hidden="true" size={17} />
            <span className="max-w-full overflow-hidden text-[8px] leading-[1.2] text-ellipsis whitespace-nowrap">
              {t('identity.dashboard.admin.settings')}
            </span>
          </Button>
        </nav>
      </div>
    </div>
  );
}

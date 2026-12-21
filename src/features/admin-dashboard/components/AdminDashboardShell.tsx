import type { ReactNode } from 'react';
import { Home, LogOut, Plus, Settings, ShieldCheck, Users, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import type { AdminAccessTab, AdminSection } from '../adminDashboard.types';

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
  const navigationItems: Array<{ id: AdminSection; label: string; icon: LucideIcon }> = [
    { id: 'overview', label: t('identity.dashboard.title'), icon: Home },
    { id: 'users', label: t('identity.dashboard.admin.access.users'), icon: Users },
    { id: 'access', label: t('identity.dashboard.admin.access.matrixTitle'), icon: ShieldCheck },
    { id: 'settings', label: t('identity.dashboard.admin.settings'), icon: Settings },
  ];
  const sectionTitle =
    navigationItems.find((item) => item.id === activeSection)?.label ??
    t('identity.dashboard.title');

  return (
    <div className="admin-workspace">
      <aside className="admin-workspace__sidebar">
        <Link
          className="admin-workspace__brand"
          to="/dashboard"
          onClick={() => onSectionChange('overview')}
        >
          <img src="/cura-mark.png" alt="" />
          <span>
            <strong>CURA</strong>
            <small>{t('common.group')}</small>
          </span>
        </Link>

        <nav className="admin-workspace__navigation" aria-label={t('common.navigation')}>
          {navigationItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={activeSection === id ? 'page' : undefined}
              onClick={() => onSectionChange(id)}
            >
              <Icon aria-hidden="true" size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-workspace__sidebar-footer">
          <div className="admin-workspace__user">
            <span aria-hidden="true">{initials}</span>
            <span>
              <strong>{displayName}</strong>
              <small>{userEmail}</small>
            </span>
          </div>
          <button type="button" onClick={onLogout}>
            <LogOut aria-hidden="true" size={17} />
            {t('common.logout')}
          </button>
        </div>
      </aside>

      <div className="admin-workspace__main">
        <header
          className={`admin-workspace__topbar ${
            activeSection === 'overview' ? 'admin-workspace__topbar--overview' : ''
          }`}
        >
          <h1>{sectionTitle}</h1>
          <LanguageSwitcher />
        </header>

        <main className="admin-workspace__content">{children}</main>

        <nav
          className="admin-dashboard__bottom-nav md:hidden"
          aria-label={t('identity.dashboard.admin.mobileNavigation')}
        >
          <button
            type="button"
            aria-label={t('identity.dashboard.title')}
            aria-current={activeSection === 'overview' ? 'page' : undefined}
            onClick={() => onSectionChange('overview')}
          >
            <Home aria-hidden="true" size={17} />
            <span>{t('identity.dashboard.admin.home')}</span>
          </button>
          <button
            type="button"
            aria-label={t('identity.dashboard.admin.access.users')}
            aria-current={activeSection === 'users' ? 'page' : undefined}
            onClick={() => onSectionChange('users')}
          >
            <Users aria-hidden="true" size={17} />
            <span>{t('identity.dashboard.admin.access.users')}</span>
          </button>
          <button
            className="admin-dashboard__add-button"
            type="button"
            aria-label={t('identity.dashboard.admin.openCreateUser')}
            onClick={onCreateUser}
          >
            <Plus aria-hidden="true" size={21} />
          </button>
          <button
            type="button"
            aria-label={t('identity.dashboard.admin.access.matrixTitle')}
            aria-current={activeSection === 'access' ? 'page' : undefined}
            onClick={() => onAccessTabChange('roles')}
          >
            <ShieldCheck aria-hidden="true" size={17} />
            <span>{t('identity.dashboard.admin.access.roles')}</span>
          </button>
          <button
            type="button"
            aria-label={t('identity.dashboard.admin.settings')}
            aria-current={activeSection === 'settings' ? 'page' : undefined}
            onClick={() => onSectionChange('settings')}
          >
            <Settings aria-hidden="true" size={17} />
            <span>{t('identity.dashboard.admin.settings')}</span>
          </button>
        </nav>
      </div>
    </div>
  );
}

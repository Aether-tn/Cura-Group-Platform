import { ArrowRight, Settings, ShieldCheck, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AdminAccessTab, AdminSection } from '../adminDashboard.types';

export default function AdminOverviewShortcuts({
  onSectionChange,
  onAccessTabChange,
}: {
  onSectionChange: (section: AdminSection) => void;
  onAccessTabChange: (tab: AdminAccessTab) => void;
}) {
  const { t } = useTranslation();

  return (
    <nav
      className="admin-dashboard__shortcuts md:hidden"
      aria-label={t('identity.dashboard.admin.quickLinks')}
    >
      <button type="button" onClick={() => onSectionChange('users')}>
        <span className="admin-dashboard__shortcut-icon">
          <Users aria-hidden="true" size={17} />
        </span>
        <span>
          <strong>{t('identity.dashboard.admin.access.users')}</strong>
          <small>{t('identity.dashboard.admin.access.usersDescription')}</small>
        </span>
        <ArrowRight aria-hidden="true" size={16} />
      </button>
      <button type="button" onClick={() => onAccessTabChange('roles')}>
        <span className="admin-dashboard__shortcut-icon">
          <ShieldCheck aria-hidden="true" size={17} />
        </span>
        <span>
          <strong>{t('identity.dashboard.admin.access.matrixTitle')}</strong>
          <small>{t('identity.dashboard.admin.access.rolesDescription')}</small>
        </span>
        <ArrowRight aria-hidden="true" size={16} />
      </button>
      <button type="button" onClick={() => onSectionChange('settings')}>
        <span className="admin-dashboard__shortcut-icon">
          <Settings aria-hidden="true" size={17} />
        </span>
        <span>
          <strong>{t('identity.dashboard.admin.settings')}</strong>
          <small>{t('identity.dashboard.admin.settingsDescription')}</small>
        </span>
        <ArrowRight aria-hidden="true" size={16} />
      </button>
    </nav>
  );
}

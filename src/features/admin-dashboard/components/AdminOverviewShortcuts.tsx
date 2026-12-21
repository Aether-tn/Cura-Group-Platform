import { ArrowRight, Settings, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function AdminOverviewShortcuts() {
  const { t } = useTranslation();

  return (
    <nav
      className="admin-dashboard__shortcuts md:hidden"
      aria-label={t('identity.dashboard.admin.quickLinks')}
    >
      <Link to="/dashboard/users">
        <span className="admin-dashboard__shortcut-icon">
          <Users aria-hidden="true" size={17} />
        </span>
        <span>
          <strong>{t('identity.dashboard.admin.access.users')}</strong>
          <small>{t('identity.dashboard.admin.access.usersDescription')}</small>
        </span>
        <ArrowRight aria-hidden="true" size={16} />
      </Link>
      <Link to="/dashboard/access">
        <span className="admin-dashboard__shortcut-icon">
          <ShieldCheck aria-hidden="true" size={17} />
        </span>
        <span>
          <strong>{t('identity.dashboard.admin.access.matrixTitle')}</strong>
          <small>{t('identity.dashboard.admin.access.rolesDescription')}</small>
        </span>
        <ArrowRight aria-hidden="true" size={16} />
      </Link>
      <Link to="/dashboard/settings">
        <span className="admin-dashboard__shortcut-icon">
          <Settings aria-hidden="true" size={17} />
        </span>
        <span>
          <strong>{t('identity.dashboard.admin.settings')}</strong>
          <small>{t('identity.dashboard.admin.settingsDescription')}</small>
        </span>
        <ArrowRight aria-hidden="true" size={16} />
      </Link>
    </nav>
  );
}

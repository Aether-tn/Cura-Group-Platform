import { Card } from '@/components/ui/card';
import { ArrowRight, Settings, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { adminFocusRingClass, adminShortcutIconClass } from './adminIdentityStyles';

const shortcutLinkClass = `flex min-h-[55px] w-full items-center gap-2.5 px-[11px] py-2 text-start text-[#171717] no-underline dark:text-[#f4f4f4] ${adminFocusRingClass}`;

export default function AdminOverviewShortcuts() {
  const { t } = useTranslation();

  return (
    <Card as="nav" className="admin-dashboard__shortcuts overflow-hidden md:hidden [&>*+*]:border-t" aria-label={t('identity.dashboard.admin.quickLinks')}>
      <Link className={shortcutLinkClass} to="/dashboard/users">
        <span className={adminShortcutIconClass}>
          <Users aria-hidden="true" size={17} />
        </span>
        <span className="grid min-w-0 flex-1 gap-0.5">
          <strong className="text-[11px] font-[650]">
            {t('identity.dashboard.admin.access.users')}
          </strong>
          <small className="overflow-hidden text-[9px] text-ellipsis whitespace-nowrap text-[#737373] dark:text-[#a3a3a3]">
            {t('identity.dashboard.admin.access.usersDescription')}
          </small>
        </span>
        <ArrowRight className="text-[#8a8a8a]" aria-hidden="true" size={16} />
      </Link>
      <Link className={shortcutLinkClass} to="/dashboard/access">
        <span className={adminShortcutIconClass}>
          <ShieldCheck aria-hidden="true" size={17} />
        </span>
        <span className="grid min-w-0 flex-1 gap-0.5">
          <strong className="text-[11px] font-[650]">
            {t('identity.dashboard.admin.access.matrixTitle')}
          </strong>
          <small className="overflow-hidden text-[9px] text-ellipsis whitespace-nowrap text-[#737373] dark:text-[#a3a3a3]">
            {t('identity.dashboard.admin.access.rolesDescription')}
          </small>
        </span>
        <ArrowRight className="text-[#8a8a8a]" aria-hidden="true" size={16} />
      </Link>
      <Link className={shortcutLinkClass} to="/dashboard/settings">
        <span className={adminShortcutIconClass}>
          <Settings aria-hidden="true" size={17} />
        </span>
        <span className="grid min-w-0 flex-1 gap-0.5">
          <strong className="text-[11px] font-[650]">
            {t('identity.dashboard.admin.settings')}
          </strong>
          <small className="overflow-hidden text-[9px] text-ellipsis whitespace-nowrap text-[#737373] dark:text-[#a3a3a3]">
            {t('identity.dashboard.admin.settingsDescription')}
          </small>
        </span>
        <ArrowRight className="text-[#8a8a8a]" aria-hidden="true" size={16} />
      </Link>
    </Card>
  );
}

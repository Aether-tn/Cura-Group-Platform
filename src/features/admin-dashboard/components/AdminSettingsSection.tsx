import { useState } from 'react';
import {
  adminSectionDescriptionClass,
  adminSectionHeaderClass,
  adminSectionPageClass,
  adminSectionTitleClass,
  adminSettingsItemClass,
  adminShortcutIconClass,
} from './adminIdentityStyles';
import { PropertyIcon, UserIcon, ArrowIcon } from '@/components/ui/icons';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ServiceCatalogManager from '@/features/services/components/ServiceCatalogManager';
import { Button } from '@/components/ui/button';

const settingsCopyClass = 'grid min-w-0 flex-1 gap-1';
const settingsTitleClass = 'text-xs';
const settingsMetaClass =
  'overflow-hidden text-[10px] text-ellipsis whitespace-nowrap text-[#737373] dark:text-[#a3a3a3]';

export default function AdminSettingsSection({ userEmail }: { userEmail?: string }) {
  const { t } = useTranslation();
  const [showCatalog, setShowCatalog] = useState(false);

  return (
    <section className={adminSectionPageClass}>
      <header className={adminSectionHeaderClass}>
        <h2 className={adminSectionTitleClass}>{t('identity.dashboard.admin.settings')}</h2>
        <p className={adminSectionDescriptionClass}>
          {t('identity.dashboard.admin.settingsDescription')}
        </p>
      </header>
      {showCatalog ? (
        <>
          <Button
            type="button"
            variant="link" className="admin-settings-back mt-[-8px] mb-3.5 max-md:hidden"
            onClick={() => setShowCatalog(false)}
          >
            ← {t('identity.dashboard.admin.settings')}
          </Button>
          <ServiceCatalogManager />
        </>
      ) : (
        <div className="admin-settings-grid grid grid-cols-2 gap-3.5 max-md:grid-cols-1 max-md:gap-[9px]">
          <Link className={adminSettingsItemClass} to="/profile">
            <span className={adminShortcutIconClass}>
              <UserIcon aria-hidden="true" size={18} />
            </span>
            <span className={settingsCopyClass}>
              <strong className={settingsTitleClass}>{t('identity.profile.title')}</strong>
              <small className={settingsMetaClass}>{userEmail}</small>
            </span>
            <ArrowIcon aria-hidden="true" size={17} />
          </Link>
          <Button
            variant="plain" className={`${adminSettingsItemClass} cursor-pointer text-left`}
            type="button"
            onClick={() => setShowCatalog(true)}
          >
            <span className={adminShortcutIconClass}>
              <PropertyIcon aria-hidden="true" size={18} />
            </span>
            <span className={settingsCopyClass}>
              <strong className={settingsTitleClass}>
                {t('identity.dashboard.admin.viewServices')}
              </strong>
              <small className={settingsMetaClass}>
                {t('identity.dashboard.admin.activeServicesDescription')}
              </small>
            </span>
            <ArrowIcon aria-hidden="true" size={17} />
          </Button>
        </div>
      )}
    </section>
  );
}

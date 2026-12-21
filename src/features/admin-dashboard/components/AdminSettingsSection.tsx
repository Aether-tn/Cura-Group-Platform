import { useState } from 'react';
import { ArrowRight, Building2, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ServiceCatalogManager from '@/features/services/components/ServiceCatalogManager';

export default function AdminSettingsSection({ userEmail }: { userEmail?: string }) {
  const { t } = useTranslation();
  const [showCatalog, setShowCatalog] = useState(false);

  return (
    <section className="admin-section-page">
      <header>
        <h2>{t('identity.dashboard.admin.settings')}</h2>
        <p>{t('identity.dashboard.admin.settingsDescription')}</p>
      </header>
      {showCatalog ? (
        <>
          <button
            type="button"
            className="admin-settings-back"
            onClick={() => setShowCatalog(false)}
          >
            ← {t('identity.dashboard.admin.settings')}
          </button>
          <ServiceCatalogManager />
        </>
      ) : (
        <div className="admin-settings-grid">
          <Link to="/profile">
            <span className="admin-dashboard__shortcut-icon">
              <UserRound aria-hidden="true" size={18} />
            </span>
            <span>
              <strong>{t('identity.profile.title')}</strong>
              <small>{userEmail}</small>
            </span>
            <ArrowRight aria-hidden="true" size={17} />
          </Link>
          <button type="button" onClick={() => setShowCatalog(true)}>
            <span className="admin-dashboard__shortcut-icon">
              <Building2 aria-hidden="true" size={18} />
            </span>
            <span>
              <strong>{t('identity.dashboard.admin.viewServices')}</strong>
              <small>{t('identity.dashboard.admin.activeServicesDescription')}</small>
            </span>
            <ArrowRight aria-hidden="true" size={17} />
          </button>
        </div>
      )}
    </section>
  );
}

import { useTranslation } from 'react-i18next';
import type { AdminAccessTab } from '../adminDashboard.types';
import AdminPermissionsPanel from './AdminPermissionsPanel';
import AdminRolesPanel from './AdminRolesPanel';

export default function AdminIdentityConsole({
  activeTab,
  onActiveTabChange,
}: {
  activeTab: AdminAccessTab;
  onActiveTabChange: (tab: AdminAccessTab) => void;
}) {
  const { t } = useTranslation();
  const tabs: Array<{ id: AdminAccessTab; label: string; description: string }> = [
    {
      id: 'roles',
      label: t('identity.dashboard.admin.access.roles'),
      description: t('identity.dashboard.admin.access.rolesDescription'),
    },
    {
      id: 'permissions',
      label: t('identity.dashboard.admin.access.permissions'),
      description: t('identity.dashboard.admin.access.permissionsDescription'),
    },
  ];

  return (
    <section
      className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
      aria-labelledby="admin-access-title"
    >
      <div className="border-b border-border px-5 py-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          {t('identity.dashboard.admin.access.eyebrow')}
        </p>
        <h2 id="admin-access-title" className="mt-1 text-xl font-semibold">
          {t('identity.dashboard.admin.access.matrixTitle')}
        </h2>
      </div>

      <div className="border-b border-border px-4 pt-3">
        <div
          className="flex gap-2 overflow-x-auto"
          role="tablist"
          aria-label={t('identity.dashboard.admin.access.matrixTitle')}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              id={`admin-access-tab-${tab.id}`}
              className={`min-h-10 shrink-0 border-b-2 px-3 text-sm font-medium transition ${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`admin-access-panel-${tab.id}`}
              onClick={() => onActiveTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="p-4 sm:p-5"
        id={`admin-access-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`admin-access-tab-${activeTab}`}
      >
        <p className="mb-4 text-sm text-muted-foreground">
          {tabs.find((tab) => tab.id === activeTab)?.description}
        </p>
        {activeTab === 'roles' && (
          <AdminRolesPanel onManagePermissions={() => onActiveTabChange('permissions')} />
        )}
        {activeTab === 'permissions' && <AdminPermissionsPanel />}
      </div>
    </section>
  );
}

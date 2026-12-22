import { useTranslation } from 'react-i18next';
import type { AdminAccessTab } from '../adminDashboard.types';
import AdminPermissionsPanel from './AdminPermissionsPanel';
import AdminRolesPanel from './AdminRolesPanel';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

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
    <Card as="section" className="overflow-hidden" aria-labelledby="admin-access-title">
      <div className="border-b border-[#e5e5e5] px-5 py-5 dark:border-[#2e2e2e]">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#111111] dark:text-[#f4f4f4]">
          {t('identity.dashboard.admin.access.eyebrow')}
        </p>
        <h2 id="admin-access-title" className="mt-1 text-xl font-semibold">
          {t('identity.dashboard.admin.access.matrixTitle')}
        </h2>
      </div>

      <div className="border-b border-[#e5e5e5] px-4 pt-3 dark:border-[#2e2e2e]">
        <div
          className="flex gap-2 overflow-x-auto"
          role="tablist"
          aria-label={t('identity.dashboard.admin.access.matrixTitle')}
        >
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              id={`admin-access-tab-${tab.id}`}
              variant="tab"
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`admin-access-panel-${tab.id}`}
              onClick={() => onActiveTabChange(tab.id)}
            >
              {tab.label}
            </Button>
          ))}
        </div>
      </div>

      <div
        className="p-4 sm:p-5"
        id={`admin-access-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`admin-access-tab-${activeTab}`}
      >
        <p className="mb-4 text-sm text-[#737373] dark:text-[#a3a3a3]">
          {tabs.find((tab) => tab.id === activeTab)?.description}
        </p>
        {activeTab === 'roles' && (
          <AdminRolesPanel onManagePermissions={() => onActiveTabChange('permissions')} />
        )}
        {activeTab === 'permissions' && <AdminPermissionsPanel />}
      </div>
    </Card>
  );
}

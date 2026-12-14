import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import AdminDashboardOverview from './components/AdminDashboardOverview';
import AdminDashboardShell from './components/AdminDashboardShell';
import AdminIdentityConsole from './components/AdminIdentityConsole';
import AdminSettingsSection from './components/AdminSettingsSection';
import AdminUsersSection from './components/AdminUsersSection';
import type { AdminAccessTab, AdminSection } from './adminDashboard.types';
import './admin-dashboard.css';

function getDisplayName(email: string | undefined): string {
  const localPart = email?.split('@', 1)[0]?.trim();
  if (!localPart) return 'Admin';

  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toLocaleUpperCase('fr-FR')}${part.slice(1)}`)
    .join(' ');
}

export default function AdminDashboardPage({
  initialSection = 'overview',
  initialSelectedUserId,
}: {
  initialSection?: AdminSection;
  initialSelectedUserId?: string;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [activeSection, setActiveSection] = useState<AdminSection>(initialSection);
  const [activeAccessTab, setActiveAccessTab] = useState<AdminAccessTab>('roles');
  const [createUserRequestId, setCreateUserRequestId] = useState(0);
  const displayName = getDisplayName(user?.email);
  const initials = displayName
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toLocaleUpperCase('fr-FR');

  function openAccessTab(tab: AdminAccessTab) {
    setActiveAccessTab(tab);
    setActiveSection('access');
  }

  function requestCreateUser() {
    setActiveSection('users');
    setCreateUserRequestId((current) => current + 1);
  }

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('identity.logout.error'));
    } finally {
      navigate('/login', { replace: true });
    }
  }

  let sectionContent: ReactNode;
  switch (activeSection) {
    case 'overview':
      sectionContent = (
        <AdminDashboardOverview
          displayName={displayName}
          initials={initials}
          onSectionChange={setActiveSection}
          onAccessTabChange={openAccessTab}
        />
      );
      break;
    case 'users':
      sectionContent = (
        <AdminUsersSection
          createUserRequestId={createUserRequestId}
          initialSelectedUserId={initialSelectedUserId}
        />
      );
      break;
    case 'access':
      sectionContent = (
        <AdminIdentityConsole activeTab={activeAccessTab} onActiveTabChange={setActiveAccessTab} />
      );
      break;
    case 'settings':
      sectionContent = <AdminSettingsSection userEmail={user?.email} />;
      break;
  }

  return (
    <AdminDashboardShell
      activeSection={activeSection}
      displayName={displayName}
      initials={initials}
      userEmail={user?.email}
      onSectionChange={setActiveSection}
      onAccessTabChange={openAccessTab}
      onCreateUser={requestCreateUser}
      onLogout={() => void handleLogout()}
    >
      {sectionContent}
    </AdminDashboardShell>
  );
}

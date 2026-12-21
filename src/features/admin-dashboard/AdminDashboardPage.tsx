import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/app/store';
import AdminDashboardOverview from './components/AdminDashboardOverview';
import AdminDashboardShell from './components/AdminDashboardShell';
import AdminIdentityConsole from './components/AdminIdentityConsole';
import AdminSettingsSection from './components/AdminSettingsSection';
import AdminUsersSection from './components/AdminUsersSection';
import type { AdminAccessTab, AdminSection } from './adminDashboard.types';
import '@/styles/legacy/admin-dashboard.css';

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
  initialAccessTab = 'roles',
  initialSelectedUserId,
}: {
  initialSection?: AdminSection;
  initialAccessTab?: AdminAccessTab;
  initialSelectedUserId?: string;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [activeSection, setActiveSection] = useState<AdminSection>(initialSection);
  const [activeAccessTab, setActiveAccessTab] = useState<AdminAccessTab>(initialAccessTab);
  const [createUserRequestId, setCreateUserRequestId] = useState(0);
  const displayName = getDisplayName(user?.email);
  const initials = displayName
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toLocaleUpperCase('fr-FR');

  function navigateToSection(section: AdminSection) {
    setActiveSection(section);
    const routes: Record<AdminSection, string> = {
      overview: '/dashboard',
      users: '/dashboard/users',
      access: '/dashboard/access',
      settings: '/dashboard/settings',
    };
    navigate(routes[section]);
  }

  function openAccessTab(tab: AdminAccessTab) {
    setActiveAccessTab(tab);
    setActiveSection('access');
    navigate(tab === 'roles' ? '/dashboard/access' : '/dashboard/access/permissions');
  }

  function requestCreateUser() {
    setActiveSection('users');
    setCreateUserRequestId((current) => current + 1);
    navigate('/dashboard/users');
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
      sectionContent = <AdminDashboardOverview displayName={displayName} initials={initials} />;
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
        <AdminIdentityConsole activeTab={activeAccessTab} onActiveTabChange={openAccessTab} />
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
      onSectionChange={navigateToSection}
      onAccessTabChange={openAccessTab}
      onCreateUser={requestCreateUser}
      onLogout={() => void handleLogout()}
    >
      {sectionContent}
    </AdminDashboardShell>
  );
}

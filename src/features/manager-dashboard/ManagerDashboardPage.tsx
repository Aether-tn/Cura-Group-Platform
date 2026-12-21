import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuthStore } from '@/app/store';
import ManagerAccountSection from './components/ManagerAccountSection';
import ManagerDashboardBottomNav from './components/ManagerDashboardBottomNav';
import ManagerDashboardHeader from './components/ManagerDashboardHeader';
import ManagerDashboardWelcome from './components/ManagerDashboardWelcome';
import ManagerAssetsSection from './components/ManagerAssetsSection';
import ManagerOverviewSection from './components/ManagerOverviewSection';
import ManagerWorkOrdersPanel from './components/ManagerWorkOrdersPanel';
import ManagerUsersSection from './components/ManagerUsersSection';
import '@/styles/legacy/manager-dashboard.css';

function getManagerName(email: string | undefined): string {
  const localPart = email?.split('@', 1)[0]?.trim();
  if (!localPart) return 'Manager';

  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toLocaleUpperCase('fr-FR')}${part.slice(1)}`)
    .join(' ');
}

export default function ManagerDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const workerTypeCode = useAuthStore((state) => state.workerTypeCode);
  const logout = useAuthStore((state) => state.logout);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (!user || (user.workerType?.code ?? workerTypeCode) !== 'PROPERTY_MANAGER') {
    return <Navigate to="/dashboard" replace />;
  }

  const managerName = getManagerName(user.email);
  const activeSection = pathname.endsWith('/interventions')
    ? 'interventions'
    : pathname.endsWith('/archives')
      ? 'archives'
    : pathname.endsWith('/assets')
      ? 'assets'
      : pathname.endsWith('/users')
        ? 'users'
        : pathname.endsWith('/account')
          ? 'account'
          : 'overview';
  const isCreateOrderOpen = searchParams.get('create') === '1';

  function setCreateOrderOpen(isOpen: boolean) {
    const nextParams = new URLSearchParams(searchParams);
    if (isOpen) {
      nextParams.set('create', '1');
    } else {
      nextParams.delete('create');
    }
    setSearchParams(nextParams, { replace: true });
  }

  async function handleLogout() {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('identity.logout.error'));
    }
  }

  return (
    <div className="manager-dashboard">
      <ManagerDashboardHeader
        managerName={managerName}
        isMenuOpen={isMenuOpen}
        activeSection={activeSection}
        onMenuToggle={() => setIsMenuOpen((open) => !open)}
        onLogout={() => void handleLogout()}
      />
      <main className="manager-dashboard__content" id="manager-dashboard">
        {activeSection === 'overview' && (
          <>
            <ManagerDashboardWelcome managerName={managerName} />
            <ManagerOverviewSection />
          </>
        )}
        {activeSection === 'interventions' && (
          <ManagerWorkOrdersPanel
            isCreateOpen={isCreateOrderOpen}
            onCreateOpenChange={setCreateOrderOpen}
          />
        )}
        {activeSection === 'archives' && (
          <ManagerWorkOrdersPanel
            isCreateOpen={false}
            onCreateOpenChange={() => undefined}
            viewMode="archived"
          />
        )}
        {activeSection === 'assets' && <ManagerAssetsSection />}
        {activeSection === 'users' && <ManagerUsersSection />}
        {activeSection === 'account' && (
          <ManagerAccountSection managerName={managerName} email={user.email} />
        )}
      </main>
      <ManagerDashboardBottomNav
        activeSection={activeSection}
        onCreateOrder={() => navigate('/manager/dashboard/interventions?create=1')}
        onNavigate={() => setIsMenuOpen(false)}
      />
    </div>
  );
}

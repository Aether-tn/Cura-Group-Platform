import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuthStore } from '@/app/store';
import PartiesListPage from '@/features/parties/PartiesListPage';
import PropertiesListPage from '@/features/properties/PropertiesListPage';
import ManagerAccountSection from './components/ManagerAccountSection';
import ManagerDashboardBottomNav from './components/ManagerDashboardBottomNav';
import ManagerDashboardHeader from './components/ManagerDashboardHeader';
import ManagerDashboardSidebar, {
  type ManagerSection,
} from './components/ManagerDashboardSidebar';
import ManagerDashboardWelcome from './components/ManagerDashboardWelcome';
import ManagerAssetsSection from './components/ManagerAssetsSection';
import ManagerOverviewSection from './components/ManagerOverviewSection';
import ManagerWorkOrdersPanel from './components/ManagerWorkOrdersPanel';
import ManagerContractsSection from './components/ManagerContractsSection';
import ManagerUsersSection from './components/ManagerUsersSection';

function getManagerName(email: string | undefined): string {
  const localPart = email?.split('@', 1)[0]?.trim();
  if (!localPart) return 'Manager';

  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toLocaleUpperCase('fr-FR')}${part.slice(1)}`)
    .join(' ');
}

function getActiveSection(pathname: string): ManagerSection {
  if (pathname.endsWith('/interventions')) return 'interventions';
  if (pathname.endsWith('/archives')) return 'archives';
  if (pathname.endsWith('/assets')) return 'assets';
  if (pathname.endsWith('/properties')) return 'properties';
  if (pathname.endsWith('/contracts')) return 'contracts';
  if (pathname.endsWith('/parties')) return 'parties';
  if (pathname.endsWith('/users')) return 'users';
  if (pathname.endsWith('/account')) return 'account';
  return 'overview';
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
  const activeSection = getActiveSection(pathname);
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
    <div className="manager-dashboard flex min-h-svh bg-[radial-gradient(circle_at_88%_0%,#ececec_0,transparent_26rem),#f5f5f5] font-[Plus_Jakarta_Sans,sans-serif] text-[#171717] dark:bg-[radial-gradient(circle_at_88%_0%,#222222_0,transparent_26rem),#111111] dark:text-[#f4f4f4] max-[899px]:block [&_input]:dark:border-[#2e2e2e] [&_input]:dark:bg-[#1a1a1a] [&_input]:dark:text-[#f4f4f4] [&_select]:dark:border-[#2e2e2e] [&_select]:dark:bg-[#1a1a1a] [&_select]:dark:text-[#f4f4f4] [&_textarea]:dark:border-[#2e2e2e] [&_textarea]:dark:bg-[#1a1a1a] [&_textarea]:dark:text-[#f4f4f4]">
      <ManagerDashboardSidebar
        managerName={managerName}
        email={user.email}
        activeSection={activeSection}
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onLogout={() => void handleLogout()}
      />
      <div className="flex min-h-svh min-w-0 flex-1 flex-col max-[760px]:pb-[calc(112px+env(safe-area-inset-bottom))]">
        <ManagerDashboardHeader
          managerName={managerName}
          isMenuOpen={isMenuOpen}
          activeSection={activeSection}
          onMenuToggle={() => setIsMenuOpen((open) => !open)}
        />
        <main
          className="mx-auto grid w-[min(100%,1120px)] gap-[22px] px-6 py-[38px] pb-12 max-[760px]:px-4 max-[760px]:pt-7"
          id="manager-dashboard"
        >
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
          {activeSection === 'properties' && <PropertiesListPage />}
          {activeSection === 'contracts' && <ManagerContractsSection />}
          {activeSection === 'parties' && <PartiesListPage />}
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
    </div>
  );
}

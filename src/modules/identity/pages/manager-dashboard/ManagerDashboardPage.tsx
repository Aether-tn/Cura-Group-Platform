import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import ManagerAccountSection from './components/ManagerAccountSection';
import ManagerDashboardBottomNav from './components/ManagerDashboardBottomNav';
import ManagerDashboardHeader from './components/ManagerDashboardHeader';
import ManagerDashboardWelcome from './components/ManagerDashboardWelcome';
import ManagerWorkOrdersPanel from './components/ManagerWorkOrdersPanel';
import ManagerUsersSection from './components/ManagerUsersSection';
import './manager-dashboard.css';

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
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCreateOrderOpen, setIsCreateOrderOpen] = useState(false);

  if (!user || (user.workerType?.code ?? workerTypeCode) !== 'PROPERTY_MANAGER') {
    return <Navigate to="/dashboard" replace />;
  }

  const managerName = getManagerName(user.email);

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
        onMenuToggle={() => setIsMenuOpen((open) => !open)}
        onLogout={() => void handleLogout()}
      />
      <main className="manager-dashboard__content" id="manager-dashboard">
        <ManagerDashboardWelcome managerName={managerName} />
        <ManagerWorkOrdersPanel
          isCreateOpen={isCreateOrderOpen}
          onCreateOpenChange={setIsCreateOrderOpen}
        />
        <ManagerUsersSection />
        <ManagerAccountSection managerName={managerName} email={user.email} />
      </main>
      <ManagerDashboardBottomNav
        onCreateOrder={() => setIsCreateOrderOpen(true)}
        onNavigate={() => setIsMenuOpen(false)}
      />
    </div>
  );
}

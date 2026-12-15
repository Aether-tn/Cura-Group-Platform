import { Navigate, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AdminDashboardPage from '../admin-dashboard/AdminDashboardPage';
import WorkerDashboard from './components/WorkerDashboard';
import { getWorkerDashboardCode } from '@/utils/workerDashboard';
import { useAuthStore } from '@/store/authStore';

export default function DashboardPage() {
  const { t } = useTranslation();
  const { userId } = useParams();
  const { pathname } = useLocation();
  const user = useAuthStore((state) => state.user);
  const workerTypeCode = useAuthStore((state) => state.workerTypeCode);
  const serviceCodes = useAuthStore((state) => state.serviceCodes);
  const workerType = user?.workerType?.code ?? workerTypeCode;

  if (workerType === 'PROPERTY_MANAGER') {
    return <Navigate to="/manager/dashboard" replace />;
  }

  if (workerType === 'ADMINISTRATOR') {
    const initialSection = pathname.startsWith('/dashboard/users')
      ? 'users'
      : pathname.startsWith('/dashboard/access')
        ? 'access'
        : pathname.startsWith('/dashboard/settings')
          ? 'settings'
          : 'overview';

    return (
      <AdminDashboardPage
        key={pathname}
        initialSection={initialSection}
        initialAccessTab={pathname.endsWith('/permissions') ? 'permissions' : 'roles'}
        initialSelectedUserId={userId}
      />
    );
  }

  const dashboardCode = getWorkerDashboardCode(workerType, serviceCodes);
  if (!dashboardCode) {
    return <h1 className="text-2xl font-semibold">{t('identity.dashboard.title')}</h1>;
  }

  return <WorkerDashboard dashboardCode={dashboardCode} />;
}

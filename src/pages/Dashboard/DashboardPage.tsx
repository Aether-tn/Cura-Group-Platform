import { Navigate, useLocation, useParams } from 'react-router-dom';
import AdminDashboardPage from '@/features/admin-dashboard';
import WorkerDashboard from '@/features/worker-dashboard';
import ClientDashboard from '@/features/client-dashboard';
import { getWorkerDashboardCode } from '@/utils/workerDashboard';
import { useAuthStore } from '@/app/store';

export default function DashboardPage() {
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
    return <ClientDashboard />;
  }

  return <WorkerDashboard dashboardCode={dashboardCode} />;
}

import { Navigate, Outlet } from 'react-router-dom';
import { env } from '@/lib/env';
import { useAuthStore } from '@/store/authStore';
import RouteLoadingSkeleton from './RouteLoadingSkeleton';

const PublicOnlyRoute = () => {
  const { isAuthenticated, isLoading, user } = useAuthStore();

  if (isLoading) {
    return <RouteLoadingSkeleton variant="authentication" />;
  }

  if (isAuthenticated && user?.isActive && !env.IS_DEV) {
    return (
      <Navigate
        to={user.workerType?.code === 'PROPERTY_MANAGER' ? '/manager/dashboard' : '/dashboard'}
        replace
      />
    );
  }

  return <Outlet />;
};

export default PublicOnlyRoute;

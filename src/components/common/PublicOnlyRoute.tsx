import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import RouteLoadingSkeleton from './RouteLoadingSkeleton';

const PublicOnlyRoute = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const workerTypeCode = useAuthStore(
    (state) => state.user?.workerType?.code ?? state.workerTypeCode
  );
  const userIsActive = useAuthStore((state) => state.user?.isActive);

  if (isLoading) {
    return <RouteLoadingSkeleton variant="authentication" />;
  }

  if (isAuthenticated && userIsActive) {
    return (
      <Navigate
        to={workerTypeCode === 'PROPERTY_MANAGER' ? '/manager/dashboard' : '/dashboard'}
        replace
      />
    );
  }

  return <Outlet />;
};

export default PublicOnlyRoute;

import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface PrivateRouteProps {
  children: React.ReactNode;
  requiredRoles?: ('ADMIN' | 'MANAGER' | 'WORKER')[];
}

export const PrivateRoute = ({ children, requiredRoles }: PrivateRouteProps) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Chargement...</div>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRoles && !requiredRoles.includes(user.role as 'ADMIN' | 'MANAGER' | 'WORKER')) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

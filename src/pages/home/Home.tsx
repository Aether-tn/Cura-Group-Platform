import { useAuthStore } from '../../store/authStore';
import { Navigate } from 'react-router-dom';

const Home = () => {
  const { user } = useAuthStore();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Rediriger vers le dashboard approprié
  if (user.role === 'ADMIN' || user.role === 'MANAGER') {
    return <Navigate to="/dashboard/gerant" replace />;
  }

  return <Navigate to="/dashboard/ouvrier" replace />;
};

export default Home;

import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import Layout from '@/components/common/Layout';
import Home from '@/pages/home/Home';
import GestionnaireDashboard from '@/pages/dashboard/GestionnaireDashboard';
import OuvrierDashboard from '@/pages/dashboard/OuvrierDashboard';

const AppRoutes = () => {
  const { isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-2 text-sm text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Routes publiques */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Routes protégées */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Home />} />

        {/* Dashboards par rôle */}
        <Route
          path="/dashboard/gerant"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
              <GestionnaireDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/ouvrier"
          element={
            <ProtectedRoute allowedRoles={['WORKER']}>
              <OuvrierDashboard />
            </ProtectedRoute>
          }
        />

        {/* À venir : clients, contrats, interventions */}
      </Route>

      {/* 404 */}
      <Route path="*" element={<div>Page non trouvée</div>} />
    </Routes>
  );
};

export default AppRoutes;

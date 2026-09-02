import { Routes, Route, Navigate } from 'react-router-dom'
import { PrivateRoute } from './PrivateRoute.tsx'
import { PublicRoute } from './PublicRoute.tsx'
import Login from '../pages/auth/Login.tsx'
import Dashboard from '../pages/dashboard/Dashboard.tsx'
import ClientList from '../pages/clients/ClientList.tsx'
import NotFound from '../pages/NotFound.tsx'

const AppRoutes = () => {
  return (
    <Routes>
      {/* Routes publiques */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />

      {/* Routes privées */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />

      <Route path="/clients" element={<PrivateRoute><ClientList /></PrivateRoute>} />
      {/* <Route path="/clients/new" element={<PrivateRoute><ClientForm /></PrivateRoute>} />
      <Route path="/clients/:id" element={<PrivateRoute><ClientDetail /></PrivateRoute>} />

      <Route path="/contrats" element={<PrivateRoute><ContratList /></PrivateRoute>} />
      <Route path="/contrats/new" element={<PrivateRoute><ContratForm /></PrivateRoute>} />
      <Route path="/contrats/:id" element={<PrivateRoute><ContratDetail /></PrivateRoute>} />

      <Route path="/interventions" element={<PrivateRoute><InterventionList /></PrivateRoute>} />
      <Route path="/interventions/:id" element={<PrivateRoute><InterventionDetail /></PrivateRoute>} />

      <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} /> */}

      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  )
}

export default AppRoutes
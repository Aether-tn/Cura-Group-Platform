import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import Layout from '@/components/common/Layout';
import NotFound from '@/pages/NotFound';

import {
  identityPublicRoutes,
  identityProtectedRoutes,
} from '@/modules/identity';
import { partiesRoutes } from '@/modules/parties';
import { propertiesRoutes } from '@/modules/properties';
import { servicesRoutes } from '@/modules/services';
// import { commercialRoutes } from '@/modules/commercial';
// import { workManagementRoutes } from '@/modules/work-management';
// import { financialRoutes } from '@/modules/financial';
// import { assetsRoutes } from '@/modules/assets';

const protectedRoutes = [
  ...identityProtectedRoutes,
  ...partiesRoutes,
  ...propertiesRoutes,
  ...servicesRoutes,
  // ...commercialRoutes,
  // ...workManagementRoutes,
  // ...financialRoutes,
  // ...assetsRoutes,
];

const AppRoutes = () => (
  <Routes>
    {/* Public routes */}
    {identityPublicRoutes.map((route) => (
      <Route key={route.path} path={route.path} element={route.element} />
    ))}

    {/* Protected routes — nested under the Layout shell */}
    <Route
      element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }
    >
      <Route index element={<Navigate to="/dashboard" replace />} />
      {protectedRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      ))}
    </Route>

    {/* Catch-all */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

export default AppRoutes;
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import PublicOnlyRoute from '@/components/common/PublicOnlyRoute';
import Layout from '@/components/common/Layout';
import NotFound from '@/pages/not-found/NotFound';
import LandingPage from '@/pages/landing/LandingPage';

import {
  identityPublicRoutes,
  identityProtectedRoutes,
  identityStandaloneProtectedRoutes,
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
    <Route path="/" element={<LandingPage />} />
    {identityStandaloneProtectedRoutes.map((route) => (
      <Route
        key={route.path}
        path={route.path}
        element={<ProtectedRoute>{route.element}</ProtectedRoute>}
      />
    ))}

    {/* Sign-in routes are only available without an active session. */}
    <Route element={<PublicOnlyRoute />}>
      {identityPublicRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      ))}
    </Route>

    {/* Protected routes — nested under the Layout shell */}
    <Route
      element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }
    >
      {protectedRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      ))}
    </Route>

    {/* Catch-all */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

export default AppRoutes;

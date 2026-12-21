import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import PublicOnlyRoute from '@/components/common/PublicOnlyRoute';
import Layout from '@/components/common/Layout';
import NotFound from '@/pages/NotFound';
import ForbiddenPage from '@/pages/Forbidden';
import LandingPage from '@/pages/Landing';

import {
  identityPublicRoutes,
  identityProtectedRoutes,
  identityStandaloneProtectedRoutes,
} from './identityRoutes';
import { partiesRoutes } from '@/features/parties';
import { propertiesRoutes } from '@/features/properties';
import { servicesRoutes } from '@/features/services';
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
    <Route path="/403" element={<ForbiddenPage />} />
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

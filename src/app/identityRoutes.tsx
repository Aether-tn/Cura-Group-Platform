import type { RouteObject } from 'react-router-dom';
import HomePage from '@/pages/Home';
import LoginPage from '@/pages/Login';
import DashboardPage from '@/pages/Dashboard';
import ProfilePage from '@/pages/Profile';
import ManagerDashboardPage from '@/pages/ManagerDashboard';
import WorkerDashboardPage from '@/pages/WorkerDashboard';

/** Public routes — rendered outside the authenticated Layout. */
export const identityPublicRoutes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  { path: '/connexion/jardinage', element: <LoginPage /> },
  { path: '/connexion/piscine', element: <LoginPage /> },
  { path: '/connexion/nettoyage', element: <LoginPage /> },
  { path: '/connexion/manager', element: <LoginPage /> },
];

/** Protected routes — rendered inside the Layout via <Outlet />. */
export const identityProtectedRoutes: RouteObject[] = [
  { path: 'home', element: <HomePage /> },
  { path: 'dashboard', element: <DashboardPage /> },
  { path: 'dashboard/users', element: <DashboardPage /> },
  { path: 'dashboard/users/:userId', element: <DashboardPage /> },
  { path: 'dashboard/access', element: <DashboardPage /> },
  { path: 'dashboard/access/permissions', element: <DashboardPage /> },
  { path: 'dashboard/settings', element: <DashboardPage /> },
  { path: 'profile', element: <ProfilePage /> },
];

/** Protected identity pages that render their own shell outside the app layout. */
export const identityStandaloneProtectedRoutes: RouteObject[] = [
  { path: '/manager/dashboard', element: <ManagerDashboardPage /> },
  { path: '/manager/dashboard/interventions', element: <ManagerDashboardPage /> },
  { path: '/manager/dashboard/assets', element: <ManagerDashboardPage /> },
  { path: '/manager/dashboard/users', element: <ManagerDashboardPage /> },
  { path: '/manager/dashboard/account', element: <ManagerDashboardPage /> },
  { path: '/manager/dashboard/archives', element: <ManagerDashboardPage /> },
  { path: '/manager/dashboard/properties', element: <ManagerDashboardPage /> },
  { path: '/manager/dashboard/contracts', element: <ManagerDashboardPage /> },
  { path: '/manager/dashboard/parties', element: <ManagerDashboardPage /> },
  { path: '/worker/dashboard', element: <WorkerDashboardPage /> },
  { path: '/worker/dashboard/interventions', element: <WorkerDashboardPage /> },
  { path: '/worker/dashboard/planning', element: <WorkerDashboardPage /> },
  { path: '/worker/dashboard/properties', element: <WorkerDashboardPage /> },
  { path: '/worker/dashboard/service', element: <WorkerDashboardPage /> },
  { path: '/worker/dashboard/history', element: <WorkerDashboardPage /> },
  { path: '/worker/dashboard/issues', element: <WorkerDashboardPage /> },
  { path: '/worker/dashboard/account', element: <WorkerDashboardPage /> },
];

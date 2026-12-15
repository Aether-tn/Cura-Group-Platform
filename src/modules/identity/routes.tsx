import type { RouteObject } from 'react-router-dom';
import HomePage from './pages/home/HomePage';
import LoginPage from './pages/login/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import ProfilePage from './pages/profile/ProfilePage';
import ManagerDashboardPage from './pages/manager-dashboard/ManagerDashboardPage';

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
  { path: '/manager/dashboard/users', element: <ManagerDashboardPage /> },
  { path: '/manager/dashboard/account', element: <ManagerDashboardPage /> },
];

import type { RouteObject } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';

/** Public routes — rendered outside the authenticated Layout. */
export const identityPublicRoutes: RouteObject[] = [
  { path: '/login', element: <LoginPage service="jardinage" /> },
  { path: '/connexion/jardinage', element: <LoginPage service="jardinage" /> },
  { path: '/connexion/piscine', element: <LoginPage service="piscine" /> },
  { path: '/connexion/nettoyage', element: <LoginPage service="nettoyage" /> },
  { path: '/connexion/manager', element: <LoginPage service="manager" /> },
];

/** Protected routes — rendered inside the Layout via <Outlet />. */
export const identityProtectedRoutes: RouteObject[] = [
  { path: 'home', element: <HomePage /> },
  { path: 'dashboard', element: <DashboardPage /> },
  { path: 'profile', element: <ProfilePage /> },
];

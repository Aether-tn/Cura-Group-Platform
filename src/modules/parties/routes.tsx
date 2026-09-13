import type { RouteObject } from 'react-router-dom';
import PartiesListPage from './pages/PartiesListPage';

export const partiesRoutes: RouteObject[] = [
  { path: 'parties', element: <PartiesListPage /> },
];
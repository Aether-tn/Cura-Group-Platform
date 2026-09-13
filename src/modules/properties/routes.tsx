import type { RouteObject } from 'react-router-dom';
import PropertiesListPage from './pages/PropertiesListPage';

export const propertiesRoutes: RouteObject[] = [
  { path: 'properties', element: <PropertiesListPage /> },
];

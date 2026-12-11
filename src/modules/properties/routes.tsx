import type { RouteObject } from 'react-router-dom';
import PropertiesListPage from './pages/properties-list/PropertiesListPage';

export const propertiesRoutes: RouteObject[] = [
  { path: 'properties', element: <PropertiesListPage /> },
];

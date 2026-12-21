import type { RouteObject } from 'react-router-dom';
import PropertiesListPage from '@/pages/Properties';

export const propertiesRoutes: RouteObject[] = [
  { path: 'properties', element: <PropertiesListPage /> },
];

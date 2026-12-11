import type { RouteObject } from 'react-router-dom';
import ServicesListPage from './pages/services-list/ServicesListPage';

export const servicesRoutes: RouteObject[] = [{ path: 'services', element: <ServicesListPage /> }];

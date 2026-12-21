import type { RouteObject } from 'react-router-dom';
import ServicesListPage from '@/pages/Services';

export const servicesRoutes: RouteObject[] = [{ path: 'services', element: <ServicesListPage /> }];

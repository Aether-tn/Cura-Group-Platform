import type { RouteObject } from 'react-router-dom';
import PartiesListPage from '@/pages/Parties';

export const partiesRoutes: RouteObject[] = [{ path: 'parties', element: <PartiesListPage /> }];

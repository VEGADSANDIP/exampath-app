import { lazy, Suspense } from 'react';
import { Routes, type RouteDef } from './router';

/* બધા રૂટ એક જ જગ્યાએ. પેજ લેઝી લોડ થાય એટલે એપ ઝડપથી ખુલે. */
const Home = lazy(() => import('../../pages/home/Home'));
const Exams = lazy(() => import('../../pages/exams/Exams'));
const Section = lazy(() => import('../../pages/exams/Section'));
const Subject = lazy(() => import('../../pages/exams/Subject'));
const Mock = lazy(() => import('../../pages/mock/Mock'));
const MapPage = lazy(() => import('../../pages/map/Map'));
const Calendar = lazy(() => import('../../pages/calendar/Calendar'));
const Settings = lazy(() => import('../../pages/settings/Settings'));
const Design = lazy(() => import('../../pages/design/Design'));
const NotFound = lazy(() => import('../../pages/other/NotFound'));

export const ROUTES: RouteDef[] = [
  { path: '/', element: <Home /> },
  { path: '/exams', element: <Exams /> },
  { path: '/exams/s/:sid', element: <Section /> },
  { path: '/exams/sub/:id', element: <Subject /> },
  { path: '/mock/*', element: <Mock /> },
  { path: '/map', element: <MapPage /> },
  { path: '/calendar', element: <Calendar /> },
  { path: '/settings', element: <Settings /> },
  { path: '/design', element: <Design /> },
  { path: '*', element: <NotFound /> },
];
export const AppRoutes = () => <Suspense fallback={<div className="ep-page ep-dim">લોડ થાય છે…</div>}><Routes routes={ROUTES} /></Suspense>;

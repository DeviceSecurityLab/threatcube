import { lazy, Suspense } from 'react';
import { createHashRouter } from 'react-router-dom';
import { App } from './App';
import { DashboardPage } from '@/pages/DashboardPage';
import { TablePage } from '@/pages/TablePage';
import { AssetsPage } from '@/pages/AssetsPage';
import { InterfacesPage } from '@/pages/InterfacesPage';
import { RelationsPage } from '@/pages/RelationsPage';
import { ExportPage } from '@/pages/ExportPage';

// The Cube page pulls in three.js / R3F / drei (~1 MB). Load it on demand so the
// rest of the app stays light; the 3D chunk is fetched only when /cube mounts.
const CubePage = lazy(() => import('@/pages/CubePage').then((m) => ({ default: m.CubePage })));

function CubeFallback() {
  return (
    <div className="grid h-full place-items-center">
      <div className="flex flex-col items-center gap-3 text-slate-400">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-violet-500" />
        <span className="text-sm">Loading 3D view…</span>
      </div>
    </div>
  );
}

// Hash-based routing so deep links (e.g. /#/cube) work on GitHub Pages, which
// serves only static files and can't fall back to index.html for SPA paths.
export const router = createHashRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <DashboardPage /> },
      {
        path: 'cube',
        element: (
          <Suspense fallback={<CubeFallback />}>
            <CubePage />
          </Suspense>
        ),
      },
      { path: 'table', element: <TablePage /> },
      { path: 'assets', element: <AssetsPage /> },
      { path: 'interfaces', element: <InterfacesPage /> },
      { path: 'relations', element: <RelationsPage /> },
      { path: 'export', element: <ExportPage /> },
    ],
  },
]);

import { NavLink, Outlet } from 'react-router-dom';
import { useProjectStore } from '@/store/useProjectStore';
import { SEED_PROJECT_ID } from '@/domain/seedData';

const NAV = [
  { to: '/', label: 'Dashboard', icon: '◧', end: true },
  { to: '/cube', label: 'Threat Cube', icon: '◰' },
  { to: '/table', label: 'Table', icon: '▤' },
  { to: '/assets', label: 'Assets', icon: '◆' },
  { to: '/interfaces', label: 'Surfaces', icon: '⇄' },
  { to: '/relations', label: 'Relations', icon: '⛓' },
  { to: '/export', label: 'Export', icon: '⤓' },
];

export function AppLayout() {
  const isSample = useProjectStore((s) => s.meta?.id === SEED_PROJECT_ID);

  return (
    <div className="flex h-full min-h-screen bg-slate-950">
      <aside className="flex w-56 shrink-0 flex-col border-r border-slate-800 bg-slate-900/40">
        <div className="flex items-center gap-2 px-4 py-4">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-violet-600 to-red-500 text-sm font-bold text-white">
            TC
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-100">ThreatCube</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500">
              STRIDE in 3D
            </div>
          </div>
        </div>

        {isSample && (
          <div className="mx-4 mb-1 flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5">
            <span className="text-xs leading-none">🧪</span>
            <span className="text-[11px] font-medium leading-tight text-amber-300">
              Sample data
              <span className="block text-[10px] font-normal text-amber-400/70">
                Reset or import your own
              </span>
            </span>
          </div>
        )}

        <nav className="flex flex-1 flex-col gap-1 px-2 py-2">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-violet-600/20 text-violet-200'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`
              }
            >
              <span className="w-4 text-center text-base leading-none">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-3 text-[10px] leading-relaxed text-slate-600">
          Local-first · IndexedDB
          <br />
          See threats Excel cannot show.
          <div className="mt-2 border-t border-slate-800 pt-2 text-slate-600">
            © {new Date().getFullYear()} DeviceSecurityLab. All rights reserved.
          </div>
        </div>
      </aside>

      <main className="tc-scroll flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

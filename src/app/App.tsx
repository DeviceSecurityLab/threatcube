import { useEffect, useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useProjectStore } from '@/store/useProjectStore';

/** Root component: bootstraps the store from IndexedDB before rendering routes. */
export function App() {
  const init = useProjectStore((s) => s.init);
  const loaded = useProjectStore((s) => s.loaded);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    init().catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, [init]);

  if (error) {
    return (
      <div className="grid min-h-screen place-items-center p-8 text-center">
        <div className="tc-card max-w-md">
          <h1 className="mb-2 text-lg font-semibold text-red-300">Failed to load project</h1>
          <p className="text-sm text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="animate-pulse text-sm text-slate-500">Loading ThreatCube…</div>
      </div>
    );
  }

  return <AppLayout />;
}

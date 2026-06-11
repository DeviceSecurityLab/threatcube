import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjectStore } from '@/store/useProjectStore';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { FilterBar, FilterChips } from '@/components/ui/FilterBar';
import { ThreatCubeCanvas } from '@/components/cube/ThreatCubeCanvas';
import { ThreatCellEditor } from '@/components/editor/ThreatCellEditor';

export function CubePage() {
  const cells = useProjectStore((s) => s.cells);
  const filters = useProjectStore((s) => s.filters);
  const navigate = useNavigate();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const activeCount =
    filters.stride.length + filters.risk.length + filters.status.length;

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Threat Cube"
        subtitle="Asset × Interface × STRIDE · color = risk · size = score · click axes to filter"
      />

      {cells.length === 0 ? (
        <EmptyState
          title="No threat cells yet"
          message="Create relations between assets and interfaces to populate the cube."
          action={
            <button className="tc-btn-primary" onClick={() => navigate('/relations')}>
              Go to Relations
            </button>
          }
        />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Slim filter bar */}
          <div className="border-b border-slate-800 px-4 py-2.5">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <FilterBar showChips={false} />
              </div>
              <button
                className={`tc-btn-ghost shrink-0 ${
                  showAdvanced || activeCount ? 'border-violet-600/60 text-violet-200' : ''
                }`}
                onClick={() => setShowAdvanced((v) => !v)}
              >
                Filters
                {activeCount > 0 && (
                  <span className="ml-1 rounded-full bg-violet-600 px-1.5 text-[10px] text-white">
                    {activeCount}
                  </span>
                )}
              </button>
            </div>
            {showAdvanced && (
              <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/40 p-3">
                <FilterChips />
              </div>
            )}
          </div>

          {/* Cube + editor fill the remaining height */}
          <div className="flex min-h-0 flex-1 gap-0">
            <div className="min-h-0 min-w-0 flex-1 p-3">
              <ThreatCubeCanvas />
            </div>
            <aside className="hidden w-[360px] shrink-0 overflow-hidden border-l border-slate-800 bg-slate-900/40 lg:flex lg:flex-col">
              <ThreatCellEditor />
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}

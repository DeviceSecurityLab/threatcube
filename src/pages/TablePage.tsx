import { useProjectStore } from '@/store/useProjectStore';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { FilterBar } from '@/components/ui/FilterBar';
import { ThreatCellTable } from '@/components/tables/ThreatCellTable';
import { ThreatCellEditor } from '@/components/editor/ThreatCellEditor';
import { useNavigate } from 'react-router-dom';

export function TablePage() {
  const cells = useProjectStore((s) => s.cells);
  const selectedCellId = useProjectStore((s) => s.selectedCellId);
  const navigate = useNavigate();

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Table View" subtitle="Review and edit threat cells efficiently" />

      {cells.length === 0 ? (
        <EmptyState
          title="No threat cells yet"
          message="Create relations between assets and interfaces to populate the table."
          action={
            <button className="tc-btn-primary" onClick={() => navigate('/relations')}>
              Go to Relations
            </button>
          }
        />
      ) : (
        <div className="flex min-h-0 flex-1 gap-4 p-6">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="tc-card py-3">
              <FilterBar />
            </div>
            <ThreatCellTable />
          </div>
          {selectedCellId && (
            <aside className="hidden w-[360px] shrink-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40 xl:block">
              <ThreatCellEditor />
            </aside>
          )}
        </div>
      )}
    </div>
  );
}

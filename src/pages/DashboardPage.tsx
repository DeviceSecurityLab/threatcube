import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjectStore } from '@/store/useProjectStore';
import { computeSummary } from '@/domain/summary';
import { PageHeader } from '@/components/ui/PageHeader';
import { RISK_COLORS, RISK_LABELS, RISK_LEVELS, STATUS_LABELS } from '@/domain/risk';
import { STRIDE_CATEGORIES, STRIDE_LABELS } from '@/domain/stride';
import type { CubeFilters } from '@/store/useProjectStore';

function StatCard({
  label,
  value,
  accent,
  onClick,
}: {
  label: string;
  value: number;
  accent?: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`tc-card text-left transition-colors ${
        onClick ? 'hover:border-slate-700 hover:bg-slate-900' : 'cursor-default'
      }`}
    >
      <div className="text-xs uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-1 text-3xl font-semibold" style={{ color: accent ?? '#e2e8f0' }}>
        {value}
      </div>
    </button>
  );
}

export function DashboardPage() {
  const { assets, interfaces, cells, meta } = useProjectStore();
  const setFilters = useProjectStore((s) => s.setFilters);
  const clearFilters = useProjectStore((s) => s.clearFilters);
  const navigate = useNavigate();

  const summary = useMemo(() => computeSummary(cells), [cells]);

  const goToCubeWith = (patch: Partial<CubeFilters>) => {
    clearFilters();
    setFilters(patch);
    navigate('/cube');
  };

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle={meta?.name ?? 'ThreatCube'}
        actions={
          <button className="tc-btn-primary" onClick={() => navigate('/cube')}>
            Open 3D Cube
          </button>
        }
      />

      <div className="space-y-6 p-6">
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard label="Assets" value={assets.length} onClick={() => navigate('/assets')} />
          <StatCard
            label="Interfaces"
            value={interfaces.length}
            onClick={() => navigate('/interfaces')}
          />
          <StatCard label="Threat cells" value={cells.length} onClick={() => navigate('/table')} />
          <StatCard
            label="High / Critical"
            value={summary.highOrCritical}
            accent={RISK_COLORS.high}
            onClick={() => goToCubeWith({ risk: ['high', 'critical'] })}
          />
          <StatCard
            label="Not assessed"
            value={summary.byRisk.not_assessed}
            accent={RISK_COLORS.not_assessed}
            onClick={() => goToCubeWith({ risk: ['not_assessed'] })}
          />
          <StatCard
            label="In review"
            value={summary.byStatus.in_review}
            accent="#38bdf8"
            onClick={() => goToCubeWith({ status: ['in_review'] })}
          />
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div className="tc-card">
            <h2 className="mb-3 text-sm font-semibold text-slate-200">Risk distribution</h2>
            <div className="space-y-2">
              {RISK_LEVELS.map((level) => {
                const count = summary.byRisk[level];
                const pct = summary.total ? (count / summary.total) * 100 : 0;
                return (
                  <button
                    key={level}
                    onClick={() => goToCubeWith({ risk: [level] })}
                    className="block w-full text-left"
                  >
                    <div className="mb-1 flex justify-between text-xs text-slate-400">
                      <span>{RISK_LABELS[level]}</span>
                      <span>{count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: RISK_COLORS[level] }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="tc-card">
            <h2 className="mb-3 text-sm font-semibold text-slate-200">Quick filters</h2>
            <div className="flex flex-wrap gap-2">
              <button
                className="tc-btn-ghost"
                onClick={() => goToCubeWith({ risk: ['high', 'critical'] })}
              >
                High risk only
              </button>
              <button
                className="tc-btn-ghost"
                onClick={() => goToCubeWith({ risk: ['not_assessed'] })}
              >
                Not assessed only
              </button>
              <button
                className="tc-btn-ghost"
                onClick={() => goToCubeWith({ status: ['in_review'] })}
              >
                In review only
              </button>
            </div>

            <h3 className="mb-2 mt-4 text-xs uppercase tracking-wide text-slate-500">By STRIDE</h3>
            <div className="flex flex-wrap gap-2">
              {STRIDE_CATEGORIES.map((s) => (
                <button
                  key={s}
                  className="tc-chip border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                  onClick={() => goToCubeWith({ stride: [s] })}
                >
                  {STRIDE_LABELS[s]}
                </button>
              ))}
            </div>

            <h3 className="mb-2 mt-4 text-xs uppercase tracking-wide text-slate-500">By status</h3>
            <div className="flex flex-wrap gap-2">
              {(['not_started', 'mitigation_defined', 'accepted', 'closed'] as const).map((st) => (
                <button
                  key={st}
                  className="tc-chip border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                  onClick={() => goToCubeWith({ status: [st] })}
                >
                  {STATUS_LABELS[st]}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

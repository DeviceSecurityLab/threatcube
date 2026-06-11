import { useProjectStore } from '@/store/useProjectStore';
import { STRIDE_CATEGORIES, STRIDE_LABELS } from '@/domain/stride';
import { RISK_COLORS, RISK_LABELS, RISK_LEVELS, STATUS_LABELS, STATUS_LEVELS } from '@/domain/risk';
import { hasActiveFilters } from '@/store/selectors';
import type { RiskLevel, StrideCategory, ThreatStatus } from '@/domain/types';

function toggle<T>(arr: T[], value: T): T[] {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
}

/** Search + asset/interface selects + active chips. Chip groups via `showChips`. */
export function FilterBar({ showChips = true }: { showChips?: boolean }) {
  const { assets, interfaces, filters } = useProjectStore();
  const setFilters = useProjectStore((s) => s.setFilters);
  const clearFilters = useProjectStore((s) => s.clearFilters);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          className="tc-input max-w-xs flex-1"
          placeholder="Search threats…"
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
        />
        <select
          className="tc-input w-auto"
          value=""
          onChange={(e) => e.target.value && setFilters({ assetIds: [e.target.value] })}
        >
          <option value="">Filter by asset…</option>
          {assets.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <select
          className="tc-input w-auto"
          value=""
          onChange={(e) => e.target.value && setFilters({ interfaceIds: [e.target.value] })}
        >
          <option value="">Filter by interface…</option>
          {interfaces.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-xs text-slate-400">
          <input
            type="checkbox"
            checked={filters.hideNotApplicable}
            onChange={(e) => setFilters({ hideNotApplicable: e.target.checked })}
          />
          Hide N/A
        </label>
        {hasActiveFilters(filters) && (
          <button className="text-xs text-violet-300 hover:text-violet-200" onClick={clearFilters}>
            Clear all
          </button>
        )}
      </div>

      <ActiveChips />

      {showChips && <FilterChips />}
    </div>
  );
}

/** Active asset/interface filter chips (always shown). */
export function ActiveChips() {
  const { assets, interfaces, filters } = useProjectStore();
  const setFilters = useProjectStore((s) => s.setFilters);

  if (filters.assetIds.length === 0 && filters.interfaceIds.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {filters.assetIds.map((id) => (
        <button
          key={id}
          className="tc-chip bg-violet-600/20 text-violet-200"
          onClick={() => setFilters({ assetIds: filters.assetIds.filter((x) => x !== id) })}
        >
          {assets.find((a) => a.id === id)?.name ?? id} ✕
        </button>
      ))}
      {filters.interfaceIds.map((id) => (
        <button
          key={id}
          className="tc-chip bg-sky-600/20 text-sky-200"
          onClick={() => setFilters({ interfaceIds: filters.interfaceIds.filter((x) => x !== id) })}
        >
          {interfaces.find((i) => i.id === id)?.name ?? id} ✕
        </button>
      ))}
    </div>
  );
}

/** STRIDE / Risk / Status multi-select chip groups. */
export function FilterChips() {
  const filters = useProjectStore((s) => s.filters);
  const setFilters = useProjectStore((s) => s.setFilters);

  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2">
      <ChipGroup<StrideCategory>
        label="STRIDE"
        values={STRIDE_CATEGORIES}
        active={filters.stride}
        render={(s) => STRIDE_LABELS[s]}
        onToggle={(s) => setFilters({ stride: toggle(filters.stride, s) })}
      />
      <ChipGroup<RiskLevel>
        label="Risk"
        values={RISK_LEVELS}
        active={filters.risk}
        render={(r) => RISK_LABELS[r]}
        color={(r) => RISK_COLORS[r]}
        onToggle={(r) => setFilters({ risk: toggle(filters.risk, r) })}
      />
      <ChipGroup<ThreatStatus>
        label="Status"
        values={STATUS_LEVELS}
        active={filters.status}
        render={(s) => STATUS_LABELS[s]}
        onToggle={(s) => setFilters({ status: toggle(filters.status, s) })}
      />
    </div>
  );
}

function ChipGroup<T extends string>({
  label,
  values,
  active,
  render,
  color,
  onToggle,
}: {
  label: string;
  values: readonly T[];
  active: T[];
  render: (v: T) => string;
  color?: (v: T) => string;
  onToggle: (v: T) => void;
}) {
  return (
    <div>
      <div className="mb-1 text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {values.map((v) => {
          const on = active.includes(v);
          const c = color?.(v);
          return (
            <button
              key={v}
              onClick={() => onToggle(v)}
              className="tc-chip border transition-colors"
              style={
                on
                  ? {
                      backgroundColor: c ? `${c}33` : 'rgb(124 58 237 / 0.25)',
                      color: c ?? '#ddd6fe',
                      borderColor: c ? `${c}66` : 'rgb(124 58 237 / 0.5)',
                    }
                  : {
                      backgroundColor: 'rgb(30 41 59 / 0.6)',
                      color: '#94a3b8',
                      borderColor: 'rgb(51 65 85)',
                    }
              }
            >
              {render(v)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { useProjectStore } from '@/store/useProjectStore';
import { buildLookup, filterCells } from '@/store/selectors';
import { STRIDE_LABELS } from '@/domain/stride';
import {
  RISK_LABELS,
  RISK_LEVELS,
  RISK_ORDER,
  STATUS_LABELS,
  STATUS_LEVELS,
} from '@/domain/risk';
import { RiskBadge, StatusBadge } from '@/components/ui/Badge';
import type { RiskLevel, ThreatCell, ThreatStatus } from '@/domain/types';

type SortKey = 'asset' | 'interface' | 'stride' | 'risk' | 'status' | 'updated';

export function ThreatCellTable() {
  const { cells, assets, interfaces, filters, selectedCellId } = useProjectStore();
  const selectCell = useProjectStore((s) => s.selectCell);
  const updateCell = useProjectStore((s) => s.updateCell);

  const lookup = useMemo(() => buildLookup(assets, interfaces), [assets, interfaces]);
  const visible = useMemo(() => filterCells(cells, filters, lookup), [cells, filters, lookup]);

  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'risk', dir: -1 });

  const sorted = useMemo(() => {
    const rows = [...visible];
    rows.sort((a, b) => {
      const v = compare(a, b, sort.key, lookup);
      return v * sort.dir;
    });
    return rows;
  }, [visible, sort, lookup]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: (s.dir * -1) as 1 | -1 } : { key, dir: 1 }));

  const arrow = (key: SortKey) => (sort.key === key ? (sort.dir === 1 ? ' ▲' : ' ▼') : '');

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800">
      <div className="tc-scroll max-h-[calc(100vh-16rem)] overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-slate-900 text-left text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <Th onClick={() => toggleSort('asset')}>Asset{arrow('asset')}</Th>
              <Th onClick={() => toggleSort('interface')}>Interface{arrow('interface')}</Th>
              <Th onClick={() => toggleSort('stride')}>STRIDE{arrow('stride')}</Th>
              <th className="px-3 py-2.5">Title</th>
              <Th onClick={() => toggleSort('risk')}>Risk{arrow('risk')}</Th>
              <Th onClick={() => toggleSort('status')}>Status{arrow('status')}</Th>
              <th className="px-3 py-2.5">Reviewer</th>
              <Th onClick={() => toggleSort('updated')}>Updated{arrow('updated')}</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {sorted.map((c) => (
              <tr
                key={c.id}
                onClick={() => selectCell(c.id)}
                className={`cursor-pointer ${
                  c.id === selectedCellId ? 'bg-violet-600/10' : 'hover:bg-slate-900/50'
                }`}
              >
                <td className="px-3 py-2 text-slate-200">{lookup.assetName(c.assetId)}</td>
                <td className="px-3 py-2 text-slate-300">{lookup.ifaceName(c.interfaceId)}</td>
                <td className="px-3 py-2 text-slate-400">{STRIDE_LABELS[c.stride]}</td>
                <td className="px-3 py-2 text-slate-300">
                  {c.title || <span className="text-slate-600">—</span>}
                </td>
                <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                  <select
                    className="cursor-pointer rounded border-0 bg-transparent text-xs focus:outline-none"
                    value={c.riskLevel}
                    onChange={(e) => updateCell(c.id, { riskLevel: e.target.value as RiskLevel })}
                  >
                    {RISK_LEVELS.map((r) => (
                      <option key={r} value={r} className="bg-slate-900 text-slate-200">
                        {RISK_LABELS[r]}
                      </option>
                    ))}
                  </select>
                  <div className="-mt-1">
                    <RiskBadge level={c.riskLevel} />
                  </div>
                </td>
                <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                  <select
                    className="cursor-pointer rounded border-0 bg-transparent text-xs focus:outline-none"
                    value={c.status}
                    onChange={(e) => updateCell(c.id, { status: e.target.value as ThreatStatus })}
                  >
                    {STATUS_LEVELS.map((s) => (
                      <option key={s} value={s} className="bg-slate-900 text-slate-200">
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                  <div className="-mt-1">
                    <StatusBadge status={c.status} />
                  </div>
                </td>
                <td className="px-3 py-2 text-slate-400">{c.reviewer || '—'}</td>
                <td className="px-3 py-2 text-xs text-slate-500">{formatDate(c.updatedAt)}</td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-10 text-center text-slate-500">
                  No threat cells match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <th
      className="cursor-pointer select-none px-3 py-2.5 hover:text-slate-200"
      onClick={onClick}
    >
      {children}
    </th>
  );
}

function compare(
  a: ThreatCell,
  b: ThreatCell,
  key: SortKey,
  lookup: ReturnType<typeof buildLookup>,
): number {
  switch (key) {
    case 'asset':
      return lookup.assetName(a.assetId).localeCompare(lookup.assetName(b.assetId));
    case 'interface':
      return lookup.ifaceName(a.interfaceId).localeCompare(lookup.ifaceName(b.interfaceId));
    case 'stride':
      return STRIDE_LABELS[a.stride].localeCompare(STRIDE_LABELS[b.stride]);
    case 'risk':
      return RISK_ORDER[a.riskLevel] - RISK_ORDER[b.riskLevel];
    case 'status':
      return a.status.localeCompare(b.status);
    case 'updated':
      return a.updatedAt.localeCompare(b.updatedAt);
  }
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString();
  } catch {
    return iso;
  }
}

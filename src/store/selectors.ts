import type {
  Asset,
  InterfaceFlow,
  ThreatCell,
} from '@/domain/types';
import type { CubeFilters } from './useProjectStore';
import { STRIDE_LABELS } from '@/domain/stride';

export interface CellLookup {
  assetById: Map<string, Asset>;
  ifaceById: Map<string, InterfaceFlow>;
  assetName: (id: string) => string;
  ifaceName: (id: string) => string;
}

export function buildLookup(assets: Asset[], interfaces: InterfaceFlow[]): CellLookup {
  const assetById = new Map(assets.map((a) => [a.id, a]));
  const ifaceById = new Map(interfaces.map((i) => [i.id, i]));
  return {
    assetById,
    ifaceById,
    assetName: (id) => assetById.get(id)?.name ?? 'Unknown asset',
    ifaceName: (id) => ifaceById.get(id)?.name ?? 'Unknown interface',
  };
}

/** Apply the active filters to a list of threat cells. */
export function filterCells(
  cells: ThreatCell[],
  filters: CubeFilters,
  lookup: CellLookup,
): ThreatCell[] {
  const search = filters.search.trim().toLowerCase();
  const assetSet = new Set(filters.assetIds);
  const ifaceSet = new Set(filters.interfaceIds);
  const strideSet = new Set(filters.stride);
  const riskSet = new Set(filters.risk);
  const statusSet = new Set(filters.status);

  return cells.filter((c) => {
    if (filters.hideNotApplicable && c.status === 'not_applicable') return false;
    if (assetSet.size && !assetSet.has(c.assetId)) return false;
    if (ifaceSet.size && !ifaceSet.has(c.interfaceId)) return false;
    if (strideSet.size && !strideSet.has(c.stride)) return false;
    if (riskSet.size && !riskSet.has(c.riskLevel)) return false;
    if (statusSet.size && !statusSet.has(c.status)) return false;
    if (search) {
      const haystack = [
        lookup.assetName(c.assetId),
        lookup.ifaceName(c.interfaceId),
        STRIDE_LABELS[c.stride],
        c.title,
        c.scenario,
        c.notes,
        c.reviewer,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });
}

export const hasActiveFilters = (f: CubeFilters): boolean =>
  f.assetIds.length > 0 ||
  f.interfaceIds.length > 0 ||
  f.stride.length > 0 ||
  f.risk.length > 0 ||
  f.status.length > 0 ||
  f.search.trim().length > 0 ||
  !f.hideNotApplicable;

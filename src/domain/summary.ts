import type { RiskLevel, ThreatCell, ThreatStatus } from './types';
import { RISK_LEVELS, STATUS_LEVELS, isHighOrCritical } from './risk';

export interface ThreatSummary {
  total: number;
  byRisk: Record<RiskLevel, number>;
  byStatus: Record<ThreatStatus, number>;
  highOrCritical: number;
}

/** Aggregate counts over a set of threat cells (used by Dashboard, reports). */
export function computeSummary(cells: ThreatCell[]): ThreatSummary {
  const byRisk = Object.fromEntries(RISK_LEVELS.map((r) => [r, 0])) as Record<RiskLevel, number>;
  const byStatus = Object.fromEntries(STATUS_LEVELS.map((s) => [s, 0])) as Record<
    ThreatStatus,
    number
  >;

  let highOrCritical = 0;
  for (const c of cells) {
    byRisk[c.riskLevel] += 1;
    byStatus[c.status] += 1;
    if (isHighOrCritical(c.riskLevel)) highOrCritical += 1;
  }

  return { total: cells.length, byRisk, byStatus, highOrCritical };
}

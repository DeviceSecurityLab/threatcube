import type { ProjectSnapshot } from '@/domain/types';
import { STRIDE_LABELS } from '@/domain/stride';
import { RISK_LABELS, STATUS_LABELS } from '@/domain/risk';

const CSV_COLUMNS = [
  'Asset',
  'Interface',
  'STRIDE',
  'Title',
  'Risk',
  'Risk Score',
  'Status',
  'Reviewer',
  'Scenario',
  'Impact',
  'Existing Controls',
  'Required Mitigation',
  'Notes',
  'Updated',
] as const;

function escapeCsv(value: string | number | undefined): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Flat CSV of every threat cell. See spec.md section 8.6 / 8.7. */
export function exportCsv(snapshot: ProjectSnapshot): string {
  const assetName = new Map(snapshot.assets.map((a) => [a.id, a.name]));
  const ifaceName = new Map(snapshot.interfaces.map((i) => [i.id, i.name]));

  const rows = snapshot.cells.map((c) =>
    [
      assetName.get(c.assetId) ?? c.assetId,
      ifaceName.get(c.interfaceId) ?? c.interfaceId,
      STRIDE_LABELS[c.stride],
      c.title,
      RISK_LABELS[c.riskLevel],
      c.riskScore,
      STATUS_LABELS[c.status],
      c.reviewer,
      c.scenario,
      c.impact,
      c.existingControls,
      c.requiredMitigation,
      c.notes,
      c.updatedAt,
    ]
      .map(escapeCsv)
      .join(','),
  );

  return [CSV_COLUMNS.join(','), ...rows].join('\r\n');
}

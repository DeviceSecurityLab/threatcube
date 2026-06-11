import type { ProjectSnapshot, ThreatCell } from '@/domain/types';
import { STRIDE_LABELS } from '@/domain/stride';
import { RISK_LABELS, STATUS_LABELS, RISK_ORDER, isHighOrCritical } from '@/domain/risk';
import { computeSummary } from '@/domain/summary';

const mdEscapeCell = (value: string | undefined): string =>
  (value ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

const orEmpty = (value: string | undefined): string => (value && value.trim() ? value : '_(none)_');

/** Human-readable Markdown report. See spec.md section 9. */
export function exportMarkdown(snapshot: ProjectSnapshot): string {
  const assetName = new Map(snapshot.assets.map((a) => [a.id, a.name]));
  const ifaceName = new Map(snapshot.interfaces.map((i) => [i.id, i.name]));
  const summary = computeSummary(snapshot.cells);

  const name = (c: ThreatCell) => ({
    asset: assetName.get(c.assetId) ?? c.assetId,
    iface: ifaceName.get(c.interfaceId) ?? c.interfaceId,
  });

  const lines: string[] = [];
  lines.push(`# ThreatCube Report`);
  lines.push('');
  lines.push(`_${snapshot.meta.name}_`);
  if (snapshot.meta.description) {
    lines.push('');
    lines.push(snapshot.meta.description);
  }
  lines.push('');
  lines.push(`## Summary`);
  lines.push('');
  lines.push(`- Assets: ${snapshot.assets.length}`);
  lines.push(`- Interfaces: ${snapshot.interfaces.length}`);
  lines.push(`- Threat cells: ${snapshot.cells.length}`);
  lines.push(`- High/Critical risks: ${summary.highOrCritical}`);
  lines.push(`- Not assessed: ${summary.byRisk.not_assessed}`);
  lines.push(`- In review: ${summary.byStatus.in_review}`);
  lines.push('');

  // High and critical risk table.
  const highRisks = snapshot.cells
    .filter((c) => isHighOrCritical(c.riskLevel))
    .sort((a, b) => RISK_ORDER[b.riskLevel] - RISK_ORDER[a.riskLevel]);

  lines.push(`## High and Critical Risks`);
  lines.push('');
  if (highRisks.length === 0) {
    lines.push('_No high or critical risks recorded._');
  } else {
    lines.push(`| Asset | Interface | STRIDE | Risk | Status | Threat |`);
    lines.push(`|---|---|---|---|---|---|`);
    for (const c of highRisks) {
      const n = name(c);
      lines.push(
        `| ${mdEscapeCell(n.asset)} | ${mdEscapeCell(n.iface)} | ${STRIDE_LABELS[c.stride]} | ${
          RISK_LABELS[c.riskLevel]
        } | ${STATUS_LABELS[c.status]} | ${mdEscapeCell(c.title)} |`,
      );
    }
  }
  lines.push('');

  // Detailed threats (anything assessed or with content), most severe first.
  const detailed = snapshot.cells
    .filter(
      (c) =>
        c.riskLevel !== 'not_assessed' ||
        c.title ||
        c.scenario ||
        c.status !== 'not_started',
    )
    .sort((a, b) => RISK_ORDER[b.riskLevel] - RISK_ORDER[a.riskLevel]);

  lines.push(`## Threat Details`);
  lines.push('');
  if (detailed.length === 0) {
    lines.push('_No assessed threats yet._');
    lines.push('');
  }
  for (const c of detailed) {
    const n = name(c);
    lines.push(`### ${n.asset} × ${n.iface} × ${STRIDE_LABELS[c.stride]}`);
    lines.push('');
    if (c.title) lines.push(`**${c.title}**`);
    lines.push('');
    lines.push(`- Risk: ${RISK_LABELS[c.riskLevel]}`);
    lines.push(`- Status: ${STATUS_LABELS[c.status]}`);
    if (c.reviewer) lines.push(`- Reviewer: ${c.reviewer}`);
    lines.push(`- Scenario: ${orEmpty(c.scenario)}`);
    lines.push(`- Impact: ${orEmpty(c.impact)}`);
    lines.push(`- Existing Controls: ${orEmpty(c.existingControls)}`);
    lines.push(`- Required Mitigation: ${orEmpty(c.requiredMitigation)}`);
    lines.push(`- Notes: ${orEmpty(c.notes)}`);
    lines.push('');
  }

  return lines.join('\n');
}

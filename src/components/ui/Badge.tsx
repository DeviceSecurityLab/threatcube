import type { RiskLevel, ThreatStatus } from '@/domain/types';
import { RISK_COLORS, RISK_LABELS, STATUS_LABELS } from '@/domain/risk';

export function RiskBadge({ level }: { level: RiskLevel }) {
  const color = RISK_COLORS[level];
  return (
    <span
      className="tc-chip"
      style={{
        backgroundColor: `${color}22`,
        color,
        border: `1px solid ${color}55`,
      }}
    >
      <span
        className="mr-1 inline-block h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
        aria-hidden
      />
      {RISK_LABELS[level]}
    </span>
  );
}

const STATUS_STYLES: Record<ThreatStatus, string> = {
  not_started: 'bg-slate-800 text-slate-300 border border-slate-700',
  in_review: 'bg-sky-950/50 text-sky-300 border border-sky-800/60',
  mitigation_defined: 'bg-indigo-950/50 text-indigo-300 border border-indigo-800/60',
  accepted: 'bg-emerald-950/50 text-emerald-300 border border-emerald-800/60',
  closed: 'bg-slate-800/60 text-slate-400 border border-slate-700',
  not_applicable: 'bg-slate-900 text-slate-500 border border-slate-800',
};

export function StatusBadge({ status }: { status: ThreatStatus }) {
  return <span className={`tc-chip ${STATUS_STYLES[status]}`}>{STATUS_LABELS[status]}</span>;
}

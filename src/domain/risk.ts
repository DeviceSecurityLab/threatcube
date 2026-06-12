import type { RiskLevel, ThreatStatus, Criticality, InteractionType } from './types';

export const RISK_LEVELS: RiskLevel[] = ['not_assessed', 'low', 'medium', 'high', 'critical'];

export const RISK_LABELS: Record<RiskLevel, string> = {
  not_assessed: 'Not assessed',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

// Hex colors used by both three.js meshes and HTML legends/badges.
export const RISK_COLORS: Record<RiskLevel, string> = {
  not_assessed: '#9ca3af',
  low: '#22c55e',
  medium: '#f59e0b',
  high: '#ef4444',
  critical: '#d946ef',
};

// Numeric ordering for sorting / comparisons.
export const RISK_ORDER: Record<RiskLevel, number> = {
  not_assessed: 0,
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

export const isHighOrCritical = (r: RiskLevel): boolean => r === 'high' || r === 'critical';

export const STATUS_LEVELS: ThreatStatus[] = [
  'not_started',
  'in_review',
  'mitigation_defined',
  'accepted',
  'closed',
  'not_applicable',
];

export const STATUS_LABELS: Record<ThreatStatus, string> = {
  not_started: 'Not started',
  in_review: 'In review',
  mitigation_defined: 'Mitigation defined',
  accepted: 'Accepted',
  closed: 'Closed',
  not_applicable: 'Not applicable',
};

export const CRITICALITY_LEVELS: Criticality[] = ['low', 'medium', 'high', 'critical'];

export const CRITICALITY_LABELS: Record<Criticality, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export const INTERACTION_TYPES: InteractionType[] = [
  'read',
  'write',
  'transfer',
  'execute',
  'sign',
  'verify',
  'manage',
  'store',
];

/**
 * Map a risk score (0-100) to a relative mesh size factor (0.4 - 1.0).
 * Falls back to the risk level when no explicit score is present.
 */
export function riskScoreToSize(score: number | undefined, level: RiskLevel): number {
  if (typeof score === 'number' && score > 0) {
    const clamped = Math.max(0, Math.min(100, score));
    return 0.4 + (clamped / 100) * 0.6;
  }
  // Derive a reasonable size from the qualitative level.
  const byLevel: Record<RiskLevel, number> = {
    not_assessed: 0.45,
    low: 0.55,
    medium: 0.7,
    high: 0.85,
    critical: 1.0,
  };
  return byLevel[level];
}

/** Opacity encoding for status. See spec.md section 7.2. */
export function statusToOpacity(status: ThreatStatus): number {
  switch (status) {
    case 'not_started':
      return 0.35;
    case 'closed':
      return 0.5;
    case 'not_applicable':
      return 0.12;
    default:
      return 0.92;
  }
}

/** Convert a free-text label like "store/manage" to a primary InteractionType. */
export function parseInteraction(text: string): InteractionType {
  const first = text.toLowerCase().split(/[\s/]+/)[0] as InteractionType;
  return INTERACTION_TYPES.includes(first) ? first : 'manage';
}

import type {
  AssetInterfaceRelation,
  StrideCategory,
  ThreatCell,
  ThreatStatus,
  RiskLevel,
} from './types';

export const STRIDE_CATEGORIES: StrideCategory[] = [
  'spoofing',
  'tampering',
  'repudiation',
  'information_disclosure',
  'denial_of_service',
  'elevation_of_privilege',
];

export const STRIDE_LABELS: Record<StrideCategory, string> = {
  spoofing: 'Spoofing',
  tampering: 'Tampering',
  repudiation: 'Repudiation',
  information_disclosure: 'Information Disclosure',
  denial_of_service: 'Denial of Service',
  elevation_of_privilege: 'Elevation of Privilege',
};

// Short axis labels keep the 3D view readable.
export const STRIDE_SHORT: Record<StrideCategory, string> = {
  spoofing: 'S',
  tampering: 'T',
  repudiation: 'R',
  information_disclosure: 'I',
  denial_of_service: 'D',
  elevation_of_privilege: 'E',
};

export const strideIndex = (s: StrideCategory): number => STRIDE_CATEGORIES.indexOf(s);

const isoNow = () => new Date().toISOString();

const makeId = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
};

/**
 * Generate the six STRIDE threat cells for a relation.
 * Existing cells (matched by assetId+interfaceId+stride) are preserved and
 * never duplicated. See spec.md section 6.
 */
export function generateStrideCells(
  relation: AssetInterfaceRelation,
  existingCells: ThreatCell[] = [],
): ThreatCell[] {
  const existingKeys = new Set(
    existingCells
      .filter((c) => c.assetId === relation.assetId && c.interfaceId === relation.interfaceId)
      .map((c) => c.stride),
  );

  const now = isoNow();
  const defaultRisk: RiskLevel = 'not_assessed';
  const defaultStatus: ThreatStatus = 'not_started';

  return STRIDE_CATEGORIES.filter((stride) => !existingKeys.has(stride)).map((stride) => ({
    id: makeId(),
    assetId: relation.assetId,
    interfaceId: relation.interfaceId,
    relationId: relation.id,
    stride,
    riskLevel: defaultRisk,
    status: defaultStatus,
    createdAt: now,
    updatedAt: now,
  }));
}

export { makeId, isoNow };

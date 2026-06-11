import { describe, it, expect } from 'vitest';
import { generateStrideCells, STRIDE_CATEGORIES } from '@/domain/stride';
import type { AssetInterfaceRelation } from '@/domain/types';

const relation: AssetInterfaceRelation = {
  id: 'rel-1',
  assetId: 'asset-1',
  interfaceId: 'iface-1',
  interactionType: 'sign',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('generateStrideCells', () => {
  it('creates exactly six cells, one per STRIDE category', () => {
    const cells = generateStrideCells(relation);
    expect(cells).toHaveLength(6);
    expect(new Set(cells.map((c) => c.stride))).toEqual(new Set(STRIDE_CATEGORIES));
  });

  it('applies the default risk level and status', () => {
    const cells = generateStrideCells(relation);
    for (const c of cells) {
      expect(c.riskLevel).toBe('not_assessed');
      expect(c.status).toBe('not_started');
      expect(c.assetId).toBe('asset-1');
      expect(c.interfaceId).toBe('iface-1');
      expect(c.relationId).toBe('rel-1');
    }
  });

  it('does not duplicate cells that already exist for the same asset/interface', () => {
    const first = generateStrideCells(relation);
    const second = generateStrideCells(relation, first);
    expect(second).toHaveLength(0);
  });

  it('only fills in the missing STRIDE categories', () => {
    const [spoofing, tampering, ...rest] = generateStrideCells(relation);
    void spoofing;
    void tampering;
    // Keep only 4 existing -> 2 should be regenerated.
    const partial = rest;
    const regenerated = generateStrideCells(relation, partial);
    expect(regenerated).toHaveLength(2);
    expect(new Set(regenerated.map((c) => c.stride))).toEqual(
      new Set(['spoofing', 'tampering']),
    );
  });

  it('ignores existing cells from a different asset/interface pair', () => {
    const other = generateStrideCells({ ...relation, assetId: 'asset-2' });
    const cells = generateStrideCells(relation, other);
    expect(cells).toHaveLength(6);
  });
});

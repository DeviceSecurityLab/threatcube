import Dexie, { type Table } from 'dexie';
import type {
  Asset,
  AssetInterfaceRelation,
  InterfaceFlow,
  ProjectMeta,
  ThreatCell,
} from '@/domain/types';

// Local-first persistence via IndexedDB. See spec.md section 4.
export class ThreatCubeDB extends Dexie {
  assets!: Table<Asset, string>;
  interfaces!: Table<InterfaceFlow, string>;
  relations!: Table<AssetInterfaceRelation, string>;
  cells!: Table<ThreatCell, string>;
  meta!: Table<ProjectMeta, string>;

  constructor() {
    super('threatcube');
    this.version(1).stores({
      // Only index fields used for lookups/filtering.
      assets: 'id, name, criticality, type',
      interfaces: 'id, name, type',
      relations: 'id, assetId, interfaceId',
      cells: 'id, assetId, interfaceId, relationId, stride, riskLevel, status',
      meta: 'id',
    });
  }
}

export const db = new ThreatCubeDB();

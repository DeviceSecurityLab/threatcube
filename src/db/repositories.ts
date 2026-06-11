import { db } from './dexie';
import type {
  Asset,
  AssetInterfaceRelation,
  InterfaceFlow,
  ProjectMeta,
  ProjectSnapshot,
  ThreatCell,
} from '@/domain/types';
import { buildSeedSnapshot } from '@/domain/seedData';

// Thin repository layer over Dexie tables. The Zustand store calls these.

export const assetRepo = {
  all: () => db.assets.toArray(),
  put: (a: Asset) => db.assets.put(a),
  bulkPut: (a: Asset[]) => db.assets.bulkPut(a),
  remove: (id: string) => db.assets.delete(id),
};

export const interfaceRepo = {
  all: () => db.interfaces.toArray(),
  put: (i: InterfaceFlow) => db.interfaces.put(i),
  bulkPut: (i: InterfaceFlow[]) => db.interfaces.bulkPut(i),
  remove: (id: string) => db.interfaces.delete(id),
};

export const relationRepo = {
  all: () => db.relations.toArray(),
  put: (r: AssetInterfaceRelation) => db.relations.put(r),
  bulkPut: (r: AssetInterfaceRelation[]) => db.relations.bulkPut(r),
  remove: (id: string) => db.relations.delete(id),
};

export const cellRepo = {
  all: () => db.cells.toArray(),
  put: (c: ThreatCell) => db.cells.put(c),
  bulkPut: (c: ThreatCell[]) => db.cells.bulkPut(c),
  remove: (id: string) => db.cells.delete(id),
  bulkRemove: (ids: string[]) => db.cells.bulkDelete(ids),
};

export const metaRepo = {
  get: () => db.meta.toCollection().first(),
  put: (m: ProjectMeta) => db.meta.put(m),
};

/** Load the full project snapshot from IndexedDB. */
export async function loadSnapshot(): Promise<ProjectSnapshot | null> {
  const meta = await metaRepo.get();
  if (!meta) return null;
  const [assets, interfaces, relations, cells] = await Promise.all([
    assetRepo.all(),
    interfaceRepo.all(),
    relationRepo.all(),
    cellRepo.all(),
  ]);
  return {
    meta,
    assets,
    interfaces,
    relations,
    cells,
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
  };
}

/** Replace all persisted data with the given snapshot. */
export async function replaceAll(snapshot: ProjectSnapshot): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    await Promise.all([
      db.assets.clear(),
      db.interfaces.clear(),
      db.relations.clear(),
      db.cells.clear(),
      db.meta.clear(),
    ]);
    await Promise.all([
      db.assets.bulkPut(snapshot.assets),
      db.interfaces.bulkPut(snapshot.interfaces),
      db.relations.bulkPut(snapshot.relations),
      db.cells.bulkPut(snapshot.cells),
      db.meta.put(snapshot.meta),
    ]);
  });
}

/** Remove every record from the database. */
export async function clearAll(): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    await Promise.all([
      db.assets.clear(),
      db.interfaces.clear(),
      db.relations.clear(),
      db.cells.clear(),
      db.meta.clear(),
    ]);
  });
}

/** Seed the database with the sample medical-device project. */
export async function seedDatabase(): Promise<ProjectSnapshot> {
  const snapshot = buildSeedSnapshot();
  await replaceAll(snapshot);
  return snapshot;
}

/** Seed only if the database is currently empty. Returns the active snapshot. */
export async function ensureSeeded(): Promise<ProjectSnapshot> {
  const existing = await loadSnapshot();
  if (existing) return existing;
  return seedDatabase();
}

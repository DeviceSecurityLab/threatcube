import type { ProjectSnapshot } from '@/domain/types';

/** Serialize the full project to pretty-printed JSON. */
export function exportJson(snapshot: ProjectSnapshot): string {
  const payload: ProjectSnapshot = {
    ...snapshot,
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
  };
  return JSON.stringify(payload, null, 2);
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Reject objects that carry a `__proto__` / `constructor` / `prototype` own key.
 * Imported records are untrusted, persisted to IndexedDB, and later spread into
 * new objects, so we strip the classic prototype-pollution vectors at the
 * trust boundary rather than relying on every downstream consumer to be safe.
 */
const hasPollutingKey = (obj: Record<string, unknown>): boolean =>
  Object.prototype.hasOwnProperty.call(obj, '__proto__') ||
  Object.prototype.hasOwnProperty.call(obj, 'constructor') ||
  Object.prototype.hasOwnProperty.call(obj, 'prototype');

function assertRecordArray(value: unknown, field: string): Record<string, unknown>[] {
  if (!Array.isArray(value)) {
    throw new Error(`Invalid ThreatCube project file: "${field}" must be an array.`);
  }
  for (const item of value) {
    if (!isPlainObject(item)) {
      throw new Error(`Invalid ThreatCube project file: "${field}" contains a non-object entry.`);
    }
    if (hasPollutingKey(item)) {
      throw new Error(`Invalid ThreatCube project file: "${field}" contains an unsafe key.`);
    }
  }
  return value as Record<string, unknown>[];
}

/** Parse and validate a JSON project snapshot. Throws on malformed or unsafe input. */
export function parseJsonSnapshot(text: string): ProjectSnapshot {
  const data = JSON.parse(text) as unknown;
  if (!isPlainObject(data)) {
    throw new Error('Invalid ThreatCube project file: expected a JSON object.');
  }

  const { meta } = data;
  if (
    !isPlainObject(meta) ||
    hasPollutingKey(meta) ||
    typeof meta.id !== 'string' ||
    typeof meta.name !== 'string'
  ) {
    throw new Error('Invalid ThreatCube project file: missing or malformed "meta".');
  }

  const assets = assertRecordArray(data.assets, 'assets');
  const interfaces = assertRecordArray(data.interfaces, 'interfaces');
  const relations = assertRecordArray(data.relations, 'relations');
  const cells = assertRecordArray(data.cells, 'cells');

  return {
    meta,
    assets,
    interfaces,
    relations,
    cells,
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : new Date().toISOString(),
    schemaVersion: typeof data.schemaVersion === 'number' ? data.schemaVersion : 1,
  } as unknown as ProjectSnapshot;
}

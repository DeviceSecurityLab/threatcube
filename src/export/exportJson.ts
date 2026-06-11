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

/** Parse and lightly validate a JSON project snapshot. Throws on malformed input. */
export function parseJsonSnapshot(text: string): ProjectSnapshot {
  const data = JSON.parse(text) as Partial<ProjectSnapshot>;
  if (
    !data ||
    !data.meta ||
    !Array.isArray(data.assets) ||
    !Array.isArray(data.interfaces) ||
    !Array.isArray(data.relations) ||
    !Array.isArray(data.cells)
  ) {
    throw new Error('Invalid ThreatCube project file: missing required collections.');
  }
  return {
    meta: data.meta,
    assets: data.assets,
    interfaces: data.interfaces,
    relations: data.relations,
    cells: data.cells,
    exportedAt: data.exportedAt ?? new Date().toISOString(),
    schemaVersion: data.schemaVersion ?? 1,
  };
}

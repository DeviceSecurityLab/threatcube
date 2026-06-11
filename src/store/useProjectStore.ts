import { create } from 'zustand';
import type {
  Asset,
  AssetInterfaceRelation,
  InterfaceFlow,
  ProjectMeta,
  ProjectSnapshot,
  RiskLevel,
  StrideCategory,
  ThreatCell,
  ThreatStatus,
} from '@/domain/types';
import { generateStrideCells, isoNow, makeId } from '@/domain/stride';
import {
  assetRepo,
  cellRepo,
  clearAll,
  ensureSeeded,
  interfaceRepo,
  metaRepo,
  relationRepo,
  replaceAll,
  seedDatabase,
} from '@/db/repositories';

export interface CubeFilters {
  assetIds: string[];
  interfaceIds: string[];
  stride: StrideCategory[];
  risk: RiskLevel[];
  status: ThreatStatus[];
  search: string;
  hideNotApplicable: boolean;
}

const emptyFilters = (): CubeFilters => ({
  assetIds: [],
  interfaceIds: [],
  stride: [],
  risk: [],
  status: [],
  search: '',
  hideNotApplicable: true,
});

type DraftAsset = Omit<Asset, 'id' | 'createdAt' | 'updatedAt'> & Partial<Pick<Asset, 'id'>>;
type DraftInterface = Omit<InterfaceFlow, 'id' | 'createdAt' | 'updatedAt'> &
  Partial<Pick<InterfaceFlow, 'id'>>;

interface ProjectState {
  meta: ProjectMeta | null;
  assets: Asset[];
  interfaces: InterfaceFlow[];
  relations: AssetInterfaceRelation[];
  cells: ThreatCell[];
  loaded: boolean;
  selectedCellId: string | null;
  filters: CubeFilters;

  init: () => Promise<void>;
  loadSampleProject: () => Promise<void>;
  resetProject: () => Promise<void>;
  importSnapshot: (snapshot: ProjectSnapshot) => Promise<void>;
  getSnapshot: () => ProjectSnapshot;

  saveAsset: (draft: DraftAsset) => Promise<Asset>;
  deleteAsset: (id: string) => Promise<void>;

  saveInterface: (draft: DraftInterface) => Promise<InterfaceFlow>;
  deleteInterface: (id: string) => Promise<void>;

  addRelation: (
    input: Pick<AssetInterfaceRelation, 'assetId' | 'interfaceId' | 'interactionType' | 'description'>,
  ) => Promise<AssetInterfaceRelation>;
  deleteRelation: (id: string, mode: 'archive' | 'delete') => Promise<void>;

  updateCell: (id: string, patch: Partial<ThreatCell>) => Promise<void>;
  selectCell: (id: string | null) => void;

  setFilters: (patch: Partial<CubeFilters>) => void;
  clearFilters: () => void;
}

function snapshotFromState(s: ProjectState): ProjectSnapshot {
  return {
    meta:
      s.meta ?? {
        id: 'project-local',
        name: 'Untitled Project',
        createdAt: isoNow(),
        updatedAt: isoNow(),
      },
    assets: s.assets,
    interfaces: s.interfaces,
    relations: s.relations,
    cells: s.cells,
    exportedAt: isoNow(),
    schemaVersion: 1,
  };
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  meta: null,
  assets: [],
  interfaces: [],
  relations: [],
  cells: [],
  loaded: false,
  selectedCellId: null,
  filters: emptyFilters(),

  init: async () => {
    const snapshot = await ensureSeeded();
    set({
      meta: snapshot.meta,
      assets: snapshot.assets,
      interfaces: snapshot.interfaces,
      relations: snapshot.relations,
      cells: snapshot.cells,
      loaded: true,
    });
  },

  loadSampleProject: async () => {
    const snapshot = await seedDatabase();
    set({
      meta: snapshot.meta,
      assets: snapshot.assets,
      interfaces: snapshot.interfaces,
      relations: snapshot.relations,
      cells: snapshot.cells,
      selectedCellId: null,
      filters: emptyFilters(),
    });
  },

  resetProject: async () => {
    await clearAll();
    const meta: ProjectMeta = {
      id: 'project-local',
      name: 'Untitled Project',
      description: '',
      createdAt: isoNow(),
      updatedAt: isoNow(),
    };
    await metaRepo.put(meta);
    set({
      meta,
      assets: [],
      interfaces: [],
      relations: [],
      cells: [],
      selectedCellId: null,
      filters: emptyFilters(),
    });
  },

  importSnapshot: async (snapshot) => {
    await replaceAll(snapshot);
    set({
      meta: snapshot.meta,
      assets: snapshot.assets,
      interfaces: snapshot.interfaces,
      relations: snapshot.relations,
      cells: snapshot.cells,
      selectedCellId: null,
      filters: emptyFilters(),
    });
  },

  getSnapshot: () => snapshotFromState(get()),

  saveAsset: async (draft) => {
    const now = isoNow();
    const existing = draft.id ? get().assets.find((a) => a.id === draft.id) : undefined;
    const asset: Asset = {
      id: draft.id ?? makeId(),
      name: draft.name,
      description: draft.description,
      type: draft.type,
      criticality: draft.criticality,
      tags: draft.tags ?? [],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    await assetRepo.put(asset);
    set((s) => ({
      assets: existing
        ? s.assets.map((a) => (a.id === asset.id ? asset : a))
        : [...s.assets, asset],
    }));
    return asset;
  },

  deleteAsset: async (id) => {
    // Remove the asset, its relations, and the generated cells.
    const relations = get().relations.filter((r) => r.assetId === id);
    const relationIds = new Set(relations.map((r) => r.id));
    const cellIds = get()
      .cells.filter((c) => c.assetId === id)
      .map((c) => c.id);

    await Promise.all([
      assetRepo.remove(id),
      ...relations.map((r) => relationRepo.remove(r.id)),
      cellRepo.bulkRemove(cellIds),
    ]);

    set((s) => ({
      assets: s.assets.filter((a) => a.id !== id),
      relations: s.relations.filter((r) => !relationIds.has(r.id)),
      cells: s.cells.filter((c) => c.assetId !== id),
      selectedCellId: cellIds.includes(s.selectedCellId ?? '') ? null : s.selectedCellId,
    }));
  },

  saveInterface: async (draft) => {
    const now = isoNow();
    const existing = draft.id ? get().interfaces.find((i) => i.id === draft.id) : undefined;
    const iface: InterfaceFlow = {
      id: draft.id ?? makeId(),
      name: draft.name,
      description: draft.description,
      type: draft.type,
      trustBoundary: draft.trustBoundary,
      source: draft.source,
      destination: draft.destination,
      protocol: draft.protocol,
      tags: draft.tags ?? [],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    await interfaceRepo.put(iface);
    set((s) => ({
      interfaces: existing
        ? s.interfaces.map((i) => (i.id === iface.id ? iface : i))
        : [...s.interfaces, iface],
    }));
    return iface;
  },

  deleteInterface: async (id) => {
    const relations = get().relations.filter((r) => r.interfaceId === id);
    const relationIds = new Set(relations.map((r) => r.id));
    const cellIds = get()
      .cells.filter((c) => c.interfaceId === id)
      .map((c) => c.id);

    await Promise.all([
      interfaceRepo.remove(id),
      ...relations.map((r) => relationRepo.remove(r.id)),
      cellRepo.bulkRemove(cellIds),
    ]);

    set((s) => ({
      interfaces: s.interfaces.filter((i) => i.id !== id),
      relations: s.relations.filter((r) => !relationIds.has(r.id)),
      cells: s.cells.filter((c) => c.interfaceId !== id),
      selectedCellId: cellIds.includes(s.selectedCellId ?? '') ? null : s.selectedCellId,
    }));
  },

  addRelation: async (input) => {
    const now = isoNow();
    // Avoid duplicate relations for the same asset/interface/interaction.
    const dup = get().relations.find(
      (r) =>
        r.assetId === input.assetId &&
        r.interfaceId === input.interfaceId &&
        r.interactionType === input.interactionType,
    );
    if (dup) return dup;

    const relation: AssetInterfaceRelation = {
      id: makeId(),
      assetId: input.assetId,
      interfaceId: input.interfaceId,
      interactionType: input.interactionType,
      description: input.description,
      createdAt: now,
      updatedAt: now,
    };
    const newCells = generateStrideCells(relation, get().cells);

    await relationRepo.put(relation);
    await cellRepo.bulkPut(newCells);

    set((s) => ({
      relations: [...s.relations, relation],
      cells: [...s.cells, ...newCells],
    }));
    return relation;
  },

  deleteRelation: async (id, mode) => {
    const relation = get().relations.find((r) => r.id === id);
    if (!relation) return;

    // Cells generated for the same asset/interface pair, unless shared by another relation.
    const otherRelationSamePair = get().relations.some(
      (r) =>
        r.id !== id && r.assetId === relation.assetId && r.interfaceId === relation.interfaceId,
    );

    const relatedCells = get().cells.filter(
      (c) => c.assetId === relation.assetId && c.interfaceId === relation.interfaceId,
    );

    await relationRepo.remove(id);

    if (mode === 'delete' && !otherRelationSamePair) {
      const ids = relatedCells.map((c) => c.id);
      await cellRepo.bulkRemove(ids);
      set((s) => ({
        relations: s.relations.filter((r) => r.id !== id),
        cells: s.cells.filter((c) => !ids.includes(c.id)),
        selectedCellId: ids.includes(s.selectedCellId ?? '') ? null : s.selectedCellId,
      }));
      return;
    }

    // Archive: keep cells, mark as not_applicable (soft delete). spec.md section 6.
    if (mode === 'archive' && !otherRelationSamePair) {
      const now = isoNow();
      const archived = relatedCells.map((c) => ({
        ...c,
        status: 'not_applicable' as ThreatStatus,
        updatedAt: now,
      }));
      await cellRepo.bulkPut(archived);
      const archivedIds = new Set(archived.map((c) => c.id));
      set((s) => ({
        relations: s.relations.filter((r) => r.id !== id),
        cells: s.cells.map((c) => (archivedIds.has(c.id) ? { ...c, status: 'not_applicable', updatedAt: now } : c)),
      }));
      return;
    }

    // Another relation still backs this pair: just drop the relation.
    set((s) => ({ relations: s.relations.filter((r) => r.id !== id) }));
  },

  updateCell: async (id, patch) => {
    const now = isoNow();
    const current = get().cells.find((c) => c.id === id);
    if (!current) return;
    const updated: ThreatCell = { ...current, ...patch, id, updatedAt: now };
    await cellRepo.put(updated);
    set((s) => ({ cells: s.cells.map((c) => (c.id === id ? updated : c)) }));
  },

  selectCell: (id) => set({ selectedCellId: id }),

  setFilters: (patch) => set((s) => ({ filters: { ...s.filters, ...patch } })),
  clearFilters: () => set({ filters: emptyFilters() }),
}));

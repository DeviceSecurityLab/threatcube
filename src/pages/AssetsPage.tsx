import { useState } from 'react';
import { useProjectStore } from '@/store/useProjectStore';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { TagInput } from '@/components/ui/TagInput';
import { ASSET_TYPES, assetTypeLabel } from '@/domain/labels';
import { CRITICALITY_LABELS, CRITICALITY_LEVELS, RISK_COLORS } from '@/domain/risk';
import type { Asset, AssetType, Criticality } from '@/domain/types';

interface FormState {
  id?: string;
  name: string;
  description: string;
  type: AssetType | '';
  criticality: Criticality;
  tags: string[];
}

const blankForm = (): FormState => ({
  name: '',
  description: '',
  type: '',
  criticality: 'medium',
  tags: [],
});

const CRIT_COLOR: Record<Criticality, string> = {
  low: RISK_COLORS.low,
  medium: RISK_COLORS.medium,
  high: RISK_COLORS.high,
  critical: RISK_COLORS.critical,
};

export function AssetsPage() {
  const { assets, relations } = useProjectStore();
  const saveAsset = useProjectStore((s) => s.saveAsset);
  const deleteAsset = useProjectStore((s) => s.deleteAsset);

  const [form, setForm] = useState<FormState | null>(null);
  const [toDelete, setToDelete] = useState<Asset | null>(null);

  const openNew = () => setForm(blankForm());
  const openEdit = (a: Asset) =>
    setForm({
      id: a.id,
      name: a.name,
      description: a.description ?? '',
      type: a.type ?? '',
      criticality: a.criticality,
      tags: a.tags,
    });

  const submit = async () => {
    if (!form || !form.name.trim()) return;
    await saveAsset({
      id: form.id,
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      type: form.type || undefined,
      criticality: form.criticality,
      tags: form.tags,
    });
    setForm(null);
  };

  const relationCount = (assetId: string) =>
    relations.filter((r) => r.assetId === assetId).length;

  return (
    <div>
      <PageHeader
        title="Assets"
        subtitle={`${assets.length} registered`}
        actions={
          <button className="tc-btn-primary" onClick={openNew}>
            + New asset
          </button>
        }
      />

      {assets.length === 0 ? (
        <EmptyState
          title="No assets yet"
          message="Register the assets you want to protect — keys, firmware, clinical data, and more."
          action={
            <button className="tc-btn-primary" onClick={openNew}>
              + New asset
            </button>
          }
        />
      ) : (
        <div className="p-6">
          <div className="overflow-hidden rounded-xl border border-slate-800">
            <table className="w-full text-sm">
              <thead className="bg-slate-900/60 text-left text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-2.5">Name</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Criticality</th>
                  <th className="px-4 py-2.5">Tags</th>
                  <th className="px-4 py-2.5">Relations</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {assets.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-900/40">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-100">{a.name}</div>
                      {a.description && (
                        <div className="text-xs text-slate-500">{a.description}</div>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-slate-300">{assetTypeLabel(a.type)}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className="tc-chip"
                        style={{
                          backgroundColor: `${CRIT_COLOR[a.criticality]}22`,
                          color: CRIT_COLOR[a.criticality],
                        }}
                      >
                        {CRITICALITY_LABELS[a.criticality]}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1">
                        {a.tags.map((t) => (
                          <span key={t} className="tc-chip bg-slate-800 text-slate-400">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-slate-400">{relationCount(a.id)}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        className="mr-2 text-slate-400 hover:text-violet-300"
                        onClick={() => openEdit(a)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-slate-400 hover:text-red-300"
                        onClick={() => setToDelete(a)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={!!form}
        title={form?.id ? 'Edit asset' : 'New asset'}
        onClose={() => setForm(null)}
        footer={
          <>
            <button className="tc-btn-ghost" onClick={() => setForm(null)}>
              Cancel
            </button>
            <button className="tc-btn-primary" onClick={submit} disabled={!form?.name.trim()}>
              Save
            </button>
          </>
        }
      >
        {form && (
          <div className="space-y-4">
            <div>
              <label className="tc-label">Name *</label>
              <input
                className="tc-input"
                value={form.name}
                autoFocus
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Device identity private key"
              />
            </div>
            <div>
              <label className="tc-label">Description</label>
              <textarea
                className="tc-input"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="tc-label">Type</label>
                <select
                  className="tc-input"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as AssetType })}
                >
                  <option value="">—</option>
                  {ASSET_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {assetTypeLabel(t)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="tc-label">Criticality</label>
                <select
                  className="tc-input"
                  value={form.criticality}
                  onChange={(e) =>
                    setForm({ ...form, criticality: e.target.value as Criticality })
                  }
                >
                  {CRITICALITY_LEVELS.map((c) => (
                    <option key={c} value={c}>
                      {CRITICALITY_LABELS[c]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="tc-label">Tags</label>
              <TagInput value={form.tags} onChange={(tags) => setForm({ ...form, tags })} />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete asset"
        danger
        confirmLabel="Delete"
        message={
          <>
            Delete <strong>{toDelete?.name}</strong>? This also removes its relations and all
            generated threat cells.
          </>
        }
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteAsset(toDelete.id);
          setToDelete(null);
        }}
      />
    </div>
  );
}

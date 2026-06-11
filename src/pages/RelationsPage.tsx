import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjectStore } from '@/store/useProjectStore';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { Modal } from '@/components/ui/Modal';
import { INTERACTION_TYPES } from '@/domain/risk';
import { titleizeLabel } from '@/domain/labels';
import type { AssetInterfaceRelation, InteractionType } from '@/domain/types';

interface FormState {
  assetId: string;
  interfaceId: string;
  interactionType: InteractionType;
  description: string;
}

export function RelationsPage() {
  const { assets, interfaces, relations, cells } = useProjectStore();
  const addRelation = useProjectStore((s) => s.addRelation);
  const deleteRelation = useProjectStore((s) => s.deleteRelation);
  const navigate = useNavigate();

  const [form, setForm] = useState<FormState | null>(null);
  const [toDelete, setToDelete] = useState<AssetInterfaceRelation | null>(null);

  const assetName = useMemo(() => new Map(assets.map((a) => [a.id, a.name])), [assets]);
  const ifaceName = useMemo(() => new Map(interfaces.map((i) => [i.id, i.name])), [interfaces]);

  const canCreate = assets.length > 0 && interfaces.length > 0;

  const openNew = () =>
    setForm({
      assetId: assets[0]?.id ?? '',
      interfaceId: interfaces[0]?.id ?? '',
      interactionType: 'sign',
      description: '',
    });

  const submit = async () => {
    if (!form || !form.assetId || !form.interfaceId) return;
    await addRelation({
      assetId: form.assetId,
      interfaceId: form.interfaceId,
      interactionType: form.interactionType,
      description: form.description.trim() || undefined,
    });
    setForm(null);
  };

  const cellCount = (r: AssetInterfaceRelation) =>
    cells.filter((c) => c.assetId === r.assetId && c.interfaceId === r.interfaceId).length;

  return (
    <div>
      <PageHeader
        title="Relationships"
        subtitle="Connect an asset to an interface — six STRIDE cells are generated automatically."
        actions={
          <button className="tc-btn-primary" onClick={openNew} disabled={!canCreate}>
            + New relation
          </button>
        }
      />

      {!canCreate ? (
        <EmptyState
          title="Add assets and interfaces first"
          message="You need at least one asset and one interface before you can connect them."
          action={
            <div className="flex gap-2">
              <button className="tc-btn-ghost" onClick={() => navigate('/assets')}>
                Go to Assets
              </button>
              <button className="tc-btn-ghost" onClick={() => navigate('/interfaces')}>
                Go to Interfaces
              </button>
            </div>
          }
        />
      ) : relations.length === 0 ? (
        <EmptyState
          title="No relations yet"
          message="Connect an asset to an interface to generate its STRIDE threat cells."
          action={
            <button className="tc-btn-primary" onClick={openNew}>
              + New relation
            </button>
          }
        />
      ) : (
        <div className="p-6">
          <div className="overflow-hidden rounded-xl border border-slate-800">
            <table className="w-full text-sm">
              <thead className="bg-slate-900/60 text-left text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-2.5">Asset</th>
                  <th className="px-4 py-2.5">Interface</th>
                  <th className="px-4 py-2.5">Interaction</th>
                  <th className="px-4 py-2.5">Description</th>
                  <th className="px-4 py-2.5">Cells</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {relations.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-4 py-2.5 font-medium text-slate-100">
                      {assetName.get(r.assetId) ?? '—'}
                    </td>
                    <td className="px-4 py-2.5 text-slate-200">
                      {ifaceName.get(r.interfaceId) ?? '—'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="tc-chip bg-slate-800 text-slate-300">
                        {titleizeLabel(r.interactionType)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-400">{r.description ?? '—'}</td>
                    <td className="px-4 py-2.5 text-slate-400">{cellCount(r)}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        className="text-slate-400 hover:text-red-300"
                        onClick={() => setToDelete(r)}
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
        title="New relation"
        onClose={() => setForm(null)}
        footer={
          <>
            <button className="tc-btn-ghost" onClick={() => setForm(null)}>
              Cancel
            </button>
            <button
              className="tc-btn-primary"
              onClick={submit}
              disabled={!form?.assetId || !form?.interfaceId}
            >
              Create & generate cells
            </button>
          </>
        }
      >
        {form && (
          <div className="space-y-4">
            <div>
              <label className="tc-label">Asset</label>
              <select
                className="tc-input"
                value={form.assetId}
                onChange={(e) => setForm({ ...form, assetId: e.target.value })}
              >
                {assets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="tc-label">Interface</label>
              <select
                className="tc-input"
                value={form.interfaceId}
                onChange={(e) => setForm({ ...form, interfaceId: e.target.value })}
              >
                {interfaces.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="tc-label">Interaction</label>
              <select
                className="tc-input"
                value={form.interactionType}
                onChange={(e) =>
                  setForm({ ...form, interactionType: e.target.value as InteractionType })
                }
              >
                {INTERACTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {titleizeLabel(t)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="tc-label">Description</label>
              <textarea
                className="tc-input"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Build pipeline requests firmware signing"
              />
            </div>
            <p className="text-xs text-slate-500">
              Saving generates Spoofing, Tampering, Repudiation, Information Disclosure, Denial of
              Service, and Elevation of Privilege cells for this pair (existing cells are not
              duplicated).
            </p>
          </div>
        )}
      </Modal>

      {/* Relation deletion offers archive vs. delete, per spec.md §6. */}
      <Modal
        open={!!toDelete}
        title="Delete relation"
        onClose={() => setToDelete(null)}
        size="sm"
        footer={
          <>
            <button className="tc-btn-ghost" onClick={() => setToDelete(null)}>
              Cancel
            </button>
            <button
              className="tc-btn-ghost"
              onClick={async () => {
                if (toDelete) await deleteRelation(toDelete.id, 'archive');
                setToDelete(null);
              }}
            >
              Keep cells (archive)
            </button>
            <button
              className="tc-btn-danger"
              onClick={async () => {
                if (toDelete) await deleteRelation(toDelete.id, 'delete');
                setToDelete(null);
              }}
            >
              Delete cells
            </button>
          </>
        }
      >
        <div className="text-sm text-slate-300">
          What should happen to the threat cells generated for this relation?
          <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-400">
            <li>
              <strong className="text-slate-200">Keep cells (archive)</strong> — mark them as
              <em> not applicable</em> and hide them by default.
            </li>
            <li>
              <strong className="text-slate-200">Delete cells</strong> — permanently remove the six
              cells.
            </li>
          </ul>
        </div>
      </Modal>
    </div>
  );
}

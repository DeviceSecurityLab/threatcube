import { useState } from 'react';
import { useProjectStore } from '@/store/useProjectStore';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { TagInput } from '@/components/ui/TagInput';
import { INTERFACE_TYPES, interfaceTypeLabel } from '@/domain/labels';
import type { InterfaceFlow, InterfaceType } from '@/domain/types';

interface FormState {
  id?: string;
  name: string;
  description: string;
  type: InterfaceType | '';
  trustBoundary: string;
  source: string;
  destination: string;
  protocol: string;
  tags: string[];
}

const blankForm = (): FormState => ({
  name: '',
  description: '',
  type: '',
  trustBoundary: '',
  source: '',
  destination: '',
  protocol: '',
  tags: [],
});

export function InterfacesPage() {
  const { interfaces, relations } = useProjectStore();
  const saveInterface = useProjectStore((s) => s.saveInterface);
  const deleteInterface = useProjectStore((s) => s.deleteInterface);

  const [form, setForm] = useState<FormState | null>(null);
  const [toDelete, setToDelete] = useState<InterfaceFlow | null>(null);

  const openNew = () => setForm(blankForm());
  const openEdit = (i: InterfaceFlow) =>
    setForm({
      id: i.id,
      name: i.name,
      description: i.description ?? '',
      type: i.type ?? '',
      trustBoundary: i.trustBoundary ?? '',
      source: i.source ?? '',
      destination: i.destination ?? '',
      protocol: i.protocol ?? '',
      tags: i.tags,
    });

  const submit = async () => {
    if (!form || !form.name.trim()) return;
    await saveInterface({
      id: form.id,
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      type: form.type || undefined,
      trustBoundary: form.trustBoundary.trim() || undefined,
      source: form.source.trim() || undefined,
      destination: form.destination.trim() || undefined,
      protocol: form.protocol.trim() || undefined,
      tags: form.tags,
    });
    setForm(null);
  };

  const relationCount = (id: string) => relations.filter((r) => r.interfaceId === id).length;

  return (
    <div>
      <PageHeader
        title="Interfaces / Data Flows"
        subtitle={`${interfaces.length} registered`}
        actions={
          <button className="tc-btn-primary" onClick={openNew}>
            + New interface
          </button>
        }
      />

      {interfaces.length === 0 ? (
        <EmptyState
          title="No interfaces yet"
          message="Register the interfaces and data flows through which assets are exposed."
          action={
            <button className="tc-btn-primary" onClick={openNew}>
              + New interface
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
                  <th className="px-4 py-2.5">Trust boundary</th>
                  <th className="px-4 py-2.5">Tags</th>
                  <th className="px-4 py-2.5">Relations</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {interfaces.map((i) => (
                  <tr key={i.id} className="hover:bg-slate-900/40">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-100">{i.name}</div>
                      {i.description && (
                        <div className="text-xs text-slate-500">{i.description}</div>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-slate-300">{interfaceTypeLabel(i.type)}</td>
                    <td className="px-4 py-2.5 text-slate-400">{i.trustBoundary ?? '—'}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1">
                        {i.tags.map((t) => (
                          <span key={t} className="tc-chip bg-slate-800 text-slate-400">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-slate-400">{relationCount(i.id)}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        className="mr-2 text-slate-400 hover:text-violet-300"
                        onClick={() => openEdit(i)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-slate-400 hover:text-red-300"
                        onClick={() => setToDelete(i)}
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
        title={form?.id ? 'Edit interface' : 'New interface'}
        onClose={() => setForm(null)}
        size="lg"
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
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="tc-label">Name *</label>
                <input
                  className="tc-input"
                  value={form.name}
                  autoFocus
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Firmware update USB port"
                />
              </div>
              <div>
                <label className="tc-label">Type</label>
                <select
                  className="tc-input"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as InterfaceType })}
                >
                  <option value="">—</option>
                  {INTERFACE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {interfaceTypeLabel(t)}
                    </option>
                  ))}
                </select>
              </div>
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
                <label className="tc-label">Trust boundary</label>
                <input
                  className="tc-input"
                  value={form.trustBoundary}
                  onChange={(e) => setForm({ ...form, trustBoundary: e.target.value })}
                  placeholder="Hospital network"
                />
              </div>
              <div>
                <label className="tc-label">Protocol</label>
                <input
                  className="tc-input"
                  value={form.protocol}
                  onChange={(e) => setForm({ ...form, protocol: e.target.value })}
                  placeholder="TLS, DICOM, HL7…"
                />
              </div>
              <div>
                <label className="tc-label">Source</label>
                <input
                  className="tc-input"
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                />
              </div>
              <div>
                <label className="tc-label">Destination</label>
                <input
                  className="tc-input"
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                />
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
        title="Delete interface"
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
          if (toDelete) await deleteInterface(toDelete.id);
          setToDelete(null);
        }}
      />
    </div>
  );
}

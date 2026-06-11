import { useEffect, useState } from 'react';
import { useProjectStore } from '@/store/useProjectStore';
import { buildLookup } from '@/store/selectors';
import { STRIDE_LABELS } from '@/domain/stride';
import {
  RISK_LABELS,
  RISK_LEVELS,
  STATUS_LABELS,
  STATUS_LEVELS,
} from '@/domain/risk';
import { RiskBadge, StatusBadge } from '@/components/ui/Badge';
import type { RiskLevel, ThreatCell, ThreatStatus } from '@/domain/types';

interface EditorDraft {
  title: string;
  scenario: string;
  impact: string;
  existingControls: string;
  requiredMitigation: string;
  riskLevel: RiskLevel;
  riskScore: string;
  status: ThreatStatus;
  reviewer: string;
  notes: string;
}

const toDraft = (c: ThreatCell): EditorDraft => ({
  title: c.title ?? '',
  scenario: c.scenario ?? '',
  impact: c.impact ?? '',
  existingControls: c.existingControls ?? '',
  requiredMitigation: c.requiredMitigation ?? '',
  riskLevel: c.riskLevel,
  riskScore: c.riskScore != null ? String(c.riskScore) : '',
  status: c.status,
  reviewer: c.reviewer ?? '',
  notes: c.notes ?? '',
});

export function ThreatCellEditor() {
  const { cells, assets, interfaces, selectedCellId } = useProjectStore();
  const updateCell = useProjectStore((s) => s.updateCell);
  const selectCell = useProjectStore((s) => s.selectCell);

  const cell = cells.find((c) => c.id === selectedCellId) ?? null;
  const lookup = buildLookup(assets, interfaces);

  const [draft, setDraft] = useState<EditorDraft | null>(cell ? toDraft(cell) : null);
  const [dirty, setDirty] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  // Reset the draft whenever a different cell is selected.
  useEffect(() => {
    setDraft(cell ? toDraft(cell) : null);
    setDirty(false);
  }, [cell?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!cell || !draft) {
    return (
      <div className="grid h-full place-items-center p-6 text-center text-sm text-slate-500">
        <div>
          <div className="mb-2 text-2xl">◳</div>
          Select a cell in the cube or table to edit its threat details.
        </div>
      </div>
    );
  }

  const set = <K extends keyof EditorDraft>(key: K, value: EditorDraft[K]) => {
    setDraft((d) => (d ? { ...d, [key]: value } : d));
    setDirty(true);
  };

  const save = async () => {
    const score = draft.riskScore.trim() === '' ? undefined : Number(draft.riskScore);
    await updateCell(cell.id, {
      title: draft.title.trim() || undefined,
      scenario: draft.scenario.trim() || undefined,
      impact: draft.impact.trim() || undefined,
      existingControls: draft.existingControls.trim() || undefined,
      requiredMitigation: draft.requiredMitigation.trim() || undefined,
      riskLevel: draft.riskLevel,
      riskScore: Number.isFinite(score) ? score : undefined,
      status: draft.status,
      reviewer: draft.reviewer.trim() || undefined,
      notes: draft.notes.trim() || undefined,
    });
    setDirty(false);
    setSavedAt(Date.now());
    window.setTimeout(() => setSavedAt(null), 2000);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between border-b border-slate-800 px-4 py-3">
        <div>
          <div className="text-sm font-semibold text-slate-100">
            {lookup.assetName(cell.assetId)}
          </div>
          <div className="text-xs text-slate-400">
            {lookup.ifaceName(cell.interfaceId)} · {STRIDE_LABELS[cell.stride]}
          </div>
          <div className="mt-1.5 flex gap-1.5">
            <RiskBadge level={draft.riskLevel} />
            <StatusBadge status={draft.status} />
          </div>
        </div>
        <button
          className="rounded-md p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
          onClick={() => selectCell(null)}
          aria-label="Close editor"
        >
          ✕
        </button>
      </div>

      <div className="tc-scroll flex-1 space-y-3 overflow-y-auto px-4 py-3">
        <Field label="Threat title">
          <input
            className="tc-input"
            value={draft.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="Short threat summary"
          />
        </Field>

        <Field label="Threat scenario">
          <textarea
            className="tc-input"
            rows={3}
            value={draft.scenario}
            onChange={(e) => set('scenario', e.target.value)}
          />
        </Field>

        <Field label="Impact">
          <textarea
            className="tc-input"
            rows={2}
            value={draft.impact}
            onChange={(e) => set('impact', e.target.value)}
          />
        </Field>

        <Field label="Existing controls">
          <textarea
            className="tc-input"
            rows={2}
            value={draft.existingControls}
            onChange={(e) => set('existingControls', e.target.value)}
          />
        </Field>

        <Field label="Required mitigation">
          <textarea
            className="tc-input"
            rows={2}
            value={draft.requiredMitigation}
            onChange={(e) => set('requiredMitigation', e.target.value)}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Risk level">
            <select
              className="tc-input"
              value={draft.riskLevel}
              onChange={(e) => set('riskLevel', e.target.value as RiskLevel)}
            >
              {RISK_LEVELS.map((r) => (
                <option key={r} value={r}>
                  {RISK_LABELS[r]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Risk score (0–100)">
            <input
              className="tc-input"
              type="number"
              min={0}
              max={100}
              value={draft.riskScore}
              onChange={(e) => set('riskScore', e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Status">
            <select
              className="tc-input"
              value={draft.status}
              onChange={(e) => set('status', e.target.value as ThreatStatus)}
            >
              {STATUS_LEVELS.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Reviewer">
            <input
              className="tc-input"
              value={draft.reviewer}
              onChange={(e) => set('reviewer', e.target.value)}
            />
          </Field>
        </div>

        <Field label="Notes">
          <textarea
            className="tc-input"
            rows={2}
            value={draft.notes}
            onChange={(e) => set('notes', e.target.value)}
          />
        </Field>
      </div>

      <div className="flex items-center justify-between border-t border-slate-800 px-4 py-3">
        <span className="text-xs text-slate-500">
          {dirty ? 'Unsaved changes' : savedAt ? 'Saved ✓' : `Updated ${formatTime(cell.updatedAt)}`}
        </span>
        <button className="tc-btn-primary" onClick={save} disabled={!dirty}>
          Save
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="tc-label">{label}</label>
      {children}
    </div>
  );
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

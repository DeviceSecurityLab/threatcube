import { useRef, useState } from 'react';
import { useProjectStore } from '@/store/useProjectStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { ConfirmDialog } from '@/components/ui/Modal';
import { exportJson, parseJsonSnapshot } from '@/export/exportJson';
import { exportCsv } from '@/export/exportCsv';
import { exportMarkdown } from '@/export/exportMarkdown';
import { downloadText, slugify } from '@/export/download';

type Format = 'json' | 'csv' | 'markdown';

export function ExportPage() {
  const getSnapshot = useProjectStore((s) => s.getSnapshot);
  const meta = useProjectStore((s) => s.meta);
  const importSnapshot = useProjectStore((s) => s.importSnapshot);
  const loadSampleProject = useProjectStore((s) => s.loadSampleProject);
  const resetProject = useProjectStore((s) => s.resetProject);

  const [preview, setPreview] = useState<{ format: Format; text: string } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<null | 'sample' | 'reset' | 'import'>(null);
  const pendingImport = useRef<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const stem = slugify(meta?.name ?? 'threatcube');

  const build = (format: Format): string => {
    const snap = getSnapshot();
    if (format === 'json') return exportJson(snap);
    if (format === 'csv') return exportCsv(snap);
    return exportMarkdown(snap);
  };

  const doDownload = (format: Format) => {
    const text = build(format);
    const ext = format === 'markdown' ? 'md' : format;
    const mime = format === 'json' ? 'application/json' : format === 'csv' ? 'text/csv' : 'text/markdown';
    downloadText(`${stem}.${ext}`, mime, text);
  };

  const showPreview = (format: Format) => setPreview({ format, text: build(format) });

  const onFile = async (file: File) => {
    try {
      const text = await file.text();
      parseJsonSnapshot(text); // validate early
      pendingImport.current = text;
      setImportError(null);
      setConfirm('import');
    } catch (e) {
      setImportError(e instanceof Error ? e.message : 'Could not read file.');
    }
  };

  const cards: { format: Format; title: string; desc: string }[] = [
    { format: 'json', title: 'JSON', desc: 'Full project data — assets, interfaces, relations, and cells. Re-importable.' },
    { format: 'csv', title: 'CSV', desc: 'Flat threat-cell table for spreadsheets and bulk review.' },
    { format: 'markdown', title: 'Markdown', desc: 'Readable report with summary, high/critical table, and threat details.' },
  ];

  return (
    <div>
      <PageHeader title="Export & Data" subtitle="Generate reports or move your project in and out." />

      <div className="space-y-6 p-6">
        <section className="grid gap-4 md:grid-cols-3">
          {cards.map((c) => (
            <div key={c.format} className="tc-card flex flex-col">
              <h3 className="text-base font-semibold text-slate-100">{c.title}</h3>
              <p className="mt-1 flex-1 text-sm text-slate-400">{c.desc}</p>
              <div className="mt-4 flex gap-2">
                <button className="tc-btn-primary" onClick={() => doDownload(c.format)}>
                  Download
                </button>
                <button className="tc-btn-ghost" onClick={() => showPreview(c.format)}>
                  Preview
                </button>
              </div>
            </div>
          ))}
        </section>

        <section className="tc-card">
          <h2 className="text-sm font-semibold text-slate-200">Project data</h2>
          <p className="mt-1 text-sm text-slate-400">
            Import a previously exported JSON file, load the sample medical-device project, or start
            from an empty project. All data is stored locally in your browser.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="tc-btn-ghost" onClick={() => fileInput.current?.click()}>
              Import JSON…
            </button>
            <button className="tc-btn-ghost" onClick={() => setConfirm('sample')}>
              Load sample project
            </button>
            <button className="tc-btn-danger" onClick={() => setConfirm('reset')}>
              Reset to empty
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onFile(f);
                e.target.value = '';
              }}
            />
          </div>
          {importError && <p className="mt-2 text-sm text-red-400">{importError}</p>}
        </section>
      </div>

      {/* Preview modal */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(e) => e.target === e.currentTarget && setPreview(null)}
        >
          <div className="tc-scroll flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
              <h2 className="text-sm font-semibold uppercase text-slate-200">
                {preview.format} preview
              </h2>
              <div className="flex gap-2">
                <button className="tc-btn-primary" onClick={() => doDownload(preview.format)}>
                  Download
                </button>
                <button className="tc-btn-ghost" onClick={() => setPreview(null)}>
                  Close
                </button>
              </div>
            </div>
            <pre className="tc-scroll overflow-auto p-4 text-xs leading-relaxed text-slate-300">
              {preview.text}
            </pre>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirm === 'sample'}
        title="Load sample project"
        message="This replaces all current data with the Embedded Medical Device sample. Continue?"
        confirmLabel="Load sample"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          await loadSampleProject();
          setConfirm(null);
        }}
      />

      <ConfirmDialog
        open={confirm === 'reset'}
        title="Reset to empty project"
        danger
        confirmLabel="Reset"
        message="This permanently deletes all assets, interfaces, relations, and threat cells. Continue?"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          await resetProject();
          setConfirm(null);
        }}
      />

      <ConfirmDialog
        open={confirm === 'import'}
        title="Import project"
        message="This replaces all current data with the imported file. Continue?"
        confirmLabel="Import"
        onCancel={() => {
          setConfirm(null);
          pendingImport.current = null;
        }}
        onConfirm={async () => {
          if (pendingImport.current) {
            try {
              await importSnapshot(parseJsonSnapshot(pendingImport.current));
            } catch (e) {
              setImportError(e instanceof Error ? e.message : 'Import failed.');
            }
          }
          pendingImport.current = null;
          setConfirm(null);
        }}
      />
    </div>
  );
}

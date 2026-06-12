import { RISK_COLORS, RISK_LABELS, RISK_LEVELS } from '@/domain/risk';
import { STRIDE_CATEGORIES, STRIDE_LABELS, STRIDE_SHORT } from '@/domain/stride';

/** DOM overlay legend — never rely on color alone (spec §7.2 accessibility). */
export function CubeLegend() {
  return (
    <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-slate-800 bg-slate-900/85 p-3 text-xs backdrop-blur">
      <div className="mb-1.5 font-semibold text-slate-200">Risk level</div>
      <div className="space-y-1">
        {RISK_LEVELS.map((level) => (
          <div key={level} className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-3 rounded-sm"
              style={{ backgroundColor: RISK_COLORS[level] }}
            />
            <span className="text-slate-300">{RISK_LABELS[level]}</span>
          </div>
        ))}
      </div>

      <div className="mt-2 border-t border-slate-800 pt-2">
        <div className="mb-1.5 font-semibold text-slate-200">STRIDE axis</div>
        <div className="space-y-0.5">
          {STRIDE_CATEGORIES.map((s) => (
            <div key={s} className="flex items-center gap-2">
              <span className="inline-block w-3 text-center font-semibold text-rose-300">
                {STRIDE_SHORT[s]}
              </span>
              <span className="text-slate-300">{STRIDE_LABELS[s]}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 border-t border-slate-800 pt-2 text-[10px] leading-relaxed text-slate-400">
        Size → risk score
        <br />
        Sphere → accepted · Outline → in review
        <br />
        Faded → not started · N/A hidden
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { useProjectStore } from '@/store/useProjectStore';
import { buildLookup, filterCells } from '@/store/selectors';
import { STRIDE_CATEGORIES, STRIDE_LABELS, strideIndex } from '@/domain/stride';
import { RISK_COLORS, RISK_LABELS, STATUS_LABELS } from '@/domain/risk';
import type { ThreatCell } from '@/domain/types';
import { ThreatCellMesh } from './ThreatCellMesh';
import { AxisLabels } from './AxisLabels';
import { CameraControls } from './CameraControls';
import { CubeLegend } from './CubeLegend';
import { CubeFrame } from './CubeFrame';
import { CellGuides } from './CellGuides';
import { ReflectionEnvironment, AmbientSparkles, Background, FloatingGroup } from './SceneFx';
import { computeBounds, cellPosition } from './layout';
import { EmptyState } from '@/components/ui/PageHeader';

interface HoverState {
  cell: ThreatCell;
  x: number;
  y: number;
}

export function ThreatCubeCanvas() {
  const { assets, interfaces, cells, filters, selectedCellId } = useProjectStore();
  const selectCell = useProjectStore((s) => s.selectCell);
  const setFilters = useProjectStore((s) => s.setFilters);

  const [hover, setHover] = useState<HoverState | null>(null);
  const [showLabels, setShowLabels] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showLegend, setShowLegend] = useState(false);
  const [spin, setSpin] = useState(true);
  const [resetKey, setResetKey] = useState(0);

  const lookup = useMemo(() => buildLookup(assets, interfaces), [assets, interfaces]);
  const visible = useMemo(() => filterCells(cells, filters, lookup), [cells, filters, lookup]);

  // Render axes only for assets/interfaces with visible cells, keeping global order.
  const { shownAssets, shownInterfaces, assetIndex, ifaceIndex } = useMemo(() => {
    const aIds = new Set(visible.map((c) => c.assetId));
    const iIds = new Set(visible.map((c) => c.interfaceId));
    const sa = assets.filter((a) => aIds.has(a.id));
    const si = interfaces.filter((i) => iIds.has(i.id));
    return {
      shownAssets: sa,
      shownInterfaces: si,
      assetIndex: new Map(sa.map((a, idx) => [a.id, idx])),
      ifaceIndex: new Map(si.map((i, idx) => [i.id, idx])),
    };
  }, [visible, assets, interfaces]);

  const visibleStride = useMemo(
    () => STRIDE_CATEGORIES.filter((s) => visible.some((c) => c.stride === s)),
    [visible],
  );

  const bounds = useMemo(
    () => computeBounds(shownAssets.length, shownInterfaces.length),
    [shownAssets.length, shownInterfaces.length],
  );

  const positionOf = (cell: ThreatCell): [number, number, number] | null => {
    const ax = assetIndex.get(cell.assetId);
    const iy = ifaceIndex.get(cell.interfaceId);
    if (ax === undefined || iy === undefined) return null;
    return cellPosition(ax, iy, strideIndex(cell.stride));
  };

  const selectedCell = visible.find((c) => c.id === selectedCellId) ?? null;
  const selectedPos = selectedCell ? positionOf(selectedCell) : null;
  const hoverPos = hover ? positionOf(hover.cell) : null;
  const focusId = hover?.cell.id ?? null;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-slate-800 bg-[radial-gradient(ellipse_at_72%_18%,rgba(76,29,149,0.45)_0%,transparent_42%),radial-gradient(ellipse_at_25%_82%,rgba(12,74,110,0.5)_0%,transparent_48%),radial-gradient(ellipse_at_50%_40%,#0b1220_0%,#020617_78%)]">
      <div className="absolute right-3 top-3 z-10 flex gap-1.5">
        <ToolbarButton active={showLabels} onClick={() => setShowLabels((v) => !v)}>
          Labels
        </ToolbarButton>
        <ToolbarButton active={showGrid} onClick={() => setShowGrid((v) => !v)}>
          Frame
        </ToolbarButton>
        <ToolbarButton active={showLegend} onClick={() => setShowLegend((v) => !v)}>
          Legend
        </ToolbarButton>
        <ToolbarButton active={spin} onClick={() => setSpin((v) => !v)}>
          Spin
        </ToolbarButton>
        <ToolbarButton onClick={() => setResetKey((k) => k + 1)}>Reset camera</ToolbarButton>
      </div>

      <div className="absolute left-3 top-3 z-10 rounded-md bg-slate-900/70 px-2.5 py-1 text-xs text-slate-400 backdrop-blur">
        {visible.length} cells
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No cells match"
          message="Adjust or clear the filters, or create relations to generate threat cells."
        />
      ) : (
        <Canvas
          camera={{ position: [bounds.span * 0.6, bounds.span * 0.48, bounds.span * 0.72], fov: 40 }}
          dpr={[1, 2]}
          gl={{ antialias: true }}
        >
          <fog attach="fog" args={['#020617', bounds.span * 0.9, bounds.span * 6]} />
          <hemisphereLight args={['#cdd7ff', '#0b1220', 0.7]} />
          <ambientLight intensity={0.35} />
          <directionalLight position={[14, 20, 12]} intensity={1.0} />
          <directionalLight position={[-12, 6, -10]} intensity={0.35} color="#8ab4ff" />
          <ReflectionEnvironment />
          <Background bounds={bounds} />
          <AmbientSparkles bounds={bounds} />

          <FloatingGroup
            position={[-bounds.center[0], -bounds.center[1], -bounds.center[2]]}
          >
            {showGrid && <CubeFrame bounds={bounds} />}

            <ContactShadows
              position={[bounds.dataMaxX / 2, bounds.minY + 0.01, bounds.dataMaxZ / 2]}
              scale={bounds.span * 1.6}
              resolution={1024}
              blur={2.6}
              opacity={0.45}
              far={bounds.span}
              color="#000000"
            />

            {selectedPos && (
              <CellGuides
                position={selectedPos}
                bounds={bounds}
                color={RISK_COLORS[selectedCell!.riskLevel]}
                strong
              />
            )}
            {hoverPos && hover && hover.cell.id !== selectedCellId && (
              <CellGuides
                position={hoverPos}
                bounds={bounds}
                color={RISK_COLORS[hover.cell.riskLevel]}
              />
            )}

            {visible.map((cell) => {
              const p = positionOf(cell);
              if (!p) return null;
              return (
                <ThreatCellMesh
                  key={cell.id}
                  cell={cell}
                  position={p}
                  selected={cell.id === selectedCellId}
                  dimmed={focusId !== null && cell.id !== focusId && cell.id !== selectedCellId}
                  onHover={(c, screen) =>
                    setHover(c && screen ? { cell: c, x: screen.x, y: screen.y } : null)
                  }
                  onSelect={(c) => selectCell(c.id)}
                />
              );
            })}

            {showLabels && (
              <AxisLabels
                assets={shownAssets}
                interfaces={shownInterfaces}
                visibleStride={visibleStride}
                bounds={bounds}
                onPickAsset={(id) => setFilters({ assetIds: [id] })}
                onPickInterface={(id) => setFilters({ interfaceIds: [id] })}
                onPickStride={(s) => setFilters({ stride: [s] })}
              />
            )}
          </FloatingGroup>

          <CameraControls resetKey={resetKey} autoRotate={spin} />
        </Canvas>
      )}

      {showLegend && <CubeLegend />}

      {hover && (
        <div
          className="pointer-events-none fixed z-50 max-w-xs rounded-lg border border-slate-700 bg-slate-900/95 p-2.5 text-xs shadow-xl backdrop-blur"
          style={{ left: hover.x + 14, top: hover.y + 14 }}
        >
          <div
            className="mb-1.5 flex items-center gap-1.5 font-semibold"
            style={{ color: RISK_COLORS[hover.cell.riskLevel] }}
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: RISK_COLORS[hover.cell.riskLevel] }}
            />
            {RISK_LABELS[hover.cell.riskLevel]} · {STATUS_LABELS[hover.cell.status]}
          </div>
          <Row label="Asset" value={lookup.assetName(hover.cell.assetId)} />
          <Row label="Interface" value={lookup.ifaceName(hover.cell.interfaceId)} />
          <Row label="STRIDE" value={STRIDE_LABELS[hover.cell.stride]} />
          <Row label="Title" value={hover.cell.title || '—'} />
        </div>
      )}
    </div>
  );
}

function ToolbarButton({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-md border px-2.5 py-1 text-xs backdrop-blur transition-colors ${
        active
          ? 'border-violet-600/60 bg-violet-600/20 text-violet-200'
          : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:bg-slate-800'
      }`}
    >
      {children}
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="w-16 shrink-0 text-slate-500">{label}</span>
      <span className="text-slate-200">{value}</span>
    </div>
  );
}

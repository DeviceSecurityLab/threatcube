import { Text } from '@react-three/drei';
import { STRIDE_CATEGORIES, STRIDE_SHORT } from '@/domain/stride';
import type { StrideCategory } from '@/domain/types';
import { SPACING, type CubeBounds } from './layout';

const truncate = (s: string, n = 20) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const OUTLINE = { outlineWidth: 0.018, outlineColor: '#020617' as const };

// Bundle the label font locally. troika-three-text otherwise fetches its default
// (Roboto) from fonts.gstatic.com, which both breaks the offline/local-first
// promise and is blocked by our strict `connect-src 'self'` CSP. A same-origin
// URL keeps the cube working offline and within the policy. Every <Text> must set
// `font`, or it falls back to that remote default. BASE_URL keeps it correct if
// the app is ever served from a sub-path.
const FONT_REGULAR = `${import.meta.env.BASE_URL}fonts/LiberationSans-Regular.ttf`;
const FONT_BOLD = `${import.meta.env.BASE_URL}fonts/LiberationSans-Bold.ttf`;

interface AxisLabelsProps {
  assets: { id: string; name: string }[];
  interfaces: { id: string; name: string }[];
  visibleStride: StrideCategory[];
  bounds: CubeBounds;
  onPickAsset: (id: string) => void;
  onPickInterface: (id: string) => void;
  onPickStride: (s: StrideCategory) => void;
}

const hoverCursor = {
  onPointerOver: () => (document.body.style.cursor = 'pointer'),
  onPointerOut: () => (document.body.style.cursor = 'auto'),
};

/** Clickable, frame-aligned axis labels: assets (X), interfaces (Y), STRIDE (Z). */
export function AxisLabels({
  assets,
  interfaces,
  visibleStride,
  bounds,
  onPickAsset,
  onPickInterface,
  onPickStride,
}: AxisLabelsProps) {
  const { minX, minY, maxZ, dataMaxX, dataMaxY, dataMaxZ } = bounds;
  const strides = STRIDE_CATEGORIES.filter((s) => visibleStride.includes(s));

  return (
    <group>
      {/* X axis — assets: along the front-floor edge, angled to avoid overlap */}
      {assets.map((a, i) => (
        <Text
          key={a.id}
          position={[i * SPACING, minY + 0.04, maxZ + 0.45]}
          rotation={[-Math.PI / 2, 0, -Math.PI / 4]}
          font={FONT_REGULAR}
          fontSize={0.36}
          color="#cbd5e1"
          anchorX="right"
          anchorY="middle"
          {...OUTLINE}
          {...hoverCursor}
          onClick={(e) => {
            e.stopPropagation();
            onPickAsset(a.id);
          }}
        >
          {truncate(a.name)}
        </Text>
      ))}
      <Text
        position={[dataMaxX / 2, minY + 0.04, maxZ + 1.9]}
        rotation={[-Math.PI / 2, 0, 0]}
        font={FONT_BOLD}
        fontSize={0.5}
        color="#a78bfa"
        anchorX="center"
        {...OUTLINE}
      >
        ASSETS →
      </Text>

      {/* Y axis — interfaces: up the front-left vertical edge */}
      {interfaces.map((iface, i) => (
        <Text
          key={iface.id}
          position={[minX - 0.3, i * SPACING, maxZ + 0.25]}
          font={FONT_REGULAR}
          fontSize={0.34}
          color="#cbd5e1"
          anchorX="right"
          anchorY="middle"
          {...OUTLINE}
          {...hoverCursor}
          onClick={(e) => {
            e.stopPropagation();
            onPickInterface(iface.id);
          }}
        >
          {truncate(iface.name)}
        </Text>
      ))}
      <Text
        position={[minX - 1.6, dataMaxY / 2, maxZ + 0.25]}
        rotation={[0, 0, Math.PI / 2]}
        font={FONT_BOLD}
        fontSize={0.5}
        color="#38bdf8"
        anchorX="center"
        {...OUTLINE}
      >
        SURFACES →
      </Text>

      {/* Z axis — STRIDE: fixed 6 categories shown as compact S/T/R/I/D/E letters
          (full names live in the legend & hover card) to keep the axis legible. */}
      {strides.map((s) => {
        const zi = STRIDE_CATEGORIES.indexOf(s);
        return (
          <Text
            key={s}
            position={[minX - 0.35, minY + 0.5, zi * SPACING]}
            rotation={[0, Math.PI / 2, 0]}
            font={FONT_BOLD}
            fontSize={0.62}
            color="#fca5a5"
            anchorX="left"
            anchorY="middle"
            outlineWidth={0.03}
            outlineColor="#020617"
            {...hoverCursor}
            onClick={(e) => {
              e.stopPropagation();
              onPickStride(s);
            }}
          >
            {STRIDE_SHORT[s]}
          </Text>
        );
      })}
      <Text
        position={[minX - 0.3, minY + 0.5, dataMaxZ + 1.7]}
        rotation={[0, Math.PI / 2, 0]}
        font={FONT_BOLD}
        fontSize={0.5}
        color="#f87171"
        anchorX="left"
        {...OUTLINE}
      >
        STRIDE →
      </Text>
    </group>
  );
}

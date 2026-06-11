import { Line } from '@react-three/drei';
import type { CubeBounds } from './layout';

type P = [number, number, number];

/**
 * Dashed perpendiculars from a cell to the floor / back / left walls, plus small
 * markers where they land — lets the eye read the cell's (asset, interface,
 * STRIDE) coordinate in 3D.
 */
export function CellGuides({
  position,
  bounds,
  color,
  strong = false,
}: {
  position: P;
  bounds: CubeBounds;
  color: string;
  strong?: boolean;
}) {
  const [x, y, z] = position;
  const segments: { from: P; to: P }[] = [
    { from: [x, y, z], to: [x, bounds.minY, z] }, // → floor
    { from: [x, y, z], to: [x, y, bounds.minZ] }, // → back wall
    { from: [x, y, z], to: [bounds.minX, y, z] }, // → left wall
  ];

  return (
    <group>
      {segments.map((s, i) => (
        <Line
          key={i}
          points={[s.from, s.to]}
          color={color}
          lineWidth={strong ? 2 : 1.4}
          dashed
          dashSize={0.22}
          gapSize={0.12}
          transparent
          opacity={strong ? 0.95 : 0.6}
          depthTest={false}
        />
      ))}
      {/* landing dots on each wall */}
      {segments.map((s, i) => (
        <mesh key={`dot-${i}`} position={s.to}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshBasicMaterial color={color} transparent opacity={strong ? 0.95 : 0.6} />
        </mesh>
      ))}
    </group>
  );
}

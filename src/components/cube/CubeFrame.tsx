import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { SPACING, STRIDE_COUNT, type CubeBounds } from './layout';

type P = [number, number, number];

/**
 * Three back walls (floor, back, left) drawn as a faint graph grid, plus a
 * brighter wireframe cage around the data volume. This gives the 3D scatter
 * clear depth cues so cell coordinates are readable.
 */
export function CubeFrame({ bounds }: { bounds: CubeBounds }) {
  const { minX, minY, minZ, maxX, maxY, maxZ, A, I } = bounds;

  const cageEdges = useMemo<P[]>(() => {
    const c: P[][] = [
      // bottom rectangle
      [[minX, minY, minZ], [maxX, minY, minZ]],
      [[maxX, minY, minZ], [maxX, minY, maxZ]],
      [[maxX, minY, maxZ], [minX, minY, maxZ]],
      [[minX, minY, maxZ], [minX, minY, minZ]],
      // top rectangle
      [[minX, maxY, minZ], [maxX, maxY, minZ]],
      [[maxX, maxY, minZ], [maxX, maxY, maxZ]],
      [[maxX, maxY, maxZ], [minX, maxY, maxZ]],
      [[minX, maxY, maxZ], [minX, maxY, minZ]],
      // verticals
      [[minX, minY, minZ], [minX, maxY, minZ]],
      [[maxX, minY, minZ], [maxX, maxY, minZ]],
      [[maxX, minY, maxZ], [maxX, maxY, maxZ]],
      [[minX, minY, maxZ], [minX, maxY, maxZ]],
    ];
    return c.flat();
  }, [minX, minY, minZ, maxX, maxY, maxZ]);

  const wallGrid = useMemo<P[]>(() => {
    const seg: P[] = [];
    const xs = Array.from({ length: A }, (_, i) => i * SPACING);
    const ys = Array.from({ length: I }, (_, i) => i * SPACING);
    const zs = Array.from({ length: STRIDE_COUNT }, (_, i) => i * SPACING);

    // Floor (y = minY): lines along Z at each asset, lines along X at each stride.
    for (const x of xs) seg.push([x, minY, minZ], [x, minY, maxZ]);
    for (const z of zs) seg.push([minX, minY, z], [maxX, minY, z]);

    // Back wall (z = minZ): verticals at assets, horizontals at interfaces.
    for (const x of xs) seg.push([x, minY, minZ], [x, maxY, minZ]);
    for (const y of ys) seg.push([minX, y, minZ], [maxX, y, minZ]);

    // Left wall (x = minX): lines along Z at interfaces, lines along Y at strides.
    for (const y of ys) seg.push([minX, y, minZ], [minX, y, maxZ]);
    for (const z of zs) seg.push([minX, minY, z], [minX, maxY, z]);

    return seg;
  }, [A, I, minX, minY, minZ, maxX, maxY, maxZ]);

  return (
    <group>
      <Line points={wallGrid} segments color="#1e293b" lineWidth={1} transparent opacity={0.55} />
      <Line points={cageEdges} segments color="#3b4a63" lineWidth={1.5} transparent opacity={0.9} />
    </group>
  );
}

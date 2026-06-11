// Shared geometry for the 3D cube so meshes, frame, guides and labels stay aligned.

export const SPACING = 1.7;
export const STRIDE_COUNT = 6;
export const MARGIN = 1.1;

export interface CubeBounds {
  /** number of assets (X) and interfaces (Y) actually shown */
  A: number;
  I: number;
  /** data extent (last index position) */
  dataMaxX: number;
  dataMaxY: number;
  dataMaxZ: number;
  /** wall positions (data extent + margin) */
  minX: number;
  minY: number;
  minZ: number;
  maxX: number;
  maxY: number;
  maxZ: number;
  /** center of the data volume — the group is translated by -center */
  center: [number, number, number];
  /** largest edge, used for camera distance / fog */
  span: number;
}

export function computeBounds(A: number, I: number): CubeBounds {
  const dataMaxX = Math.max(A - 1, 0) * SPACING;
  const dataMaxY = Math.max(I - 1, 0) * SPACING;
  const dataMaxZ = (STRIDE_COUNT - 1) * SPACING;

  const minX = -MARGIN;
  const minY = -MARGIN;
  const minZ = -MARGIN;
  const maxX = dataMaxX + MARGIN;
  const maxY = dataMaxY + MARGIN;
  const maxZ = dataMaxZ + MARGIN;

  const center: [number, number, number] = [dataMaxX / 2, dataMaxY / 2, dataMaxZ / 2];
  const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ);

  return { A, I, dataMaxX, dataMaxY, dataMaxZ, minX, minY, minZ, maxX, maxY, maxZ, center, span };
}

export const cellPosition = (ax: number, iy: number, sz: number): [number, number, number] => [
  ax * SPACING,
  iy * SPACING,
  sz * SPACING,
];

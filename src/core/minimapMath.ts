export interface MinimapPoint {
  readonly px: number;
  readonly py: number;
  readonly inBounds: boolean;
}

/**
 * Projects a world (x, z) coordinate onto a 2D minimap canvas of size `canvasSizePx`
 * centered at `(centerX, centerZ)` covering `rangeMeters` radius.
 * When `rotateWithTram` is true, `headingRad` (sin h, cos h) points upward (-Y on canvas).
 */
export function worldToMinimapPixel(
  wx: number,
  wz: number,
  centerX: number,
  centerZ: number,
  headingRad: number,
  rangeMeters: number,
  canvasSizePx: number,
  rotateWithTram = true
): MinimapPoint {
  const half = canvasSizePx * 0.5;
  const scale = half / Math.max(10, rangeMeters);
  const dx = wx - centerX;
  const dz = wz - centerZ;

  let localRight: number;
  let localAhead: number;

  if (rotateWithTram) {
    const sinH = Math.sin(headingRad);
    const cosH = Math.cos(headingRad);
    localAhead = dx * sinH + dz * cosH;
    localRight = dx * -cosH + dz * sinH;
  } else {
    // North (-Z) is up (-Y), East (+X) is right (+X)
    localRight = dx;
    localAhead = -dz;
  }

  const px = half + localRight * scale;
  const py = half - localAhead * scale;
  const inBounds = px >= -8 && px <= canvasSizePx + 8 && py >= -8 && py <= canvasSizePx + 8;
  return { px, py, inBounds };
}

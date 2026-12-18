import { describe, expect, it } from 'vitest';
import {
  IZS_LIVERY_COLORS,
  KENNEY_CAR_KIT_FORWARD_AXIS,
  classifyKenneyTexelBucket,
  classifyVehicleMaterialBucket,
  computeVehicleNormalizationTransform,
} from '../src/core/vehicleModelsMath.ts';
import { parseQaStopParam } from '../src/render/qaApi.ts';

describe('vehicleModelsMath', () => {
  it('grounds wheels at y=0, centers XZ, and scales uniformly to targetLength', () => {
    // Raw GLB bounds similar to Kenney sedan (minY = -0.15, maxY = 1.30, len = 2.55)
    const norm = computeVehicleNormalizationTransform(
      { x: -0.75, y: -0.15, z: -1.3 },
      { x: 0.75, y: 1.3, z: 1.25 },
      4.25,
      KENNEY_CAR_KIT_FORWARD_AXIS
    );

    const expectedScale = 4.25 / 2.55;
    expect(norm.scale).toBeCloseTo(expectedScale, 5);
    expect(norm.length).toBeCloseTo(4.25, 5);
    expect(norm.offsetY).toBeCloseTo(0.15 * expectedScale, 5);
    expect(norm.offsetX).toBeCloseTo(0, 5);
    // Original centerZ was -0.025, so offsetZ shifts it back to 0
    expect(norm.offsetZ).toBeCloseTo(0.025 * expectedScale, 5);
    expect(norm.rotationY).toBe(0);
  });

  it('rotates -Z-forward or +X-forward models to face +Z', () => {
    const minusZ = computeVehicleNormalizationTransform(
      { x: -0.8, y: 0, z: -2.0 },
      { x: 0.8, y: 1.4, z: 2.0 },
      4.0,
      '-z'
    );
    expect(minusZ.rotationY).toBeCloseTo(Math.PI, 6);

    const plusX = computeVehicleNormalizationTransform(
      { x: -2.0, y: 0, z: -0.9 },
      { x: 2.0, y: 1.6, z: 0.9 },
      4.0,
      '+x'
    );
    expect(plusX.rotationY).toBeCloseTo(-Math.PI * 0.5, 6);
    expect(plusX.length).toBeCloseTo(4.0, 5);
    expect(plusX.width).toBeCloseTo(1.8, 5);
  });

  it('classifies named materials into paint, glass, and trim', () => {
    expect(classifyVehicleMaterialBucket('car_paint_red')).toBe('paint');
    expect(classifyVehicleMaterialBucket('WindshieldGlass')).toBe('glass');
    expect(classifyVehicleMaterialBucket('tire_rubber')).toBe('trim');
  });

  it('classifies Kenney colormap texels accurately for all 5 vehicle slots', () => {
    // Glass (#e1f2ff) across slots
    expect(classifyKenneyTexelBucket('sedan', 225, 242, 255)).toBe('glass');
    expect(classifyKenneyTexelBucket('van', 212, 236, 255)).toBe('glass');

    // Tires (#36363a) stay trim
    expect(classifyKenneyTexelBucket('sedan', 54, 54, 58)).toBe('trim');
    expect(classifyKenneyTexelBucket('hatchback', 54, 54, 58)).toBe('trim');

    // Slot-specific primary paint colors
    expect(classifyKenneyTexelBucket('sedan', 231, 96, 71)).toBe('paint');
    expect(classifyKenneyTexelBucket('hatchback', 71, 177, 126)).toBe('paint');
    expect(classifyKenneyTexelBucket('van', 95, 118, 203)).toBe('paint');
    expect(classifyKenneyTexelBucket('police', 214, 214, 229)).toBe('paint');
    expect(classifyKenneyTexelBucket('ambulance', 238, 238, 245)).toBe('paint');

    // Police dark chassis and ambulance red stripes stay trim
    expect(classifyKenneyTexelBucket('police', 101, 101, 122)).toBe('trim');
    expect(classifyKenneyTexelBucket('ambulance', 221, 91, 74)).toBe('trim');

    // Czech IZS livery constants
    expect(IZS_LIVERY_COLORS.police).toBe(0xe2e8f0);
    expect(IZS_LIVERY_COLORS.ambulance).toBe(0xfacc15);
  });
});

describe('parseQaStopParam', () => {
  it('parses stop name or numeric index only in dev or ?qa=1', () => {
    expect(parseQaStopParam('?qa=1&stop=M%C3%ADrov%C3%A9%20n%C3%A1m%C4%9Bst%C3%AD', false)).toBe(
      'Mírové náměstí'
    );
    expect(parseQaStopParam('?qa=1&stop=4', false)).toBe(4);
    expect(parseQaStopParam('?stop=Stodolni', true)).toBe('Stodolni');
    expect(parseQaStopParam('?stop=Stodolni', false)).toBeNull();
    expect(parseQaStopParam('?qa=1', false)).toBeNull();
  });
});

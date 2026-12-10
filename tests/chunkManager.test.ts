import { describe, expect, it } from 'vitest';
import {
  computeChunkWindowDiff,
  getChunkKey,
  worldToChunkCoords,
} from '../src/world/chunkManager.ts';

describe('chunkManager', () => {
  it('maps local Ostrava coordinates to 512m chunk indices', () => {
    expect(worldToChunkCoords(0, 0, 512)).toEqual({ cx: 0, cz: 0 });
    expect(worldToChunkCoords(-10, -520, 512)).toEqual({ cx: -1, cz: -2 });
    expect(getChunkKey(-1, 2)).toBe('-1_2');
  });

  it('computes load and unload diffs with radius hysteresis', () => {
    const available = new Set(['0_0', '1_0', '0_1', '5_5', '-4_0']);
    const loaded = new Set(['0_0', '5_5', '-4_0']);

    const diff = computeChunkWindowDiff(0, 0, available, loaded, 1, 2);
    expect(diff.toLoad).toEqual(['0_1', '1_0']);
    expect(diff.toUnload).toEqual(['5_5', '-4_0']);
  });
});

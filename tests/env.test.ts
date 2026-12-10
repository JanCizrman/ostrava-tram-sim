import { describe, expect, it } from 'vitest';
import { CHUNK_SIZE_METERS, OSTRAVA_ORIGIN } from '../src/core/index.ts';

describe('environment scaffold', () => {
  it('defines Ostrava Náměstí Republiky origin and chunk size', () => {
    expect(OSTRAVA_ORIGIN.name).toBe('Náměstí Republiky');
    expect(OSTRAVA_ORIGIN.lat).toBeCloseTo(49.8308, 4);
    expect(OSTRAVA_ORIGIN.lon).toBeCloseTo(18.2848, 4);
    expect(CHUNK_SIZE_METERS).toBe(512);
  });
});

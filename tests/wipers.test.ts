import { describe, expect, it } from 'vitest';
import {
  createWiperState,
  nextWiperMode,
  stepGlassDrops,
  stepWipers,
} from '../src/core/index.ts';

describe('windshield wipers and droplets', () => {
  it('cycles off -> interval -> fast -> off', () => {
    expect(nextWiperMode('off')).toBe('interval');
    expect(nextWiperMode('interval')).toBe('fast');
    expect(nextWiperMode('fast')).toBe('off');
  });

  it('completes a fast sweep in ~0.75s without pause', () => {
    const state = createWiperState('fast');
    let completions = 0;
    let peak = 0;
    for (let i = 0; i < 60; i++) {
      const res = stepWipers(state, 1 / 40); // 1.5s total
      peak = Math.max(peak, res.angle01);
      if (res.sweepCompleted) completions++;
    }
    expect(peak).toBeGreaterThan(0.9);
    expect(completions).toBe(2);
  });

  it('pauses for ~2.6s after an interval sweep before starting next sweep', () => {
    const state = createWiperState('interval');
    let firstDoneAt = -1;
    let secondStartedAt = -1;
    const dt = 0.05;
    for (let i = 1; i <= 100; i++) {
      const t = i * dt;
      const res = stepWipers(state, dt);
      if (res.sweepCompleted && firstDoneAt < 0) {
        firstDoneAt = t;
      } else if (firstDoneAt > 0 && res.angle01 > 0.01 && secondStartedAt < 0) {
        secondStartedAt = t;
      }
    }
    expect(firstDoneAt).toBeCloseTo(1.2, 1);
    expect(secondStartedAt - firstDoneAt).toBeGreaterThanOrEqual(2.55);
    expect(secondStartedAt - firstDoneAt).toBeLessThanOrEqual(2.7);
  });

  it('accumulates droplets in rain/snow and clears them on sweep completion', () => {
    let cov = 0;
    for (let i = 0; i < 20; i++) {
      cov = stepGlassDrops(cov, 'rain', false, 0.2); // 4s rain
    }
    expect(cov).toBeGreaterThan(0.6);

    const cleared = stepGlassDrops(cov, 'rain', true, 0.05);
    expect(cleared).toBeLessThan(cov * 0.25);

    const dry = stepGlassDrops(0.3, 'none', false, 0.2);
    expect(dry).toBeLessThan(0.3);
  });
});

import { describe, expect, it } from 'vitest';
import { chartRole, onlyFills, outsideBoundaries } from '../../src/viz/pulses.ts';

describe('a payee’s takings are pulses (FR-RES-007, Odum’s money)', () => {
  const flows = [
    { origin: 'salary', target: 'bank' },
    { origin: 'bank', target: 'rent' },
    { origin: 'bank', target: 'savings' },
    { origin: 'savings', target: 'bank' },
  ];

  it('a store that is only paid into, never paid out of, only fills', () => {
    expect(onlyFills(flows, 'rent')).toBe(true);
    expect(onlyFills(flows, 'bank')).toBe(false);
    expect(onlyFills(flows, 'savings')).toBe(false);
    // Nothing in, nothing out: a level, not a running total.
    expect(onlyFills(flows, 'idle')).toBe(false);
  });

  it('is charted as a pulse, like a heat sink; any other store is a level', () => {
    expect(chartRole({ type: 'storage', holdsState: true }, false, true)).toBe('pulse');
    expect(chartRole({ type: 'storage', holdsState: true }, false, false)).toBe('level');
    expect(chartRole({ type: 'storage', holdsState: true })).toBe('level');
  });

  it('only a store outside the boundary is another system', () => {
    const household = [{ x: 0, y: 0, w: 100, h: 100 }];
    expect(outsideBoundaries(household, { x: 150, y: 50 })).toBe(true);
    expect(outsideBoundaries(household, { x: 50, y: 50 })).toBe(false);
    // No boundary drawn: nothing is known to be outside.
    expect(outsideBoundaries([], { x: 150, y: 50 })).toBe(false);
  });
});

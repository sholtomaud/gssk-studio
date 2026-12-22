import { describe, expect, it } from 'vitest';
import { afterFit, screen, symmetricEigen, type ParamInfo } from '../../src/fit/identifiability.ts';

const P = (key: string, scale: 'log' | 'linear' = 'log'): ParamInfo => ({
  key,
  label: key,
  scale,
});

/** Residual sensitivities over 20 observations: smooth, distinct shapes. */
const col = (f: (t: number) => number) => Array.from({ length: 20 }, (_, i) => f(i / 19));
const J = (...cols: number[][]) => cols[0]!.map((_, i) => cols.map((c) => c[i]!));

describe('identifiability screen (#63)', () => {
  it('eigen-decomposes a symmetric matrix', () => {
    const { values, vectors } = symmetricEigen([
      [2, 1],
      [1, 2],
    ]);
    expect([...values].sort()).toEqual([expect.closeTo(1, 12), expect.closeTo(3, 12)]);
    const i3 = values.findIndex((v) => Math.abs(v - 3) < 1e-9);
    expect(Math.abs(vectors[0]![i3]!)).toBeCloseTo(Math.SQRT1_2, 12);
    expect(vectors[0]![i3]! * vectors[1]![i3]!).toBeGreaterThan(0);
  });

  it('flags a pair that only appears as its product, and leaves the others alone', () => {
    // r depends on ln k3 + ln k5 only: their columns are equal.
    const a = col((t) => Math.exp(-t));
    const b = col((t) => Math.sin(3 * t));
    const r = screen(J(a, b, a), [P('k3'), P('k1'), P('k5')]);
    const f = r.flags.find((x) => x.kind === 'collinear')!;
    expect(f.keys.sort()).toEqual(['k3', 'k5']);
    expect(f.message).toMatch(/as their product/);
    expect(r.advice[0]).toMatch(/Fix all but one of k3, k5.*add an observation/);
    expect(r.identifiable).toEqual(['k1']);
    expect(r.condition).toBeGreaterThan(1e6);
  });

  it('calls an opposite pair a ratio, and a mixed-scale pair a combination', () => {
    const a = col((t) => 1 + t * t);
    const ratio = screen(
      J(
        a,
        a.map((x) => -x)
      ),
      [P('a'), P('b')]
    );
    expect(ratio.flags[0]!.message).toMatch(/as their ratio/);
    const mixed = screen(J(a, a), [P('k'), P('v', 'linear')]);
    expect(mixed.flags[0]!.message).toMatch(/only a combination/);
  });

  it('flags a parameter the observations do not see, and ranks influence', () => {
    const r = screen(
      J(
        col((t) => 2 * (1 - t)),
        col(() => 0),
        col((t) => t)
      ),
      [P('x'), P('dead'), P('y')]
    );
    expect(r.flags).toEqual([expect.objectContaining({ kind: 'uninformed', keys: ['dead'] })]);
    expect(r.influence.map((i) => i.key)).toEqual(['x', 'y', 'dead']);
    expect(r.influence[1]!.relative).toBeCloseTo(0.5, 12);
    expect(r.advice[0]).toMatch(/leave it out of the fit/);
  });

  it('passes well-separated parameters', () => {
    const r = screen(
      J(
        col((t) => Math.exp(-t)),
        col((t) => Math.sin(3 * t))
      ),
      [P('a'), P('b')]
    );
    expect(r.flags).toEqual([]);
    expect(r.identifiable).toEqual(['a', 'b']);
    expect(r.condition).toBeLessThan(10);
  });

  it('after a fit, flags wide intervals, large standard errors and strong correlation', () => {
    const j = J(
      col((t) => Math.exp(-t)),
      col((t) => Math.sin(3 * t)),
      col((t) => t * t)
    );
    const r = afterFit(
      j,
      [
        { ...P('wide'), after: 1, se: 0.2, interval: [0.1, 5] },
        { ...P('se', 'linear'), after: 2, se: 1.5, interval: [-1, 5] },
        { ...P('fine'), after: 3, se: 0.1, interval: [2.8, 3.2] },
      ],
      [
        [1, 0.1, 0.97],
        [0.1, 1, 0],
        [0.97, 0, 1],
      ]
    );
    expect(r.stage).toBe('after');
    const kinds = r.flags.map((f) => `${f.kind}:${f.keys.join(',')}`);
    expect(kinds).toEqual([
      'poorly-determined:wide',
      'poorly-determined:se',
      'correlated:wide,fine',
    ]);
    expect(r.flags[0]!.message).toMatch(/factor of 50/);
    expect(r.flags[1]!.message).toMatch(/75 %/);
    expect(r.identifiable).toEqual([]);
  });
});

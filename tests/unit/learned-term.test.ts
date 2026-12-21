import { describe, expect, it } from 'vitest';
import { evaluate, initialWeights, weightCount } from '../../src/research/learned-term/mlp.ts';
import { integrate } from '../../src/research/learned-term/ode.ts';
import { polynomialLibrary, stlsq } from '../../src/research/learned-term/sindy.ts';

describe('learned-term spike building blocks (#70)', () => {
  it('RK4 matches the exact solution of exponential decay', () => {
    const at = [0, 1, 2.5, 10];
    const y = integrate((_t, v) => [-0.3 * v[0]!], [5], 0, 0.1, at);
    at.forEach((t, i) => expect(y[i]![0]).toBeCloseTo(5 * Math.exp(-0.3 * t), 6));
  });

  it('SINDy recovers a sparse polynomial and drops the terms that are not there', () => {
    const xs = Array.from({ length: 50 }, (_, i) => 10 + i * 2);
    const ys = xs.map((x) => 0.05 * x + 0.0005 * x * x);
    const xi = stlsq(polynomialLibrary(3, 'S'), xs, ys, 0.05);
    expect(xi[0]).toBe(0);
    expect(xi[1]).toBeCloseTo(0.05, 6);
    expect(xi[2]).toBeCloseTo(0.0005, 8);
    expect(xi[3]).toBe(0);
  });

  it('the MLP is seeded, non-negative, and starts near the requested value', () => {
    const s = { hidden: 4, inputScale: 100, outputScale: 1 };
    expect(weightCount(s)).toBe(13);
    expect(initialWeights(s, 7)).toEqual(initialWeights(s, 7));
    expect(initialWeights(s, 7)).not.toEqual(initialWeights(s, 8));
    const w = initialWeights(s, 7, 2);
    for (const x of [0, 50, 200]) expect(evaluate(s, w, x)).toBeGreaterThan(0);
  });
});

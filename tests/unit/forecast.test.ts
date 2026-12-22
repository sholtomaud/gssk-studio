import { describe, expect, it } from 'vitest';
import {
  bands,
  cholesky,
  coverage,
  normals,
  parameterDistribution,
  quantile,
  sampleParameters,
} from '../../src/fit/forecast.ts';
import { uniforms } from '../../src/sim/seeds.ts';

describe('forecast helpers (#64)', () => {
  it('Cholesky factors a positive-definite matrix and refuses one that is not', () => {
    const A = [
      [4, 2, 0.4],
      [2, 5, 1],
      [0.4, 1, 3],
    ];
    const L = cholesky(A)!;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        expect(L[i]!.reduce((s, v, k) => s + v * L[j]![k]!, 0)).toBeCloseTo(A[i]![j]!, 12);
    expect(L[0]![1]).toBe(0);
    expect(
      cholesky([
        [1, 2],
        [2, 1],
      ])
    ).toBeNull();
  });

  it('draws standard normals, repeatably', () => {
    const z = normals(uniforms('3'));
    const xs = Array.from({ length: 20000 }, () => z());
    const m = xs.reduce((a, b) => a + b, 0) / xs.length;
    const v = xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length;
    expect(Math.abs(m)).toBeLessThan(0.03);
    expect(v).toBeCloseTo(1, 1);
    expect(xs.filter((x) => Math.abs(x) < 1.6449).length / xs.length).toBeCloseTo(0.9, 2);
    const again = normals(uniforms('3'));
    expect(Array.from({ length: 10 }, () => again())).toEqual(xs.slice(0, 10));
  });

  it('quantiles interpolate (type 7) and bands are ordered', () => {
    expect(quantile([1, 2, 3, 4, 5], 0.5)).toBe(3);
    expect(quantile([1, 2, 3, 4], 0.25)).toBeCloseTo(1.75, 12);
    expect(quantile([], 0.5)).toBeNaN();
    const b = bands(Array.from({ length: 101 }, (_, i) => [i, 2 * i, NaN]));
    expect(b.median.slice(0, 2)).toEqual([50, 100]);
    expect(b.p05[0]).toBeCloseTo(5, 12);
    expect(b.p95[1]).toBeCloseTo(190, 12);
    expect(b.median[2]).toBeNaN();
  });

  it('turns standard errors and correlation into a distribution on ln x and x', () => {
    const d = parameterDistribution(
      [
        { key: 'k', label: 'k', scale: 'log', after: 2, se: 0.2 },
        { key: 'v', label: 'v', scale: 'linear', after: 10, se: 1, lo: 0 },
      ],
      [
        [1, 0.5],
        [0.5, 1],
      ]
    )!;
    expect(d.draws[0]!.mean).toBeCloseTo(Math.log(2), 12);
    expect(d.draws[1]!.mean).toBe(10);
    expect(d.covariance[0]![0]).toBeCloseTo(0.01, 12); // (0.2 / 2)²
    expect(d.covariance[0]![1]).toBeCloseTo(0.5 * 0.1 * 1, 12);
    expect(d.draws[1]!.lo).toBe(0);
    expect(
      parameterDistribution([{ key: 'k', label: 'k', scale: 'log', after: 1, se: null }], [[1]])
    ).toBeNull();
  });

  it('samples parameter sets with the stated covariance, repeatably and inside bounds', () => {
    const draws = [
      { key: 'a', label: 'a', scale: 'log' as const, mean: Math.log(3) },
      { key: 'b', label: 'b', scale: 'linear' as const, mean: 1, lo: 0 },
    ];
    const cov = [
      [0.04, 0.03],
      [0.03, 0.09],
    ];
    const sets = sampleParameters(draws, cov, 5000, '11');
    expect(sampleParameters(draws, cov, 5000, '11')).toEqual(sets);
    const la = sets.map((s) => Math.log(s.a!));
    const b = sets.map((s) => s.b!);
    const mean = (v: number[]) => v.reduce((x, y) => x + y, 0) / v.length;
    const ma = mean(la);
    const mb = mean(b);
    expect(ma).toBeCloseTo(Math.log(3), 1);
    expect(mean(la.map((x) => (x - ma) ** 2))).toBeCloseTo(0.04, 2);
    expect(mean(la.map((x, i) => (x - ma) * (b[i]! - mb)))).toBeCloseTo(0.03, 2);
    expect(Math.min(...b)).toBeGreaterThanOrEqual(0);
  });

  it('scores coverage of observations against a band', () => {
    const t = [0, 1, 2];
    const c = coverage(t, [0, 0, 0], [1, 2, 3], {
      times: [0.5, 1.5, 2, 5],
      values: [0.9, 2.6, 1, 0],
    });
    expect(c).toEqual({ n: 3, inside: 2, fraction: 2 / 3 });
  });
});

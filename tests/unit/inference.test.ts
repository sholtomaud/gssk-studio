import { describe, expect, it } from 'vitest';
import {
  chiSquareSf,
  compareModels,
  gaussianCriteria,
  parameterUncertainty,
  tQuantile,
} from '../../src/fit/inference.ts';
import { LevenbergMarquardt } from '../../src/fit/lm.ts';

describe('distributions', () => {
  it('Student t quantiles match the printed tables', () => {
    expect(tQuantile(0.975, 1)).toBeCloseTo(12.7062, 3);
    expect(tQuantile(0.975, 5)).toBeCloseTo(2.5706, 3);
    expect(tQuantile(0.975, 12)).toBeCloseTo(2.1788, 3);
    expect(tQuantile(0.975, 120)).toBeCloseTo(1.9799, 3);
    expect(tQuantile(0.5, 9)).toBe(0);
    expect(tQuantile(0.025, 5)).toBeCloseTo(-2.5706, 3);
  });

  it('chi-square upper tails match the printed 5% points', () => {
    expect(chiSquareSf(3.8415, 1)).toBeCloseTo(0.05, 4);
    expect(chiSquareSf(5.9915, 2)).toBeCloseTo(0.05, 4);
    expect(chiSquareSf(7.8147, 3)).toBeCloseTo(0.05, 4);
    expect(chiSquareSf(11.0705, 5)).toBeCloseTo(0.05, 4);
    expect(chiSquareSf(0, 3)).toBe(1);
    // df 2: the tail is exp(−x/2) exactly.
    expect(chiSquareSf(4, 2)).toBeCloseTo(Math.exp(-2), 12);
  });
});

// A straight line fitted by LM must give the textbook OLS answer:
// Var(slope) = σ²/Sxx, Var(intercept) = σ²(1/n + x̄²/Sxx), σ² = RSS/(n − 2).
describe('parameter uncertainty (linearised at the optimum)', () => {
  const xs = [1, 2, 3, 4, 5, 6, 7, 8];
  const ys = [2.1, 3.9, 6.2, 7.8, 10.1, 12.2, 13.8, 16.1];
  const n = xs.length;
  const xbar = xs.reduce((a, b) => a + b, 0) / n;
  const ybar = ys.reduce((a, b) => a + b, 0) / n;
  const sxx = xs.reduce((a, x) => a + (x - xbar) ** 2, 0);
  const sxy = xs.reduce((a, x, i) => a + (x - xbar) * (ys[i]! - ybar), 0);
  const slope = sxy / sxx;
  const icept = ybar - slope * xbar;
  const rss = xs.reduce((a, x, i) => a + (ys[i]! - icept - slope * x) ** 2, 0);
  const s2 = rss / (n - 2);

  const lm = new LevenbergMarquardt((th) => xs.map((x, i) => th[0]! + th[1]! * x - ys[i]!), [0, 0]);
  while (!lm.done) lm.iterate();

  it('reproduces OLS standard errors, intervals and correlation', () => {
    const u = parameterUncertainty(lm.jacobian, lm.state.sse, lm.state.theta, 0.95)!;
    expect(u.df).toBe(6);
    expect(u.sigma2).toBeCloseTo(s2, 10);
    expect(u.se[1]).toBeCloseTo(Math.sqrt(s2 / sxx), 5);
    expect(u.se[0]).toBeCloseTo(Math.sqrt(s2 * (1 / n + xbar ** 2 / sxx)), 5);
    const t = tQuantile(0.975, 6);
    expect(u.intervals[1]![0]).toBeCloseTo(slope - t * Math.sqrt(s2 / sxx), 4);
    expect(u.intervals[1]![1]).toBeCloseTo(slope + t * Math.sqrt(s2 / sxx), 4);
    // Corr(intercept, slope) = −x̄ / √(Σx²/n)
    const sumx2 = xs.reduce((a, x) => a + x * x, 0);
    expect(u.correlation[0]![1]).toBeCloseTo(-xbar / Math.sqrt(sumx2 / n), 5);
    expect(u.correlation[1]![1]).toBeCloseTo(1, 12);
  });

  it('gives nothing when the data cannot inform the parameters', () => {
    expect(parameterUncertainty([[1, 2]], 0.1, [0, 0], 0.95)).toBeNull();
    expect(
      parameterUncertainty(
        [
          [1, 2],
          [2, 4],
          [3, 6],
        ],
        0.1,
        [0, 0],
        0.95
      )
    ).toBeNull();
  });
});

describe('model comparison (Gaussian errors)', () => {
  it('AIC and BIC follow from the maximised Gaussian log-likelihood', () => {
    const n = 20;
    const sse = 3.5;
    const p = 2;
    const c = gaussianCriteria(sse, n, p);
    const logLik = -(n / 2) * (Math.log((2 * Math.PI * sse) / n) + 1);
    expect(c.logLik).toBeCloseTo(logLik, 12);
    // k = p + 1: the error variance is estimated too.
    expect(c.aic).toBeCloseTo(2 * (p + 1) - 2 * logLik, 12);
    expect(c.bic).toBeCloseTo((p + 1) * Math.log(n) - 2 * logLik, 12);
  });

  it('a likelihood-ratio test is given only for a declared nesting', () => {
    const a = { name: 'two rates', sse: 2.0, n: 30, p: 2 };
    const b = { name: 'three rates', sse: 1.4, n: 30, p: 3 };
    const undeclared = compareModels(a, b);
    expect(undeclared.lrt).toBeNull();
    // ΔAIC = 30·ln(2.0/1.4) − 2 = 8.70 in favour of three rates.
    expect(undeclared.preferredByAic).toBe('three rates');
    expect(undeclared.deltaAic).toBeCloseTo(30 * Math.log(2.0 / 1.4) - 2, 10);
    const declared = compareModels(a, b, { reduced: 'two rates' });
    const lambda = 30 * Math.log(2.0 / 1.4);
    expect(declared.lrt!.statistic).toBeCloseTo(lambda, 12);
    expect(declared.lrt!.df).toBe(1);
    expect(declared.lrt!.p).toBeCloseTo(chiSquareSf(lambda, 1), 12);
  });

  it('refuses to compare models fitted to different observations, or a nesting that cannot be', () => {
    expect(() =>
      compareModels({ name: 'a', sse: 1, n: 30, p: 2 }, { name: 'b', sse: 1, n: 29, p: 3 })
    ).toThrow(/same observations/);
    expect(() =>
      compareModels(
        { name: 'a', sse: 1, n: 30, p: 3 },
        { name: 'b', sse: 1, n: 30, p: 3 },
        { reduced: 'a' }
      )
    ).toThrow(/fewer parameters/);
  });
});

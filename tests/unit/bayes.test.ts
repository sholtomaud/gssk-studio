import { describe, expect, it } from 'vitest';
import {
  defaultPrior,
  effectiveSampleSize,
  logPriorPhi,
  MetropolisChain,
  pointwiseLogLik,
  splitRhat,
  summarise,
  waic,
  type Prior,
} from '../../src/fit/bayes.ts';
import { normals } from '../../src/fit/normals.ts';
import { uniforms } from '../../src/sim/seeds.ts';

/** ∫ exp(f) over [a, b] by the trapezium rule. */
const integrate = (f: (x: number) => number, a: number, b: number, n = 20000) => {
  const h = (b - a) / n;
  let s = 0.5 * (Math.exp(f(a)) + Math.exp(f(b)));
  for (let i = 1; i < n; i++) s += Math.exp(f(a + i * h));
  return s * h;
};

describe('priors and likelihoods (#66)', () => {
  const priors: [Prior, 'log' | 'linear', number, number][] = [
    [{ kind: 'lognormal', median: 2, sdLog: 0.5 }, 'log', -5, 6],
    [{ kind: 'lognormal', median: 2, sdLog: 0.5 }, 'linear', 1e-9, 40],
    [{ kind: 'normal', mean: 3, sd: 1.5 }, 'linear', -15, 21],
    [{ kind: 'normal', mean: 3, sd: 1.5 }, 'log', -12, 3],
    [{ kind: 'uniform', lo: 1, hi: 4 }, 'log', 0, Math.log(4)],
    [{ kind: 'uniform', lo: -1, hi: 4 }, 'linear', -1, 4],
  ];
  for (const [p, scale, a, b] of priors)
    it(`a ${p.kind} prior's density on φ (${scale}) integrates to its mass`, () => {
      // The normal prior on a log-scale φ only covers x > 0.
      const mass = p.kind === 'normal' && scale === 'log' ? 0.9772498680518208 : 1;
      expect(integrate((x) => logPriorPhi(p, x, scale), a, b)).toBeCloseTo(mass, 3);
    });

  it('the default prior is within a factor of 10 at about 95 %', () => {
    const p = defaultPrior(0.5, 'log');
    expect(p).toEqual({ kind: 'lognormal', median: 0.5, sdLog: Math.log(10) / 2 });
    expect(defaultPrior(-3, 'linear')).toEqual({ kind: 'normal', mean: -3, sd: 6 });
  });

  it('Gaussian and Student-t log-likelihoods are normalised densities', () => {
    for (const kind of ['gaussian', 'student-t'] as const) {
      const f = (r: number) => pointwiseLogLik([r], 0.7, kind)[0]!;
      expect(integrate(f, -200, 200, 400000)).toBeCloseTo(1, 3);
    }
    // Student-t is heavier-tailed: an outlier costs less.
    expect(pointwiseLogLik([8], 1, 'student-t')[0]!).toBeGreaterThan(
      pointwiseLogLik([8], 1, 'gaussian')[0]!
    );
  });
});

describe('adaptive Metropolis and diagnostics (#66)', () => {
  /** A correlated bivariate normal, mean (1, −2), sd (1, 0.5), ρ = 0.8. */
  const mu = [1, -2];
  const S = [
    [1, 0.4],
    [0.4, 0.25],
  ];
  const det = S[0]![0]! * S[1]![1]! - S[0]![1]! ** 2;
  const inv = [
    [S[1]![1]! / det, -S[0]![1]! / det],
    [-S[1]![0]! / det, S[0]![0]! / det],
  ];
  const logp = (x: number[]) => {
    const d = [x[0]! - mu[0]!, x[1]! - mu[1]!];
    return (
      -0.5 *
      (d[0]! * (inv[0]![0]! * d[0]! + inv[0]![1]! * d[1]!) +
        d[1]! * (inv[1]![0]! * d[0]! + inv[1]![1]! * d[1]!))
    );
  };
  const run = (seed: string, x0: number[]) => {
    const c = new MetropolisChain(logp, x0, {
      warmup: 1000,
      draws: 4000,
      seed,
      proposal: [
        [0.1, 0],
        [0, 0.1],
      ],
    });
    while (!c.done) c.advance();
    return c.result();
  };

  it('recovers a known distribution from four dispersed chains, with R̂ < 1.01', () => {
    const chains = [run('1', [4, 0]), run('2', [-2, -4]), run('3', [1, 1]), run('4', [0, -3])];
    for (const c of chains) {
      expect(c.acceptance).toBeGreaterThan(0.2);
      expect(c.acceptance).toBeLessThan(0.8);
    }
    for (const k of [0, 1]) {
      const per = chains.map((c) => c.draws.map((d) => d[k]!));
      expect(splitRhat(per)).toBeLessThan(1.01);
      expect(effectiveSampleSize(per)).toBeGreaterThan(400);
      const s = summarise(per.flat());
      expect(s.mean).toBeCloseTo(mu[k]!, 1);
      expect(s.sd).toBeCloseTo(Math.sqrt(S[k]![k]!), 1);
    }
    const again = run('1', [4, 0]);
    expect(again.draws).toEqual(chains[0]!.draws);
  });

  it('R̂ is large when the chains disagree', () => {
    const z = normals(uniforms('9'));
    const a = Array.from({ length: 500 }, () => z());
    const b = Array.from({ length: 500 }, () => 3 + z());
    expect(splitRhat([a, b])).toBeGreaterThan(1.5);
  });

  it('ESS is about N for independent draws and N(1 − ρ)/(1 + ρ) for AR(1)', () => {
    const z = normals(uniforms('5'));
    const iid = Array.from({ length: 4 }, () => Array.from({ length: 2000 }, () => z()));
    expect(effectiveSampleSize(iid) / 8000).toBeGreaterThan(0.85);
    expect(effectiveSampleSize(iid) / 8000).toBeLessThan(1.15);
    const rho = 0.9;
    const ar = Array.from({ length: 4 }, () => {
      let x = 0;
      return Array.from({ length: 5000 }, () => (x = rho * x + Math.sqrt(1 - rho * rho) * z()));
    });
    const expected = (20000 * (1 - rho)) / (1 + rho);
    expect(effectiveSampleSize(ar) / expected).toBeGreaterThan(0.75);
    expect(effectiveSampleSize(ar) / expected).toBeLessThan(1.33);
  });

  it('WAIC: no penalty when every draw agrees, a penalty when they vary', () => {
    const same = waic([
      [-1, -2],
      [-1, -2],
    ]);
    expect(same.pWaic).toBe(0);
    expect(same.elpd).toBeCloseTo(-3, 12);
    expect(same.waic).toBeCloseTo(6, 12);
    const vary = waic([
      [-1, -2],
      [-3, -2],
    ]);
    expect(vary.pWaic).toBeCloseTo(2, 12);
  });
});

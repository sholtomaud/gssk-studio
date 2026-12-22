/**
 * The Bayesian workflow on the real kernel (#66): synthetic reservoir data
 * with Gaussian noise; the posterior of the runoff and release rates contains
 * the true rates, and the chains converge (R̂ < 1.01).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { trajectories } from '../../src/fit/calibrate.ts';
import { normals } from '../../src/fit/normals.ts';
import { PosteriorSession, priorPredictive } from '../../src/fit/posterior.ts';
import { interpolate } from '../../src/fit/stats.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { uniforms } from '../../src/sim/seeds.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const TRUTH = { runoff: 0.8, release: 0.02 };
const SPECS = ['runoff', 'release'];

function synthetic(): StudioModel {
  const truth = cloneModel(EXAMPLES[2]!.model);
  delete truth._observations;
  truth.config.dt = 0.5; // a coarser step keeps the test quick; the sampler is the same
  const run = trajectories(kernel, truth, ['reservoir']);
  const z = normals(uniforms('2026'));
  const ts = Array.from({ length: 41 }, (_, i) => i * 2.5);
  const values = ts.map((t) => interpolate(run.times, run.series.get('reservoir')!, t) + 4 * z());
  const m = cloneModel(truth);
  m._observations = [{ id: 'r', name: 'Reservoir', target: 'reservoir', times: ts, values }];
  for (const id of SPECS) m.edges.find((e) => e.id === id)!.params.k *= 1.3;
  return m;
}

describe('posterior sampling on the kernel (#66)', { timeout: 120_000 }, () => {
  it('contains the true rates, with R̂ < 1.01, and checks itself against the data', () => {
    const s = new PosteriorSession(kernel, synthetic(), SPECS, {
      seed: '7',
      chains: 4,
      warmup: 1000,
      draws: 3000,
    });
    while (!s.done) s.advance(Infinity);
    const r = s.result();
    expect(r.problems).toEqual([]);
    expect(r.converged).toBe(true);
    for (const p of [...r.params, r.sigma]) {
      expect(p.rhat).toBeLessThan(1.01);
      expect(p.ess).toBeGreaterThan(100);
    }
    for (const p of r.params) {
      const truth = TRUTH[p.key.replace(/^edge:(.+):params\.k$/, '$1') as keyof typeof TRUTH];
      expect(p.summary!.q05).toBeLessThan(truth);
      expect(p.summary!.q95).toBeGreaterThan(truth);
    }
    // σ in units of the series' spread: the noise was 4 against a spread of about 50.
    expect(r.sigma.summary!.q50).toBeGreaterThan(0.04);
    expect(r.sigma.summary!.q50).toBeLessThan(0.15);
    for (const a of r.acceptance) expect(a).toBeGreaterThan(0.1);
    const pp = r.predictive![0]!;
    expect(pp.coverage!.fitN).toBe(41);
    expect(pp.coverage!.fit).toBeGreaterThan(0.8);
    expect(r.waic!.pWaic).toBeGreaterThan(0);
    expect(r.waic!.pWaic).toBeLessThan(10);
  });

  it('refuses to report a posterior whose chains have not converged', () => {
    const s = new PosteriorSession(kernel, synthetic(), SPECS, {
      seed: '7',
      chains: 2,
      warmup: 100,
      draws: 100,
    });
    while (!s.done) s.advance(Infinity);
    const r = s.result();
    expect(r.converged).toBe(false);
    expect(r.problems.length).toBeGreaterThan(0);
    expect(r.params.every((p) => p.summary === undefined)).toBe(true);
    expect(r.predictive).toBeUndefined();
  });

  it('a prior predictive check draws a band against the data before fitting', () => {
    const p = priorPredictive(kernel, synthetic(), SPECS, { seed: '3', samples: 60 });
    expect(p.samples).toBe(60);
    const b = p.bands[0]!;
    expect(b.times).toHaveLength(201);
    // Priors within ×10 of the starting rates: much wider than the data.
    const i = 160;
    expect(b.p95[i]! - b.p05[i]!).toBeGreaterThan(100);
    expect(p.priors[0]).toMatchObject({ kind: 'lognormal' });
  });
});

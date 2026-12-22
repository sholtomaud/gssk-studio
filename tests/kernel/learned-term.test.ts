import { beforeAll, describe, expect, it } from 'vitest';
import { CalibrationSession, trajectories } from '../../src/fit/calibrate.ts';
import { interpolate } from '../../src/fit/stats.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import { rng } from '../../src/research/learned-term/mlp.ts';
import { integrate } from '../../src/research/learned-term/ode.ts';
import { polynomialLibrary, stlsq } from '../../src/research/learned-term/sindy.ts';
import { trainLearnedOutflow } from '../../src/research/learned-term/train.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { loadKernel } from './helpers.ts';

// Issue #70 spike (ADR 0038): a reservoir loses water through a pathway the
// drawn model lacks (evaporation ∝ S², an interaction of the storage with
// itself). A learned outflow finds it, SINDy names it, and the named term
// becomes an ordinary flow recalibrated on the kernel. No network is left.

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const INFLOW = 10 * 0.8;
const RELEASE = 0.05;
const EVAP = 0.0005;

/** The reservoir without the town: rain → reservoir → downstream (release), starting at 10. */
function reduced(): StudioModel {
  const m = cloneModel(EXAMPLES[2]!.model);
  delete m._observations;
  m.nodes = m.nodes.filter((n) => n.id !== 'town');
  m.edges = m.edges.filter((e) => e.id !== 'supply');
  const r = m.nodes.find((n) => n.id === 'reservoir')!;
  r.value = 10;
  r.visual.capacity = 1000;
  m.edges.find((e) => e.id === 'release')!.params.k = RELEASE;
  return m;
}

function withEvaporation(m: StudioModel, k: number): StudioModel {
  const t = cloneModel(m);
  t.edges.push({
    id: 'evaporation',
    origin: 'reservoir',
    target: 'downstream',
    logic: 'interaction',
    params: { k, control_node: 'reservoir' },
  });
  return t;
}

const TIMES = Array.from({ length: 51 }, (_, i) => i * 2);

/** Synthetic gauge from the true model on the kernel, with seeded Gaussian noise σ = 0.5. */
function observations(): number[] {
  const run = trajectories(kernel, withEvaporation(reduced(), EVAP), ['reservoir']);
  const r = rng(70);
  return TIMES.map((t) => {
    const z = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    return interpolate(run.times, run.series.get('reservoir')!, t) + 0.5 * z;
  });
}

describe('learning a missing term (#70 spike)', () => {
  it('the TypeScript integrator matches the kernel on the same model', () => {
    for (const k of [0, EVAP]) {
      const run = trajectories(kernel, withEvaporation(reduced(), k), ['reservoir']);
      const ts = integrate(
        (_t, y) => [INFLOW - RELEASE * y[0]! - k * y[0]! ** 2],
        [10],
        0,
        0.1,
        TIMES
      );
      const worst = Math.max(
        ...TIMES.map((t, i) =>
          Math.abs(ts[i]![0]! - interpolate(run.times, run.series.get('reservoir')!, t))
        )
      );
      expect(worst).toBeLessThan(1e-6);
    }
  });

  it('finds the missing outflow, names it, and recalibrates it as an ordinary flow', () => {
    const values = observations();
    const obs = [{ id: 'g', name: 'gauge', target: 'reservoir', times: TIMES, values }];

    // 1. The drawn model, calibrated: the best release rate still misses the shape.
    const m = reduced();
    m._observations = obs;
    const base = new CalibrationSession(kernel, m, ['release']);
    while (!base.done) base.advance(0);
    const baseFit = base.result();

    // 2. A learned outflow g(S) beside the known release, trained in TypeScript.
    const trained = trainLearnedOutflow(
      { times: TIMES, values, inflow: INFLOW, s0: 10, dt: 0.1 },
      RELEASE,
      {
        hidden: 4,
        seed: 1,
      }
    );
    const rmse = Math.sqrt(trained.sse / TIMES.length);
    const baseRmse = baseFit.fits[0]!.after.rmse;
    expect(rmse).toBeLessThan(baseRmse / 2);
    expect(rmse).toBeLessThan(0.5 * 1.3);

    // 3. SINDy on the whole outflow, k·S + g(S), sampled along the fitted trajectory: where
    //    the data are, and so as dense as the evidence (the reservoir rises fast through low
    //    levels, where g is barely constrained).
    const xs = integrate(
      (_t, y) => [INFLOW - trained.k * y[0]! - trained.g(y[0]!)],
      [10],
      0,
      0.1,
      TIMES
    ).map((y) => y[0]!);
    const ys = xs.map((s) => trained.k * s + trained.g(s));
    const xi = stlsq(polynomialLibrary(3, 'S'), xs, ys, 0.1);
    expect(xi[0]).toBe(0);
    expect(xi[3]).toBe(0);
    expect(xi[2]! / EVAP).toBeGreaterThan(0.5);
    expect(xi[2]! / EVAP).toBeLessThan(2);

    // 4. The S² term becomes an interaction flow, recalibrated with release on the kernel.
    const proposed = withEvaporation(m, xi[2]!);
    proposed.edges.find((e) => e.id === 'release')!.params.k = xi[1]!;
    const cal = new CalibrationSession(kernel, proposed, ['release', 'evaporation']);
    while (!cal.done) cal.advance(0);
    const r = cal.result();
    // Within 25 % of the truth. (On this noise draw the linearised 95 % interval for the
    // evaporation rate, release and evaporation being strongly anti-correlated, just misses
    // the true value: see the spike report.)
    for (const [id, truth] of [
      ['release', RELEASE],
      ['evaporation', EVAP],
    ] as const) {
      const rate = r.rates.find((x) => x.edgeId === id)!;
      expect(rate.after / truth).toBeGreaterThan(0.8);
      expect(rate.after / truth).toBeLessThan(1.25);
    }
    // Down to the noise (σ = 0.5) with two ordinary flows and no network.
    expect(r.fits[0]!.after.rmse).toBeLessThan(baseRmse / 2);
    expect(r.fits[0]!.after.rmse).toBeLessThan(0.5 * 1.3);
  }, 60_000);
});

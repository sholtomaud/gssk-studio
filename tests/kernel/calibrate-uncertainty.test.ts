import { beforeAll, describe, expect, it } from 'vitest';
import { CalibrationSession, trajectories } from '../../src/fit/calibrate.ts';
import { interpolate } from '../../src/fit/stats.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

/** The reservoir example observed at 21 times with a fixed ±3 % pattern, rates knocked off. */
function setup(): { model: StudioModel; truth: number[] } {
  const truthModel = cloneModel(EXAMPLES[2]!.model);
  delete truthModel._observations;
  const run = trajectories(kernel, truthModel, ['reservoir', 'town']);
  const ts = Array.from({ length: 21 }, (_, i) => i * 5);
  const wobble = (i: number) => 1 + 0.03 * Math.sin(i * 2.3 + 0.7);
  const at = (id: string, phase: number) =>
    ts.map((t, i) => interpolate(run.times, run.series.get(id)!, t) * wobble(i + phase));
  const model = cloneModel(truthModel);
  model._observations = [
    { id: 'r', name: 'reservoir', target: 'reservoir', times: ts, values: at('reservoir', 0) },
    { id: 't', name: 'town', target: 'town', times: ts, values: at('town', 11) },
  ];
  const truth = ['runoff', 'release'].map((id) => model.edges.find((e) => e.id === id)!.params.k);
  for (const id of ['runoff', 'release']) model.edges.find((e) => e.id === id)!.params.k *= 1.5;
  return { model, truth };
}

describe('calibration uncertainty and comparison (#45)', () => {
  it('gives each rate a positive 95% interval around its estimate, and the correlation of the rates', () => {
    const { model } = setup();
    const cal = new CalibrationSession(kernel, model, ['runoff', 'release']);
    while (!cal.done) cal.advance(0);
    const r = cal.result();
    for (const rate of r.rates) {
      expect(rate.interval).not.toBeNull();
      const [lo, hi] = rate.interval!;
      expect(lo).toBeGreaterThan(0);
      expect(lo).toBeLessThan(rate.after);
      expect(hi).toBeGreaterThan(rate.after);
    }
    const u = r.uncertainty!;
    expect(u.level).toBe(0.95);
    expect(u.df).toBe(42 - 2);
    expect(u.correlation[0]![0]).toBeCloseTo(1, 12);
    expect(Math.abs(u.correlation[0]![1]!)).toBeLessThanOrEqual(1);
    expect(u.assumptions.join(' ')).toMatch(/independent/);
  });

  it('compares the calibrated model with the starting one, a declared nesting', () => {
    const { model } = setup();
    const cal = new CalibrationSession(kernel, model, ['runoff', 'release']);
    while (!cal.done) cal.advance(0);
    const c = cal.result().comparison!;
    expect(c.lrt).not.toBeNull();
    expect(c.lrt!.df).toBe(2);
    expect(c.lrt!.reduced).toBe('starting rates');
    expect(c.preferredByAic).toBe('calibrated rates');
    expect(c.lrt!.p).toBeLessThan(0.001);
  });
});

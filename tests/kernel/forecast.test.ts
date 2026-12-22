/**
 * Forecasts on the real kernel (#64): synthetic observations from a known
 * reservoir with Gaussian noise; calibrate on the first 60 time units, hold
 * out the rest, forecast to the end and score the held-out coverage.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CalibrationSession, trajectories } from '../../src/fit/calibrate.ts';
import { forecastModel } from '../../src/fit/forecast.ts';
import { interpolate } from '../../src/fit/stats.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { normals } from '../../src/fit/forecast.ts';
import { uniforms } from '../../src/sim/seeds.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const HOLDOUT = 60;

function synthetic(seed: string): StudioModel {
  const truth = cloneModel(EXAMPLES[2]!.model);
  delete truth._observations;
  const run = trajectories(kernel, truth, ['reservoir']);
  const z = normals(uniforms(seed));
  const ts = Array.from({ length: 41 }, (_, i) => i * 2.5);
  const values = ts.map((t) => {
    const v = interpolate(run.times, run.series.get('reservoir')!, t);
    return v + 4 * z();
  });
  const m = cloneModel(truth);
  m._observations = [{ id: 'r', name: 'Reservoir', target: 'reservoir', times: ts, values }];
  for (const id of ['runoff', 'release']) m.edges.find((e) => e.id === id)!.params.k *= 1.3;
  return m;
}

async function backtest(seed: string, samples = 300) {
  const cal = new CalibrationSession(kernel, synthetic(seed), ['runoff', 'release'], 40, {
    holdoutFrom: HOLDOUT,
  });
  while (!cal.done) cal.advance(Infinity);
  const r = cal.result();
  return forecastModel(kernel, r, { samples, seed: '42' });
}

describe('forecast bands on the kernel (#64)', { timeout: 60_000 }, () => {
  it('the 90 % prediction band covers roughly 90 % of a held-out period', async () => {
    let n = 0;
    let inside = 0;
    // Coverage is a property over repeated data, so pool twelve noise realisations:
    // in any one, the fitted rates' own error moves the band as a whole.
    for (const seed of Array.from({ length: 12 }, (_, i) => String(10 + i))) {
      const f = await backtest(seed, 150);
      const c = f.series[0]!.coverage!;
      expect(c.n).toBe(17);
      n += c.n;
      inside += c.inside90;
    }
    const fraction = inside / n;
    expect(fraction).toBeGreaterThan(0.8);
    expect(fraction).toBeLessThanOrEqual(0.97);
  });

  it('bands are ordered, prediction wider than parameter, seeded, with a manifest', async () => {
    const f = await backtest('7');
    const s = f.series[0]!;
    expect(f.dataEnd).toBe(HOLDOUT);
    expect(f.times).toHaveLength(301);
    for (let i = 0; i < f.times.length; i += 30) {
      const p = s.parameter;
      expect(p.p05[i]!).toBeLessThanOrEqual(p.p25[i]!);
      expect(p.p25[i]!).toBeLessThanOrEqual(p.median[i]!);
      expect(p.median[i]!).toBeLessThanOrEqual(p.p75[i]!);
      expect(p.p75[i]!).toBeLessThanOrEqual(p.p95[i]!);
      expect(s.prediction.p95[i]! - s.prediction.p05[i]!).toBeGreaterThan(p.p95[i]! - p.p05[i]!);
    }
    expect(s.noiseSd).toBeGreaterThan(2);
    expect(s.noiseSd).toBeLessThan(6);
    expect(f.manifest).toMatchObject({ samples: 300, used: 300, failed: 0, seed: '42' });
    expect(f.manifest.sources.join(' ')).toMatch(/parameters.*noise/);
    expect(f.manifest.notIncluded.join(' ')).toMatch(/future inputs/);
    const again = await backtest('7');
    expect(again.series[0]!.prediction).toEqual(s.prediction);
  });

  it('runs past the end of the data to a later horizon', async () => {
    const cal = new CalibrationSession(kernel, synthetic('9'), ['runoff', 'release']);
    while (!cal.done) cal.advance(Infinity);
    const f = await forecastModel(kernel, cal.result(), { samples: 50, seed: '1', horizon: 150 });
    expect(f.horizon).toBe(150);
    expect(f.times.at(-1)).toBe(150);
    expect(f.dataEnd).toBe(100);
    expect(Number.isFinite(f.series[0]!.prediction.median.at(-1))).toBe(true);
    expect(f.series[0]!.coverage).toBeUndefined();
  });
});

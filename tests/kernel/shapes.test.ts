import { beforeAll, describe, expect, it } from 'vitest';
import { trajectories } from '../../src/fit/calibrate.ts';
import { CalibrationError } from '../../src/fit/calibrate.ts';
import {
  defaultTableKnots,
  periodGrid,
  ShapeSession,
  SHAPES,
  tableTimes,
  withShape,
  type Shape,
} from '../../src/fit/shapes.ts';
import { interpolate } from '../../src/fit/stats.ts';
import type { Forcing, StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const V = { x: 0, y: 0 };

const TRUE: Record<Shape, Forcing> = {
  step: { waveform: 'step', t_on: 17.3, v0: 40, v1: 65 },
  sine: { waveform: 'sine', mean: 50, amplitude: 15, period: 12, phase: 3 },
  square: { waveform: 'square', mean: 50, amplitude: 15, period: 9, phase: 2, duty: 0.5 },
  sawtooth: { waveform: 'sawtooth', mean: 50, amplitude: 15, period: 10, phase: 4 },
  table: {
    waveform: 'table',
    times: tableTimes(0, 48, 12),
    values: [40, 70, 55, 45, 80, 60, 50, 52, 75, 40, 66, 58],
    interpolation: 'linear',
    extrapolation: 'hold',
  },
};

/** A bill that feeds what has been spent; the bill itself is observed, with noise. */
function observed(f: Forcing, seed = 1): StudioModel {
  const m: StudioModel = {
    metadata: { schema_version: 4, name: 'Bill' },
    config: { t_start: 0, t_end: 48, dt: 0.1, method: 'rk4' },
    nodes: [
      { id: 'bill', type: 'source', value: 50, forcing: f, visual: V },
      { id: 'spent', type: 'storage', value: 0, visual: V },
    ],
    edges: [{ id: 'pay', origin: 'bill', target: 'spent', logic: 'linear', params: { k: 1 } }],
    _diagram: { boundaries: [] },
  };
  const run = trajectories(kernel, m, ['bill']);
  let s = seed;
  const noise = () => {
    s = (s * 16807) % 2147483647;
    return (s / 2147483647 - 0.5) * 4;
  };
  const times = Array.from({ length: 49 }, (_, i) => i);
  m._observations = [
    {
      id: 'o',
      name: 'bill',
      target: 'bill',
      times,
      values: times.map((t) => interpolate(run.times, run.series.get('bill')!, t) + noise()),
    },
  ];
  m.nodes[0]!.forcing = undefined;
  return m;
}

function compare(m: StudioModel, opts = {}) {
  const s = new ShapeSession(kernel, m, 'bill', opts);
  while (!s.done) s.advance();
  return s.result();
}

describe('choosing an input shape (issue #32)', () => {
  for (const truth of SHAPES)
    it(`picks the ${truth} on noisy data generated from a ${truth}`, () => {
      const r = compare(observed(TRUE[truth]));
      expect(r.preferredByAic).toBe(truth);
      const best = r.shapes[0]!;
      expect(best.shape).toBe(truth);
      expect(best.deltaAic).toBe(0);
      expect(best.weight).toBeGreaterThan(0.5);
      // Every candidate was fitted on the same observations.
      expect(r.shapes).toHaveLength(SHAPES.length);
      expect(new Set(r.shapes.map((x) => x.n))).toEqual(new Set([49]));
    }, 120_000);

  it('recovers the timing of a periodic input, not just its shape', () => {
    const r = compare(observed(TRUE.sine), { shapes: ['sine'] });
    const f = r.shapes[0]!.forcing;
    expect(f.period).toBeCloseTo(12, 0);
    expect(f.amplitude).toBeCloseTo(15, 0);
    expect(f.mean).toBeCloseTo(50, 0);
    expect(r.shapes[0]!.p).toBe(4);
  }, 60_000);

  it('fits only before a hold-out time', () => {
    const r = compare(observed(TRUE.step), { shapes: ['step'], holdoutFrom: 30 });
    expect(r.shapes[0]!.n).toBe(30);
    expect(r.shapes[0]!.forcing.t_on).toBeGreaterThan(16);
    expect(r.shapes[0]!.forcing.t_on).toBeLessThan(19);
  }, 60_000);

  it('works when only what the input feeds is observed', () => {
    const m = observed(TRUE.step);
    const run = trajectories(kernel, withShape(m, 'bill', TRUE.step), ['spent']);
    m._observations = [
      {
        id: 'o',
        name: 'spent',
        target: 'spent',
        times: m._observations![0]!.times,
        values: m._observations![0]!.times.map((t) =>
          interpolate(run.times, run.series.get('spent')!, t)
        ),
      },
    ];
    const r = compare(m, { shapes: ['step', 'sine'] });
    expect(r.preferredByAic).toBe('step');
  }, 60_000);

  it('only chooses shapes for sources and constants', () => {
    const m = observed(TRUE.step);
    expect(() => new ShapeSession(kernel, m, 'spent')).toThrow(CalibrationError);
    expect(() => new ShapeSession(kernel, m, 'nothing')).toThrow(/No symbol/);
  });

  it('puts the chosen shape on the input, marked as a calibration', () => {
    const m = withShape(observed(TRUE.step), 'bill', TRUE.sine);
    expect(m.nodes[0]!.forcing).toEqual(TRUE.sine);
    expect(m._provenance?.['node:bill:forcing']?.by).toBe('calibration');
  });
});

describe('shape search grids', () => {
  it('spaces periods so the next drifts by half a cycle over the span', () => {
    const g = periodGrid(1, 48);
    expect(g[0]).toBe(4);
    expect(g.at(-1)!).toBeLessThanOrEqual(48);
    for (let i = 1; i < g.length; i++)
      expect(g[i]! - g[i - 1]!).toBeCloseTo(g[i - 1]! ** 2 / 96, 6);
  });

  it('gives a table about one point per four observations', () => {
    expect(defaultTableKnots(4)).toBe(3);
    expect(defaultTableKnots(49)).toBe(12);
    expect(defaultTableKnots(24)).toBe(6);
    expect(tableTimes(0, 10, 3)).toEqual([0, 5, 10]);
  });
});

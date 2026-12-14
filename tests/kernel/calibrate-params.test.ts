import { beforeAll, describe, expect, it } from 'vitest';
import { CalibrationError, CalibrationSession, trajectories } from '../../src/fit/calibrate.ts';
import {
  candidateParams,
  getParam,
  setParam,
  type FitParamSpec,
} from '../../src/fit/parameters.ts';
import { interpolate } from '../../src/fit/stats.ts';
import type { StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const V = { x: 0, y: 0 };

/** Seasonal rain into a tank that drains: the truth the observations come from. */
function truth(): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Seasonal tank' },
    config: { t_start: 0, t_end: 48, dt: 0.05, method: 'rk4' },
    nodes: [
      {
        id: 'rain',
        type: 'source',
        value: 10,
        forcing: { waveform: 'sine', mean: 10, amplitude: 6, period: 12, phase: 2 },
        visual: V,
      },
      { id: 'tank', type: 'storage', value: 30, visual: { ...V, label: 'Tank' } },
      { id: 'out', type: 'sink', value: 0, visual: V },
    ],
    edges: [
      { id: 'fill', origin: 'rain', target: 'tank', logic: 'linear', params: { k: 0.5 } },
      { id: 'drain', origin: 'tank', target: 'out', logic: 'linear', params: { k: 0.1 } },
    ],
    _diagram: { boundaries: [] },
  };
}

/** The truth observed monthly, then the given values knocked off. */
function observed(wrong: Record<string, number>): StudioModel {
  const m = truth();
  const run = trajectories(kernel, m, ['tank']);
  const times = Array.from({ length: 49 }, (_, i) => i);
  m._observations = [
    {
      id: 'o',
      name: 'tank level',
      target: 'tank',
      times,
      values: times.map((t) => interpolate(run.times, run.series.get('tank')!, t)),
    },
  ];
  for (const [k, v] of Object.entries(wrong)) setParam(m, k, v);
  return m;
}

function fit(m: StudioModel, keys: FitParamSpec[], opts = {}) {
  const cal = new CalibrationSession(kernel, m, keys, 80, opts);
  while (!cal.done) cal.advance(0);
  return cal.result();
}

describe('calibrating more than rates (issue #32)', () => {
  it('lists what a model can fit, with scales and default bounds', () => {
    const keys = candidateParams(truth()).map(
      (p) => `${p.key} ${p.scale}${p.lo !== undefined ? ` ≥${p.lo}` : ''}`
    );
    expect(keys).toEqual([
      'edge:fill:params.k log',
      'edge:drain:params.k log',
      'node:tank:value linear ≥0',
      'node:rain:forcing.mean linear',
      'node:rain:forcing.amplitude linear ≥0',
      'node:rain:forcing.period log',
      'node:rain:forcing.phase linear',
    ]);
  });

  it('recovers a starting level, a forcing amplitude and phase, and a rate together', () => {
    const keys = [
      'node:tank:value',
      'node:rain:forcing.amplitude',
      'node:rain:forcing.phase',
      'drain',
    ];
    const m = observed({
      'node:tank:value': 5,
      'node:rain:forcing.amplitude': 3,
      'node:rain:forcing.phase': 1,
      'edge:drain:params.k': 0.15,
    });
    const r = fit(m, keys);
    const after = Object.fromEntries(r.params!.map((p) => [p.key, p.after]));
    expect(after['node:tank:value']).toBeCloseTo(30, 2);
    expect(after['node:rain:forcing.amplitude']).toBeCloseTo(6, 3);
    expect(after['node:rain:forcing.phase']).toBeCloseTo(2, 3);
    expect(after['edge:drain:params.k']).toBeCloseTo(0.1, 4);
    expect(r.rates.map((x) => x.edgeId)).toEqual(['drain']);
    expect(r.comparison?.preferredByAic).toBe('calibrated values');
    // The result's model carries them; the input is untouched.
    expect(getParam(r.model, 'node:rain:forcing.phase')).toBe(after['node:rain:forcing.phase']);
    expect(getParam(m, 'node:rain:forcing.phase')).toBe(1);
    for (const p of r.params!) {
      expect(p.informed, p.key).toBe(true);
      expect(p.se, p.key).not.toBeNull();
    }
  });

  it('holds a value inside its bounds and says when it ends on one', () => {
    const m = observed({ 'node:tank:value': 5 });
    const r = fit(m, [{ key: 'node:tank:value', hi: 20 }]);
    expect(r.params![0]!.after).toBe(20);
    expect(r.params![0]!.atBound).toBe('hi');
  });

  it('fits before the hold-out time and validates after it', () => {
    const m = observed({ 'edge:drain:params.k': 0.2 });
    const r = fit(m, ['drain'], { holdoutFrom: 36 });
    expect(r.holdoutFrom).toBe(36);
    const f = r.fits[0]!;
    expect(f.after.n).toBe(36);
    expect(f.holdout!.after.n).toBe(13);
    expect(f.holdout!.after.nse).toBeGreaterThan(0.999);
    expect(f.holdout!.before.nse).toBeLessThan(f.holdout!.after.nse);
    expect(() => fit(m, ['drain'], { holdoutFrom: -1 })).toThrow(CalibrationError);
  });

  it('refuses a value the model doesn’t have', () => {
    expect(() => fit(observed({}), ['node:tank:forcing.period'])).toThrow(
      /not something calibration can fit/
    );
  });
});

describe('what an applied calibration marks (issue #32, §5.7)', () => {
  it('marks each value it changed, and a forcing as a whole', () => {
    const m = observed({ 'node:tank:value': 5, 'node:rain:forcing.amplitude': 3 });
    const r = fit(m, ['node:tank:value', 'node:rain:forcing.amplitude', 'fill']);
    const marks = r.model._provenance ?? {};
    expect(marks['node:tank:value']?.by).toBe('calibration');
    expect(marks['node:rain:forcing']?.by).toBe('calibration');
    expect(Object.keys(marks).some((k) => k.includes('forcing.'))).toBe(false);
  });
});

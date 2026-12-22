/**
 * Repeatable experiments (issue #101): repeats with their own observations
 * and calibration, a spread table across them, the capsule's file layout,
 * and no addresses.
 */
import { describe, expect, it } from 'vitest';
import {
  ExperimentError,
  addRepeat,
  checkRegion,
  defaultFitParams,
  experimentFiles,
  experimentFromFiles,
  ladderStep,
  modelForRepeat,
  recordCalibration,
  spreadTable,
  spreadTableLatex,
  startExperiment,
} from '../../src/measure/experiment.ts';
import type { CalibrationResult } from '../../src/fit/calibrate.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import type { ObservationSeries, StudioModel } from '../../src/model/types.ts';

const V = { x: 0, y: 0 };
const obs = (id: string, values: number[], extra: Partial<ObservationSeries> = {}) => ({
  id,
  name: id,
  target: 'tank',
  unit: 'L',
  times: values.map((_, i) => i * 10),
  values,
  ...extra,
});
const tank = (): StudioModel => ({
  metadata: { schema_version: 4, name: 'Cistern' },
  config: { t_start: 0, t_end: 100, dt: 0.1, method: 'rk4' },
  nodes: [
    { id: 'mains', type: 'source', value: 6, visual: V },
    { id: 'tank', type: 'storage', value: 6, visual: V },
    { id: 'bowl', type: 'sink', value: 0, visual: V },
    { id: 'other', type: 'storage', value: 1, visual: V },
  ],
  edges: [
    { id: 'refill', origin: 'mains', target: 'tank', logic: 'linear', params: { k: 0.02 } },
    { id: 'drain', origin: 'tank', target: 'bowl', logic: 'linear', params: { k: 1 } },
    { id: 'elsewhere', origin: 'mains', target: 'other', logic: 'linear', params: { k: 3 } },
  ],
  _diagram: { boundaries: [] },
  _observations: [obs('ruler', [6, 3, 4, 5])],
});

/** Just the parts of a calibration result a repeat keeps. */
const result = (refill: number, drain: number, nse = 0.9): CalibrationResult =>
  ({
    rates: [],
    params: [
      {
        key: 'refill',
        label: 'rate k of refill',
        before: 0.02,
        after: refill,
        se: 0.001,
        interval: null,
        informed: true,
      },
      {
        key: 'drain',
        label: 'rate k of drain',
        before: 1,
        after: drain,
        se: null,
        interval: null,
        informed: true,
      },
    ],
    fits: [
      {
        obsId: 'ruler',
        name: 'ruler',
        target: 'tank',
        before: { n: 4, rmse: 1, mae: 1, bias: 0, nse: 0.1, kge: 0, r2: 0 },
        after: { n: 4, rmse: 0.1, mae: 0.1, bias: 0, nse, kge: 0.9, r2: 0.9 },
      },
    ],
    sseBefore: 1,
    sseAfter: 0.1,
    iterations: 5,
    runs: 30,
    stop: 'converged',
    model: tank(),
  }) as unknown as CalibrationResult;

const INFO = { when: '2026-12-01', site: 'Household A', region: 'Canberra, ACT' };

describe('starting an experiment (issue #101)', () => {
  it('fits the rates of flows into or out of what is observed, as the Calibrate dialog does', () => {
    expect(defaultFitParams(tank())).toEqual(['refill', 'drain']);
  });

  it('turns the model’s observations into repeat 1, and leaves them in place for the Fit view', () => {
    const m = startExperiment(tank(), INFO, 'Cistern worksheet');
    expect(m._experiment).toMatchObject({
      schema: 1,
      protocol: 'Cistern worksheet',
      fit: { params: ['refill', 'drain'] },
      repeats: [{ n: 1, ...INFO, observations: [{ id: 'ruler', values: [6, 3, 4, 5] }] }],
    });
    expect(m._observations).toEqual(tank()._observations);
    // A new model, not an edit of the old one.
    expect(tank()._experiment).toBeUndefined();
  });

  it('refuses to start without observations, or twice', () => {
    const m = tank();
    delete m._observations;
    expect(() => startExperiment(m, INFO)).toThrow(ExperimentError);
    expect(() => startExperiment(startExperiment(tank(), INFO), INFO)).toThrow(/already/);
  });

  it('never keeps an address (NFR-PRIV-002)', () => {
    expect(checkRegion('Canberra, ACT')).toBeNull();
    expect(checkRegion('Inner west, 2042')).toBeNull();
    expect(checkRegion('12 Smith Street, Newtown')).toMatch(/address/);
    expect(checkRegion('4/7 Kings Rd')).toMatch(/address/);
    expect(() => startExperiment(tank(), { ...INFO, region: '12 Smith St' })).toThrow(/address/);
  });

  it('refuses a date that is not a date', () => {
    expect(() => startExperiment(tank(), { ...INFO, when: 'last Tuesday' })).toThrow(/date/);
  });
});

describe('repeats', () => {
  it('adds a repeat with its own observations, numbered after the last', () => {
    let m = startExperiment(tank(), INFO);
    m = addRepeat(m, { when: '2026-12-08', site: 'Household A' }, [obs('ruler', [6, 2, 3, 4])]);
    expect(m._experiment!.repeats.map((r) => r.n)).toEqual([1, 2]);
    expect(m._experiment!.repeats[1]!.observations[0]!.values).toEqual([6, 2, 3, 4]);
  });

  it('gives a repeat’s observations to the model to fit, keeping the rest of it', () => {
    let m = startExperiment(tank(), INFO);
    m = addRepeat(m, { when: '2026-12-08' }, [obs('ruler', [6, 2, 3, 4])]);
    const r2 = modelForRepeat(m, 2);
    expect(r2._observations![0]!.values).toEqual([6, 2, 3, 4]);
    expect(r2.edges).toEqual(m.edges);
    expect(() => modelForRepeat(m, 3)).toThrow(/Repeat 3/);
  });

  it('keeps each repeat’s calibration apart from the model', () => {
    let m = startExperiment(tank(), INFO);
    m = recordCalibration(m, 1, result(0.021, 0.9), '2026-12-02T10:00:00Z');
    const cal = m._experiment!.repeats[0]!.calibration!;
    expect(cal).toMatchObject({
      at: '2026-12-02T10:00:00Z',
      runs: 30,
      stop: 'converged',
      nse: 0.9,
      params: [
        { key: 'refill', after: 0.021, se: 0.001 },
        { key: 'drain', after: 0.9, se: null },
      ],
    });
    // The model's own rates are not touched.
    expect(m.edges[0]!.params.k).toBe(0.02);
  });

  it('places repeats on the repeatability ladder (docs/architecture.md §6)', () => {
    let m = startExperiment(tank(), INFO);
    expect(ladderStep(m._experiment!)).toBe('single');
    m = addRepeat(m, { when: '2026-12-08', site: 'Household A' }, [obs('ruler', [6])]);
    expect(ladderStep(m._experiment!)).toBe('repeatable');
    m = addRepeat(m, { when: '2026-12-09', site: 'Class 7B' }, [obs('ruler', [6])]);
    expect(ladderStep(m._experiment!)).toBe('replicable');
  });
});

describe('the spread table', () => {
  const twoRepeats = () => {
    let m = startExperiment(tank(), INFO);
    m = addRepeat(m, { when: '2026-12-08', site: 'Household A' }, [obs('ruler', [6, 2, 3, 4])]);
    m = recordCalibration(m, 1, result(0.02, 1.0), '2026-12-02T10:00:00Z');
    m = recordCalibration(m, 2, result(0.03, 1.2, 0.8), '2026-12-09T10:00:00Z');
    return m;
  };

  it('gives each fitted parameter across repeats, with the mean and sample SD', () => {
    const t = spreadTable(twoRepeats()._experiment!);
    expect(t.repeats).toEqual([1, 2]);
    expect(t.rows[0]).toMatchObject({
      key: 'refill',
      label: 'rate k of refill',
      values: [0.02, 0.03],
      n: 2,
    });
    expect(t.rows[0]!.mean).toBeCloseTo(0.025, 12);
    expect(t.rows[0]!.sd).toBeCloseTo(Math.SQRT1_2 * 0.01, 12);
    expect(t.rows[1]!.mean).toBeCloseTo(1.1, 12);
    expect(t.nse).toEqual([0.9, 0.8]);
  });

  it('leaves a repeat not yet calibrated empty, and its SD undefined with one value', () => {
    let m = startExperiment(tank(), INFO);
    m = addRepeat(m, { when: '2026-12-08' }, [obs('ruler', [6])]);
    m = recordCalibration(m, 1, result(0.02, 1.0), '2026-12-02T10:00:00Z');
    const t = spreadTable(m._experiment!);
    expect(t.rows[0]).toMatchObject({ values: [0.02, null], n: 1, mean: 0.02, sd: null });
  });

  it('is a LaTeX table a paper can cite by its label', () => {
    const tex = spreadTableLatex(twoRepeats()._experiment!);
    expect(tex).toContain('\\label{tab:repeats}');
    expect(tex).toContain('\\begin{tabular}{@{}lrrrr@{}}');
    expect(tex).toContain('\\toprule');
    expect(tex).toContain('Repeat 1 & Repeat 2 & Mean & SD');
    expect(tex).toContain('rate k of refill & 0.02 & 0.03 & 0.025 & 0.00707');
    expect(tex).toContain('NSE & 0.9 & 0.8');
    // Escapes what LaTeX treats as special in a label.
    const m = twoRepeats();
    m._experiment!.repeats[0]!.calibration!.params[0]!.label = 'rate k of hot_water & 50%';
    expect(spreadTableLatex(m._experiment!)).toContain('hot\\_water \\& 50\\%');
  });
});

describe('the capsule layout and the model file', () => {
  const withRepeats = () => {
    let m = startExperiment(tank(), INFO, 'Cistern worksheet');
    m = addRepeat(m, { when: '2026-12-08', site: 'Household A' }, [
      obs('ruler', [6, 2.5, 3, 4], {
        sigma: [0.02, 0.02, 0.02, 0.02],
        method: { id: 'ruler-clock', version: 1, constants: { lag: { value: 1, unit: 's' } } },
      }),
    ]);
    return recordCalibration(m, 2, result(0.03, 1.2), '2026-12-09T10:00:00Z');
  };

  it('writes data/repeat-<n>.csv and calibrations/repeat-<n>.json beside experiment.json', () => {
    const files = experimentFiles(withRepeats()._experiment!);
    expect(Object.keys(files).sort()).toEqual([
      'calibrations/repeat-2.json',
      'data/repeat-1.csv',
      'data/repeat-2.csv',
      'experiment.json',
    ]);
    expect(files['data/repeat-2.csv']!.split('\n').slice(0, 3)).toEqual([
      'series,target,unit,time,value,sigma',
      'ruler,tank,L,0,6,0.02',
      'ruler,tank,L,10,2.5,0.02',
    ]);
    expect(JSON.parse(files['calibrations/repeat-2.json']!)).toMatchObject({ runs: 30 });
    expect(files['experiment.json']).not.toContain('2.5');
  });

  it('reads the same experiment back from those files', () => {
    const e = withRepeats()._experiment!;
    expect(experimentFromFiles(experimentFiles(e))).toEqual(e);
  });

  it('round-trips through a model file, and drops a repeat with an address in it', () => {
    const m = withRepeats();
    expect(parseModel(serialiseModel(m)).model._experiment).toEqual(m._experiment);
    const raw = JSON.parse(serialiseModel(m));
    raw._experiment.repeats[1].region = '12 Smith Street';
    const { model, notes } = parseModel(JSON.stringify(raw));
    expect(model._experiment!.repeats.map((r) => r.n)).toEqual([1]);
    expect(notes.join(' ')).toMatch(/Repeat 2.*address/);
  });

  it('leaves out an experiment from a newer studio, with a note', () => {
    const raw = JSON.parse(serialiseModel(withRepeats()));
    raw._experiment.schema = 99;
    const { model, notes } = parseModel(JSON.stringify(raw));
    expect(model._experiment).toBeUndefined();
    expect(notes.join(' ')).toMatch(/newer/);
  });
});

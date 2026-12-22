import { describe, expect, it } from 'vitest';
import {
  balanceError,
  evaluateAcceptance,
  evaluateOne,
  oscillationPeriod,
  pbias,
  suggestedCriteria,
  type RunLike,
} from '../../src/fit/acceptance.ts';
import {
  addCriteria,
  approveCriterion,
  parseAcceptance,
  removeCriterion,
  setCriterionActive,
} from '../../src/model/acceptance.ts';
import { normaliseModel, serialiseModel, parseModel } from '../../src/model/io.ts';
import { markInputs } from '../../src/model/provenance.ts';
import { emptyModel, type AcceptanceCriterion, type StudioModel } from '../../src/model/types.ts';

const AT = '2026-12-21T00:00:00.000Z';
const user = { by: 'user' as const, at: AT };
const times = Array.from({ length: 101 }, (_, i) => i);

/** A tank filling as 100(1 − e^(−t/20)), fed at 5 e^(−t/20) with nothing out. */
function run(): RunLike {
  const level = times.map((t) => 100 * (1 - Math.exp(-t / 20)));
  const inflow = times.map((t) => 5 * Math.exp(-t / 20));
  return {
    times,
    nodes: [
      { id: 'tank', label: 'Tank', holdsState: true, values: level },
      {
        id: 'wave',
        label: 'Wave',
        holdsState: false,
        values: times.map((t) => Math.sin((2 * Math.PI * t) / 12.5)),
      },
    ],
    flows: [{ id: 'fill', origin: 'src', target: 'tank', values: inflow, total: [...level] }],
  };
}

function model(criteria: AcceptanceCriterion[]): StudioModel {
  const m = emptyModel();
  m._observations = [
    {
      id: 'o',
      name: 'Gauge',
      target: 'tank',
      times: [10, 30, 50, 70, 90],
      // 2 % low before t = 60, 20 % low after.
      values: [10, 30, 50, 70, 90].map(
        (t) => 100 * (1 - Math.exp(-t / 20)) * (t < 60 ? 0.98 : 0.8)
      ),
    },
  ];
  m._acceptance = criteria;
  return m;
}

const C = (
  c: Omit<AcceptanceCriterion, 'id' | 'name' | 'active' | 'by'> & Partial<AcceptanceCriterion>
) => ({ id: c.kind, name: c.kind, active: true, by: user, ...c }) as AcceptanceCriterion;

describe('acceptance criteria (#58)', () => {
  it('fit and validation split the observations at the hold-out time', () => {
    const fit = C({
      kind: 'fit',
      obsId: 'o',
      statistic: 'abs-pbias',
      op: '<=',
      threshold: 5,
      holdoutFrom: 60,
    });
    const val = C({
      id: 'v',
      kind: 'validation',
      obsId: 'o',
      statistic: 'abs-pbias',
      op: '<=',
      threshold: 5,
      holdoutFrom: 60,
    });
    const m = model([fit, val]);
    const r = evaluateAcceptance(m, run());
    expect(r.results[0]).toMatchObject({ verdict: 'pass', value: expect.closeTo(200 / 98, 9) });
    expect(r.results[0]!.from).toMatch(/before t = 60 \(n = 3\)/);
    expect(r.results[1]).toMatchObject({ verdict: 'fail', value: expect.closeTo(25, 9) });
    expect(r.results[1]!.margin).toBeCloseTo(-20, 9);
    expect(r.results[1]!.from).toMatch(/held-out observations from t = 60 \(n = 2\)/);
    expect(r).toMatchObject({ passed: 1, failed: 1, accepted: false });
  });

  it('PBIAS is positive when the model underestimates', () => {
    expect(pbias([0, 1], [8, 8], [0, 1], [10, 10])).toBeCloseTo(20, 12);
  });

  it('NSE uses the run against the observations', () => {
    const r = evaluateOne(
      C({ kind: 'fit', obsId: 'o', statistic: 'nse', op: '>=', threshold: 0.7, holdoutFrom: 60 }),
      model([]),
      run()
    );
    expect(r.verdict).toBe('pass');
    expect(r.message).toMatch(/^NSE .* ≥ 0\.7$/);
  });

  it('bounds catch a series that leaves its range', () => {
    const ok = evaluateOne(
      C({ kind: 'bounds', target: 'tank', min: 0, max: 100 }),
      model([]),
      run()
    );
    expect(ok.verdict).toBe('pass');
    const bad = evaluateOne(C({ kind: 'bounds', target: 'tank', max: 90 }), model([]), run());
    expect(bad.verdict).toBe('fail');
    expect(bad.margin).toBeCloseTo(90 - 100 * (1 - Math.exp(-5)), 9);
  });

  it('balance compares each storage’s change with its flows', () => {
    expect(balanceError(run()).error).toBeCloseTo(0, 12);
    const leaky = run();
    (leaky.nodes[0]!.values as number[])[100] = 90;
    const b = balanceError(leaky);
    expect(b.worst).toBe('Tank');
    expect(b.error).toBeGreaterThan(0.09);
    expect(evaluateOne(C({ kind: 'balance', tolerance: 0.01 }), model([]), leaky).verdict).toBe(
      'fail'
    );
    expect(evaluateOne(C({ kind: 'balance', tolerance: 0.01 }), model([]), run()).verdict).toBe(
      'pass'
    );
  });

  it('behaviour: steady state, a peak in a window, an oscillation period', () => {
    const m = model([]);
    expect(
      evaluateOne(C({ kind: 'steady', target: 'tank', from: 80, tolerance: 0.05 }), m, run())
        .verdict
    ).toBe('pass');
    expect(
      evaluateOne(C({ kind: 'steady', target: 'tank', from: 0, tolerance: 0.05 }), m, run()).verdict
    ).toBe('fail');
    expect(
      evaluateOne(C({ kind: 'peak', target: 'tank', window: [90, 100] }), m, run())
    ).toMatchObject({ verdict: 'pass', value: 100 });
    expect(
      oscillationPeriod(
        times,
        times.map((t) => Math.sin((2 * Math.PI * t) / 12.5))
      )
    ).toBeCloseTo(12.5, 1);
    expect(
      evaluateOne(C({ kind: 'period', target: 'wave', range: [12, 13] }), m, run()).verdict
    ).toBe('pass');
    expect(
      evaluateOne(C({ kind: 'period', target: 'tank', range: [12, 13] }), m, run()).message
    ).toMatch(/does not oscillate/);
  });

  it('parsimony counts calibrated inputs; identifiability reads the calibration', () => {
    const m = model([]);
    m.edges = [];
    markInputs(m, ['edge:a:params.k', 'edge:b:params.k'], { by: 'calibration', at: AT });
    expect(evaluateOne(C({ kind: 'parsimony', maxParams: 1 }), m, run())).toMatchObject({
      verdict: 'fail',
      value: 2,
    });
    const cal = {
      params: [
        { key: 'a', label: 'a', before: 1, after: 2, se: 0.2, interval: null, informed: true },
        { key: 'b', label: 'b', before: 1, after: 1, se: 0.9, interval: null, informed: true },
      ],
      uncertainty: {
        level: 0.95,
        df: 10,
        correlation: [
          [1, 0.97],
          [0.97, 1],
        ],
        assumptions: [],
      },
    };
    const id = C({ kind: 'identifiability', maxCorrelation: 0.95, maxRelSe: 1 });
    expect(evaluateOne(id, m, run(), cal)).toMatchObject({ verdict: 'fail', value: 0.97 });
    expect(evaluateOne(id, m, run()).verdict).toBe('n/a');
  });

  it('only active criteria count, and none at all is not accepted', () => {
    const off = { ...C({ kind: 'bounds', target: 'tank', max: 1 }), active: false };
    const r = evaluateAcceptance(model([off]), run());
    expect(r.results[0]!.verdict).toBe('fail');
    expect(r).toMatchObject({ passed: 0, failed: 0, accepted: false });
  });

  it('suggests Moriasi defaults from the data, inactive, with the citation', () => {
    const s = suggestedCriteria(model([]), AT);
    expect(s.map((c) => c.name)).toEqual(['NSE of Gauge ≥ 0.5', '|PBIAS| of Gauge ≤ 25 %']);
    expect(s.every((c) => !c.active)).toBe(true);
    expect(s[0]!.by.source).toMatch(/Moriasi et al\. \(2007\)/);
  });
});

describe('acceptance in the model document (#58)', () => {
  it('an assistant’s criterion stays inactive until the person approves it', () => {
    const proposed = {
      ...C({ kind: 'balance', tolerance: 0.01 }),
      by: { by: 'assistant' as const, at: AT, why: 'mass balance' },
    };
    const m1 = addCriteria(emptyModel(), [proposed]);
    expect(m1._acceptance![0]!.active).toBe(false);
    expect(setCriterionActive(m1, 'balance', true)._acceptance![0]!.active).toBe(false);
    const m2 = approveCriterion(m1, 'balance', AT);
    expect(m2._acceptance![0]).toMatchObject({
      active: true,
      by: {
        by: 'user',
        why: expect.stringMatching(/Proposed by the assistant: mass balance; approved/),
      },
    });
    expect(m1._acceptance![0]!.active).toBe(false); // not mutated
    expect(removeCriterion(m2, 'balance')._acceptance).toBeUndefined();
  });

  it('round-trips through a file, dropping malformed criteria with a note', () => {
    const m = addCriteria(emptyModel(), [
      C({ kind: 'peak', target: 'x', window: [1, 2] }),
      { ...C({ kind: 'balance', tolerance: 0.1 }), by: { by: 'assistant', at: AT } },
    ]);
    m._acceptance![1]!.active = true; // a hand-edited file cannot activate an assistant's criterion
    const back = parseModel(serialiseModel(m)).model;
    expect(back._acceptance).toEqual([m._acceptance![0], { ...m._acceptance![1], active: false }]);
    const notes: string[] = [];
    expect(
      parseAcceptance([{ id: 'x', name: 'x', kind: 'bounds', target: 't', by: user }], notes)
    ).toEqual([]);
    expect(notes[0]).toMatch(/malformed/);
    expect(
      normaliseModel({ ...JSON.parse(serialiseModel(m)), _acceptance: 'nope' }).model._acceptance
    ).toBeUndefined();
  });
});

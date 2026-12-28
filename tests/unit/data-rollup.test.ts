/**
 * Rolling members' data up to a macro symbol (issue #54, ADR 0040): combine
 * rules with defaults per quantity, unit checks, alignment with a gap report,
 * provenance, and the cross-level consistency check. Synthetic gauges only.
 */
import { describe, expect, it } from 'vitest';
import {
  combine,
  consistency,
  defaultRule,
  removeRollup,
  rollupMembers,
  rollupProblems,
  rollupsInManifest,
  rolledUp,
  setRollup,
} from '../../src/data/rollup.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { toKernelModel } from '../../src/model/kernel-json.ts';
import { emptyModel, type ObservationSeries, type StudioModel } from '../../src/model/types.ts';

const obs = (id: string, target: string, times: number[], values: number[], unit: string) =>
  ({ id, name: `Gauge ${id}`, target, times, values, unit }) as ObservationSeries;

describe('default rule per quantity', () => {
  it('sums flows (a rate per time) and averages depths, levels, fractions and prices', () => {
    expect(defaultRule('m3/s')).toBe('sum');
    expect(defaultRule('ML/d')).toBe('sum');
    expect(defaultRule('mm')).toBe('mean');
    expect(defaultRule('m')).toBe('mean');
    expect(defaultRule('%')).toBe('mean');
    expect(defaultRule('AUD')).toBe('mean');
  });
});

describe('combine', () => {
  const a = { id: 'a', times: [0, 1, 2], values: [10, 20, 30], unit: 'mm' };
  const b = { id: 'b', times: [0, 1, 2], values: [2, 4, 6], unit: 'mm' };
  const c = { id: 'c', times: [0, 1, 2], values: [0, 0, 0], unit: 'mm' };

  it('sums tributary inflows, matching a hand calculation', () => {
    const r = combine(
      [
        { id: 'x', times: [0, 1], values: [1.5, 2], unit: 'm3/s' },
        { id: 'y', times: [0, 1], values: [0.5, 1], unit: 'm3/s' },
      ],
      'sum'
    );
    expect(r.values).toEqual([2, 3]);
    expect(r.unit).toBe('m3/s');
  });

  it('area-weights rainfall: (10·3 + 2·1 + 0·4) / 8 = 4 mm at t = 0', () => {
    const r = combine([a, b, c], 'weighted', { a: 3, b: 1, c: 4 });
    expect(r.times).toEqual([0, 1, 2]);
    expect(r.values).toEqual([4, 8, 12]);
    expect(r.weights).toEqual({ a: 3, b: 1, c: 4 });
  });

  it('takes the plain mean, max and min', () => {
    expect(combine([a, b], 'mean').values).toEqual([6, 12, 18]);
    expect(combine([a, b], 'max').values).toEqual([10, 20, 30]);
    expect(combine([a, b], 'min').values).toEqual([2, 4, 6]);
  });

  it('converts members to the first one’s unit before combining', () => {
    const r = combine(
      [
        { id: 'x', times: [0], values: [1], unit: 'ML/d' },
        { id: 'y', times: [0], values: [500], unit: 'kL/d' },
      ],
      'sum'
    );
    expect(r.values[0]).toBeCloseTo(1.5, 12);
    expect(r.unit).toBe('ML/d');
  });

  it('refuses to combine units that measure different things, saying why', () => {
    expect(() =>
      combine(
        [
          { id: 'rain', times: [0], values: [1], unit: 'mm' },
          { id: 'flow', times: [0], values: [1], unit: 'm3/s' },
        ],
        'sum'
      )
    ).toThrow(/flow is in m3\/s, which cannot be combined with mm.*depth × area/);
  });

  it('aligns members on their common span and reports the points it filled', () => {
    const r = combine(
      [
        { id: 'p', times: [0, 2, 4], values: [0, 2, 4], unit: 'mm' },
        { id: 'q', times: [1, 2, 3, 5], values: [10, 10, 10, 10], unit: 'mm' },
      ],
      'sum'
    );
    // Overlap is [1, 4]; the grid is every member time inside it.
    expect(r.times).toEqual([1, 2, 3, 4]);
    expect(r.values).toEqual([11, 12, 13, 14]);
    expect(r.filled).toEqual({ p: 2, q: 1 });
  });

  it('needs members that overlap, and weights for a weighted mean', () => {
    expect(() =>
      combine(
        [
          { id: 'p', times: [0, 1], values: [1, 1], unit: 'mm' },
          { id: 'q', times: [5, 6], values: [1, 1], unit: 'mm' },
        ],
        'mean'
      )
    ).toThrow(/overlap/);
    expect(() => combine([a, b], 'weighted', { a: 1 })).toThrow(/weight for b/);
    expect(() => combine([], 'sum')).toThrow(/member/);
  });
});

describe('consistency across levels', () => {
  it('compares a macro symbol’s own series with the roll-up of its members', () => {
    const rolled = { times: [0, 1, 2], values: [4, 8, 12], unit: 'mm' };
    const own = { times: [0, 1, 2, 9], values: [5, 8, 11, 100], unit: 'mm' };
    const c = consistency(own, rolled);
    expect(c.points).toBe(3);
    expect(c.bias).toBeCloseTo(0, 12);
    expect(c.rmse).toBeCloseTo(Math.sqrt(2 / 3), 12);
    expect(c.unit).toBe('mm');
  });

  it('converts the macro series to the roll-up’s unit, and refuses one it cannot', () => {
    const rolled = { times: [0], values: [1], unit: 'ML/d' };
    expect(consistency({ times: [0], values: [1000], unit: 'kL/d' }, rolled).rmse).toBeCloseTo(
      0,
      12
    );
    expect(() => consistency({ times: [0], values: [1], unit: 'mm' }, rolled)).toThrow(/mm/);
  });
});

function catchment(): StudioModel {
  const m = emptyModel('Synthetic catchment');
  m.metadata._time_unit = 'd';
  m.nodes.push(
    { id: 'r1', type: 'source', value: 1, visual: { x: 0, y: 0 } },
    { id: 'r2', type: 'source', value: 1, visual: { x: 0, y: 100 } },
    { id: 'dam', type: 'storage', value: 0, visual: { x: 200, y: 50 } }
  );
  m._diagram.groups = [{ id: 'catch', label: 'Catchment', nodes: ['r1', 'r2'], collapsed: true }];
  m._observations = [
    obs('g1', 'r1', [0, 1], [10, 20], 'mm'),
    obs('g2', 'r2', [0, 1], [2, 4], 'mm'),
    obs('out', 'dam', [0, 1], [7, 7], 'mm'),
    obs('avg', 'r1', [0, 1], [7, 13], 'mm'),
  ];
  return m;
}

describe('a roll-up on a group', () => {
  const rollup = {
    id: 'rain',
    group: 'catch',
    rule: 'weighted' as const,
    members: ['g1', 'g2'],
    weights: { g1: 1, g2: 1 },
    aggregate: 'avg',
  };

  it('offers the observations of the symbols inside the group as members', () => {
    expect(rollupMembers(catchment(), 'catch').map((o) => o.id)).toEqual(['g1', 'g2', 'avg']);
  });

  it('checks the group, the members and the aggregate exist', () => {
    const m = catchment();
    expect(rollupProblems(m, rollup)).toEqual([]);
    expect(rollupProblems(m, { ...rollup, group: 'nope' })).toEqual([
      '“nope” is not a group in this model.',
    ]);
    expect(rollupProblems(m, { ...rollup, members: ['g1', 'out'] })).toEqual([
      '“out” is not an observation of a symbol inside Catchment.',
    ]);
    expect(rollupProblems(m, { ...rollup, aggregate: 'gone' })).toEqual([
      '“gone” is not an observation in this model.',
    ]);
    expect(rollupProblems(m, { ...rollup, aggregate: 'g1' })).toEqual([
      'The macro series cannot also be a member.',
    ]);
  });

  it('is kept in the model, combined on demand, and checked against the macro series', () => {
    const m = setRollup(catchment(), rollup);
    const r = rolledUp(m, 'rain');
    expect(r.combined.values).toEqual([6, 12]);
    expect(r.check?.bias).toBeCloseTo(1, 12);
    expect(removeRollup(m, 'rain')._rollups).toBeUndefined();
    expect(() => setRollup(catchment(), { ...rollup, group: 'nope' })).toThrow(/not a group/);
  });

  it('round-trips through a model file and never reaches the kernel', () => {
    const m = setRollup(catchment(), rollup);
    const back = parseModel(serialiseModel(m)).model;
    expect(back._rollups).toEqual(m._rollups);
    expect(JSON.stringify(toKernelModel(m))).not.toContain('weighted');
  });

  it('drops a roll-up whose group is gone on import, with a note', () => {
    const raw = JSON.parse(serialiseModel(setRollup(catchment(), rollup)));
    raw._rollups.push({ id: 'x', group: 'gone', rule: 'sum', members: ['g1'] }, { junk: 1 });
    const { model, notes } = parseModel(JSON.stringify(raw));
    expect(model._rollups).toHaveLength(1);
    expect(notes.join(' ')).toMatch(/roll-up/);
  });

  it('records its members, rule and weights in the run manifest', () => {
    const m = setRollup(catchment(), rollup);
    expect(rollupsInManifest(m)).toEqual([
      {
        rollup: 'rain',
        group: 'catch',
        rule: 'weighted',
        members: ['g1', 'g2'],
        weights: { g1: 1, g2: 1 },
        unit: 'mm',
        points: 2,
        aggregate: 'avg',
        bias: 1,
        rmse: 1,
      },
    ]);
  });
});

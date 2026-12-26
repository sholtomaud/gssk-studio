/**
 * Binding a symbol to a data-source series (issue #52, ADR 0040): the binding
 * is kept in the model (not the data), and a fetched series sets an
 * observation, a forcing table or an initial value, marked `by: "data"` with
 * the source and response hash (FR-PROV-001). Series here are synthetic.
 */
import { describe, expect, it } from 'vitest';
import {
  applySeries,
  bindingProblems,
  bindingsOf,
  bindingsInManifest,
  removeBinding,
  rolesFor,
  seriesInModelTime,
  setBinding,
} from '../../src/data/bindings.ts';
import type { Series } from '../../src/data/types.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { toKernelModel } from '../../src/model/kernel-json.ts';
import { emptyModel, type DataBinding, type StudioModel } from '../../src/model/types.ts';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 10, 1);
const AT = '2026-12-21T00:00:00.000Z';

function model(): StudioModel {
  const m = emptyModel('Catchment');
  m.metadata._time_unit = 'd';
  m.nodes.push(
    { id: 'rain', type: 'source', value: 1, visual: { x: 0, y: 0 } },
    { id: 'dam', type: 'storage', value: 0, visual: { x: 100, y: 0 } },
    { id: 'heat', type: 'sink', value: 0, visual: { x: 100, y: 100 } }
  );
  m.edges.push({ id: 'in', origin: 'rain', target: 'dam', logic: 'linear', params: { k: 1 } });
  return m;
}

const series = (v: (number | null)[], unit = 'ML/d'): Series => ({
  t: v.map((_, i) => T0 + i * DAY),
  v,
  unit,
  provenance: {
    source: 'local-server',
    url: 'http://127.0.0.1:8765/sites/G1/variables/flow?from=1&to=2&step=day',
    retrievedAt: AT,
    licence: 'Your own data',
    attribution: 'x',
    sha256: 'ab'.repeat(32),
  },
});

const binding = (b: Partial<DataBinding> = {}): DataBinding => ({
  id: 'b1',
  target: 'rain',
  role: 'forcing',
  source: 'local-server',
  site: 'G1',
  siteName: 'Gauge one',
  variable: 'flow',
  variableName: 'Discharge',
  from: T0,
  to: T0 + 3 * DAY,
  step: 'day',
  ...b,
});

describe('which roles a symbol can take', () => {
  it('offers observation to anything, forcing to a source, initial value to a storage', () => {
    const m = model();
    expect(rolesFor(m, 'rain')).toEqual(['observation', 'forcing']);
    expect(rolesFor(m, 'dam')).toEqual(['observation', 'initial']);
    expect(rolesFor(m, 'flow:in')).toEqual(['observation']);
    expect(rolesFor(m, 'nope')).toEqual([]);
  });
});

describe('binding problems', () => {
  it('needs a known source, a target that exists, a role it can take and a range', () => {
    const m = model();
    expect(bindingProblems(m, binding())).toEqual([]);
    expect(bindingProblems(m, binding({ source: 'nope' }))).toEqual([
      '“nope” is not a data source this studio knows.',
    ]);
    expect(bindingProblems(m, binding({ target: 'gone' }))).toEqual([
      '“gone” is not a symbol or flow in this model.',
    ]);
    expect(bindingProblems(m, binding({ target: 'dam', role: 'forcing' }))).toEqual([
      'dam cannot be bound as forcing: storage takes observation or initial.',
    ]);
    expect(bindingProblems(m, binding({ to: T0 }))).toEqual(['The range ends before it starts.']);
    expect(bindingProblems(m, binding({ transform: { unit: 'm//s' } }))[0]).toMatch(/unit/);
  });
});

describe('set and remove a binding', () => {
  it('adds, replaces by id and removes, never mutating its input', () => {
    const m = model();
    const a = setBinding(m, binding());
    expect(m._bindings).toBeUndefined();
    expect(bindingsOf(a, 'rain')).toHaveLength(1);
    const b = setBinding(a, binding({ step: 'hour' }));
    expect(b._bindings).toEqual([binding({ step: 'hour' })]);
    expect(() => setBinding(m, binding({ target: 'gone' }))).toThrow(/not a symbol/);
    const c = removeBinding(b, 'b1');
    expect(c._bindings).toBeUndefined();
  });

  it('removing a forcing or observation binding removes what it set, and its mark', () => {
    const m = applySeries(setBinding(model(), binding()), 'b1', series([1, 2, 3]), AT);
    expect(m.nodes[0]!.forcing).toBeDefined();
    const r = removeBinding(m, 'b1');
    expect(r.nodes[0]!.forcing).toBeUndefined();
    expect(r._provenance?.['node:rain:forcing']).toBeUndefined();
    const o = applySeries(
      setBinding(model(), binding({ role: 'observation', target: 'dam' })),
      'b1',
      series([1, 2]),
      AT
    );
    expect(o._observations).toHaveLength(1);
    expect(removeBinding(o, 'b1')._observations).toBeUndefined();
  });
});

describe('a series in model time', () => {
  it('measures time from the binding’s start in the model’s time unit', () => {
    const r = seriesInModelTime(model(), binding(), series([1, 2, 3]));
    expect(r).toEqual({ times: [0, 1, 2], values: [1, 2, 3], unit: 'ML/d' });
    const m = model();
    m.metadata._time_unit = 'h';
    expect(seriesInModelTime(m, binding(), series([1, 2])).times).toEqual([0, 24]);
  });

  it('converts to the transform’s unit, then scales and offsets', () => {
    const r = seriesInModelTime(
      model(),
      binding({ transform: { unit: 'kL/d', scale: 2, offset: 1 } }),
      series([1, 2])
    );
    expect(r.values).toEqual([2001, 4001]);
    expect(r.unit).toBe('kL/d');
  });

  it('refuses a unit it cannot convert to, saying both', () => {
    expect(() =>
      seriesInModelTime(model(), binding({ transform: { unit: 'mm' } }), series([1]))
    ).toThrow(/ML\/d.*mm/);
  });

  it('fills gaps by dropping, holding or joining them', () => {
    const s = series([1, null, 3, null]);
    expect(seriesInModelTime(model(), binding({ transform: { fill: 'drop' } }), s)).toMatchObject({
      times: [0, 2],
      values: [1, 3],
    });
    expect(seriesInModelTime(model(), binding({ transform: { fill: 'hold' } }), s).values).toEqual([
      1, 1, 3, 3,
    ]);
    expect(
      seriesInModelTime(model(), binding({ transform: { fill: 'linear' } }), s).values
    ).toEqual([1, 2, 3, 3]);
  });

  it('needs the model’s time unit', () => {
    const m = model();
    delete m.metadata._time_unit;
    expect(() => seriesInModelTime(m, binding(), series([1]))).toThrow(/time unit/);
  });
});

describe('applying a fetched series', () => {
  it('as forcing: a table on the source, marked as data with its hash', () => {
    const m = applySeries(setBinding(model(), binding()), 'b1', series([1, null, 3]), AT);
    expect(m.nodes[0]!.forcing).toEqual({
      waveform: 'table',
      times: [0, 1, 2],
      values: [1, 2, 3],
      interpolation: 'linear',
      extrapolation: 'hold',
    });
    expect(m._provenance?.['node:rain:forcing']).toEqual({
      by: 'data',
      at: AT,
      source: 'local-server',
      series: 'Gauge one: Discharge',
      retrieved: AT,
      hash: 'ab'.repeat(32),
      url: 'http://127.0.0.1:8765/sites/G1/variables/flow?from=1&to=2&step=day',
      licence: 'Your own data',
    });
    expect(m._bindings?.[0]!.fetched).toEqual({
      at: AT,
      sha256: 'ab'.repeat(32),
      url: 'http://127.0.0.1:8765/sites/G1/variables/flow?from=1&to=2&step=day',
      points: 3,
      unit: 'ML/d',
    });
  });

  it('as observation: a series for fitting, named after the source, gaps left out', () => {
    const m = applySeries(
      setBinding(model(), binding({ role: 'observation', target: 'flow:in' })),
      'b1',
      series([1, null, 3]),
      AT
    );
    expect(m._observations).toEqual([
      {
        id: 'data-b1',
        name: 'Gauge one: Discharge',
        target: 'flow:in',
        times: [0, 2],
        values: [1, 3],
        unit: 'ML/d',
        source: 'data:local-server',
      },
    ]);
    // Again: replaced, not added.
    const again = applySeries(m, 'b1', series([5, 6]), AT);
    expect(again._observations).toHaveLength(1);
    expect(again._observations?.[0]!.values).toEqual([5, 6]);
  });

  it('as initial value: the storage starts at the first value, marked as data', () => {
    const m = applySeries(
      setBinding(model(), binding({ role: 'initial', target: 'dam' })),
      'b1',
      series([null, 40, 41]),
      AT
    );
    expect(m.nodes[1]!.value).toBe(40);
    expect(m._provenance?.['node:dam:value']?.by).toBe('data');
  });

  it('refuses an empty series, and an unknown binding', () => {
    const m = setBinding(model(), binding());
    expect(() => applySeries(m, 'b1', series([null, null]), AT)).toThrow(/no values/);
    expect(() => applySeries(m, 'zz', series([1]), AT)).toThrow(/No binding/);
  });
});

describe('in the model file and the run', () => {
  it('round-trips through a model file, keeping bindings but not data in them', () => {
    const m = applySeries(setBinding(model(), binding()), 'b1', series([1, 2, 3]), AT);
    const back = parseModel(serialiseModel(m)).model;
    expect(back._bindings).toEqual(m._bindings);
    expect(JSON.stringify(back._bindings)).not.toContain('"values"');
  });

  it('drops a malformed binding, or one whose target is gone, on import', () => {
    const raw = JSON.parse(serialiseModel(setBinding(model(), binding())));
    raw._bindings.push({ id: 'x', target: 'gone', role: 'forcing' }, { nonsense: true });
    const { model: back, notes } = parseModel(JSON.stringify(raw));
    expect(back._bindings).toHaveLength(1);
    expect(notes.join(' ')).toMatch(/binding/);
  });

  it('is never sent to the kernel', () => {
    const m = setBinding(model(), binding());
    expect(JSON.stringify(toKernelModel(m))).not.toContain('local-server');
  });

  it('lists each fetched binding and its hash for the run manifest', () => {
    const m = applySeries(setBinding(model(), binding()), 'b1', series([1, 2]), AT);
    expect(bindingsInManifest(setBinding(model(), binding()))).toEqual([]);
    expect(bindingsInManifest(m)).toEqual([
      {
        binding: 'b1',
        target: 'rain',
        role: 'forcing',
        source: 'local-server',
        site: 'G1',
        variable: 'flow',
        retrieved: AT,
        sha256: 'ab'.repeat(32),
        points: 2,
      },
    ]);
  });
});

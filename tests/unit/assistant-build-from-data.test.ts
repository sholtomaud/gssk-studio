/**
 * The assistant builds a model from a data source (issue #56): describe_site
 * surveys what a source offers, and build_from_data turns one plan (symbols,
 * nesting, flows, bindings, roll-ups) into the draft as one step, with every
 * bound value from a fetch and every other value marked as the assistant's
 * assumption. A recorded synthetic source; nothing reaches a network.
 */
import { describe, expect, it } from 'vitest';
import { BUILD_TOOLS, MAX_BUILD_BINDINGS } from '../../src/assistant/build-tools.ts';
import { dataAccess, type DataAccess } from '../../src/assistant/data-tools.ts';
import { callTool, CHAT_TOOLS, type ToolContext } from '../../src/assistant/tools.ts';
import { LOOP_TOOLS } from '../../src/assistant/iterate.ts';
import { rolledUp } from '../../src/data/rollup.ts';
import type { Series, SeriesRequest, Site } from '../../src/data/types.ts';
import { nodesIn } from '../../src/model/groups.ts';
import { emptyModel } from '../../src/model/types.ts';
import { hasErrors, validate } from '../../src/model/validate.ts';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 10, 1);
const AT = '2026-12-23T00:00:00.000Z';

const SITES: Site[] = [
  { id: 'R1', name: 'Upper rain gauge', lat: -27.3, lon: 152.6 },
  { id: 'R2', name: 'Lower rain gauge', lat: -27.5, lon: 152.8 },
  { id: 'D1', name: 'Wivenhoe storage', lat: -27.39, lon: 152.61 },
  { id: 'FAR', name: 'Far away', lat: -12, lon: 131 },
  { id: 'Q1', name: 'River gauge' },
];

/** Rain in mm/d by gauge, a storage level in ML. */
const VALUES: Record<string, { v: number[]; unit: string }> = {
  'R1:rain': { v: [10, 20, 30], unit: 'mm/d' },
  'R2:rain': { v: [2, 4, 6], unit: 'mm/d' },
  'D1:storage': { v: [100, 110, 120], unit: 'ML' },
  'Q1:flow': { v: [5, 6, 7], unit: 'ML/d' },
};

function access() {
  const fetched: SeriesRequest[] = [];
  const a: DataAccess = dataAccess({
    isOn: (id) => id === 'local-server',
    search: async () => SITES,
    variables: async (_s, site) =>
      Object.keys(VALUES)
        .filter((k) => k.startsWith(`${site}:`))
        .map((k) => ({ id: k.split(':')[1]!, name: k.split(':')[1]!, unit: VALUES[k]!.unit })),
    fetch: async (_s, req) => {
      fetched.push(req);
      const r = VALUES[`${req.site}:${req.variable}`]!;
      return {
        t: r.v.map((_, i) => T0 + i * DAY),
        v: r.v,
        unit: r.unit,
        provenance: {
          source: 'local-server',
          url: `http://127.0.0.1:8765/sites/${req.site}/variables/${req.variable}`,
          retrievedAt: AT,
          licence: 'Your own data',
          attribution: 'x',
          sha256: 'a'.repeat(64),
        },
      } satisfies Series;
    },
  });
  return { a, fetched };
}

function context(a: DataAccess): ToolContext {
  const m = emptyModel('Empty');
  m.metadata._time_unit = 'd';
  return {
    draft: m,
    steps: [],
    author: { provider: 'local', model: 'test' },
    now: () => AT,
    data: a,
  };
}

const binding = (target: string, site: string, variable: string, role: string) => ({
  target,
  role,
  site,
  variable,
  unit: null,
  fill: null,
});

/** Three gauges in two sub-catchments, one dam, the rain rolled up by area. */
const plan = (over: Record<string, unknown> = {}) => ({
  name: 'Synthetic catchment',
  source: 'local-server',
  from: '2026-11-01',
  to: '2026-11-03',
  step: 'day',
  groups: [
    { id: 'catchment', label: 'Catchment', parent: null, packed: false },
    { id: 'upper', label: 'Upper sub-catchment', parent: 'catchment', packed: true },
    { id: 'lower', label: 'Lower sub-catchment', parent: 'catchment', packed: true },
  ],
  symbols: [
    { id: 'r1', type: 'source', label: 'Upper rain', group: 'upper', value: 1, why: 'placeholder' },
    { id: 'r2', type: 'source', label: 'Lower rain', group: 'lower', value: 1, why: 'placeholder' },
    { id: 'dam', type: 'storage', label: 'Dam', group: 'catchment', value: null, why: null },
  ],
  flows: [
    { id: 'f1', from: 'r1', to: 'dam', logic: 'linear', k: 0.1, why: 'a guess' },
    { id: 'f2', from: 'r2', to: 'dam', logic: 'linear', k: 0.1, why: 'a guess' },
  ],
  bindings: [
    binding('r1', 'R1', 'rain', 'observation'),
    binding('r2', 'R2', 'rain', 'observation'),
    binding('dam', 'D1', 'storage', 'initial'),
    binding('flow:f1', 'Q1', 'flow', 'observation'),
  ],
  rollups: [{ group: 'catchment', rule: 'weighted', members: ['r1', 'r2'], weights: [1, 3] }],
  ...over,
});

async function call(ctx: ToolContext, name: string, args: Record<string, unknown>) {
  return callTool(ctx, name, args);
}

describe('describe_site (issue #56)', () => {
  it('gives a searched site its series, location and the nearest other sites seen', async () => {
    const { a } = access();
    const ctx = context(a);
    await call(ctx, 'search_data_source', { source: 'local-server', query: 'gauge' });
    const r = await call(ctx, 'describe_site', { source: 'local-server', site: 'R1' });
    expect(r.ok).toBe(true);
    expect(r.result).toMatchObject({
      site: { id: 'R1', name: 'Upper rain gauge', lat: -27.3, lon: 152.6 },
      series: [{ id: 'rain', unit: 'mm/d' }],
    });
    const near = (r.result as { nearby: { id: string; km: number }[] }).nearby;
    expect(near.map((x) => x.id)).toEqual(['D1', 'R2', 'FAR']);
    expect(near[0]!.km).toBeCloseTo(10, -1);
  });
});

describe('build_from_data (issue #56)', () => {
  it('builds the symbols, nesting, flows, bindings and roll-up as one step', async () => {
    const { a, fetched } = access();
    const ctx = context(a);
    const r = await call(ctx, 'build_from_data', plan());
    expect(r.ok, JSON.stringify(r.result)).toBe(true);
    const m = ctx.draft;
    expect(ctx.steps).toEqual([
      'Build “Synthetic catchment” from Local data server: 3 symbols, 2 flows, 3 groups, 4 bindings, 1 roll-up',
    ]);
    expect(fetched).toHaveLength(4);
    expect(m._bindings!.at(-1)!.target).toBe('flow:upper_rain_to_dam');
    // Nesting: two packed sub-catchments inside the catchment.
    const groups = m._diagram.groups!;
    const catchment = groups.find((g) => g.label === 'Catchment')!;
    const upper = groups.find((g) => g.label === 'Upper sub-catchment')!;
    expect(upper.parent).toBe(catchment.id);
    expect(upper.collapsed).toBe(true);
    expect(groups.find((g) => g.label === 'Lower sub-catchment')!.parent).toBe(catchment.id);
    expect(nodesIn(m, catchment.id).sort()).toEqual(['dam', 'lower_rain', 'upper_rain']);
    // Bound values are data; the assistant's values are its assumptions.
    expect(m.nodes.find((n) => n.id === 'dam')!.value).toBe(100);
    expect(m._provenance?.['node:dam:value']).toMatchObject({ by: 'data' });
    // Two placeholder values and two flow rates: each the assistant's assumption, with its reason.
    const assumed = Object.entries(m._provenance ?? {}).filter(([, p]) => p.by === 'assistant');
    expect(assumed.map(([k]) => k).sort()).toEqual([
      'edge:lower_rain_to_dam:params.k',
      'edge:upper_rain_to_dam:params.k',
      'node:lower_rain:value',
      'node:upper_rain:value',
    ]);
    expect(assumed.every(([, p]) => !!p.why)).toBe(true);
    expect(m._bindings!.every((b) => b.by === 'assistant')).toBe(true);
    // The roll-up: (10·1 + 2·3) / 4 = 4 mm/d at t = 0.
    const roll = rolledUp(m, m._rollups![0]!.id);
    expect(roll.combined.values).toEqual([4, 8, 12]);
    expect(hasErrors(validate(m))).toBe(false);
    expect(r.result).toMatchObject({
      symbols: { r1: 'upper_rain', r2: 'lower_rain', dam: 'dam' },
      bindings: Array(4).fill({ used: expect.objectContaining({ points: 3 }) }),
    });
  });

  it('leaves the draft as it was when any part is refused', async () => {
    const { a } = access();
    const ctx = context(a);
    const before = structuredClone(ctx.draft);
    const bad = [
      plan({
        symbols: [
          ...plan().symbols,
          { id: 'x', type: 'nope', label: 'X', group: null, value: null, why: null },
        ],
      }),
      plan({ flows: [{ id: 'f', from: 'r1', to: 'ghost', logic: null, k: null, why: null }] }),
      plan({ groups: [{ id: 'g', label: 'G', parent: 'missing', packed: true }] }),
      plan({ bindings: [binding('ghost', 'R1', 'rain', 'observation')] }),
      plan({ bindings: [binding('flow:ghost', 'Q1', 'flow', 'observation')] }),
      plan({ rollups: [{ group: 'catchment', rule: 'sum', members: ['dam'], weights: null }] }),
    ];
    for (const p of bad) {
      const r = await call(ctx, 'build_from_data', p);
      expect(r.ok).toBe(false);
      expect(ctx.draft).toEqual(before);
      expect(ctx.steps).toEqual([]);
    }
  });

  it('caps how many sites one plan may bind', async () => {
    const { a, fetched } = access();
    const ctx = context(a);
    const many = Array.from({ length: MAX_BUILD_BINDINGS + 1 }, () =>
      binding('r1', 'R1', 'rain', 'observation')
    );
    const r = await call(ctx, 'build_from_data', plan({ bindings: many, rollups: [] }));
    expect(r.ok).toBe(false);
    expect((r.result as { error: string }).error).toContain(`at most ${MAX_BUILD_BINDINGS}`);
    expect(fetched).toEqual([]);
  });

  it('is offered with a strict schema', () => {
    expect(BUILD_TOOLS.map((t) => t.name)).toEqual(['describe_site', 'build_from_data']);
    for (const t of BUILD_TOOLS) {
      expect(CHAT_TOOLS).toContain(t);
      expect(LOOP_TOOLS).not.toContain(t);
      expect(t.parameters.required).toEqual(Object.keys(t.parameters.properties));
    }
  });
});

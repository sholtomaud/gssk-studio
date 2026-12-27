/**
 * The assistant finds data and binds it (issue #53, FR-AST-001): its tools go
 * through the person's own sources and gate, set values only from the source
 * (NFR-HON-002), and answer with summaries. The source here is a recorded
 * synthetic one, behind the real local-server adapter and the real data gate.
 */
import { describe, expect, it } from 'vitest';
import { DATA_TOOLS, dataAccess, type DataAccess } from '../../src/assistant/data-tools.ts';
import { LOOP_TOOLS } from '../../src/assistant/iterate.ts';
import { callTool, CHAT_TOOLS, type ToolContext } from '../../src/assistant/tools.ts';
import type { Consent } from '../../src/assistant/egress.ts';
import { bindingsInManifest } from '../../src/data/bindings.ts';
import { createDataGate } from '../../src/data/egress.ts';
import type { AdapterContext, SourceDescriptor } from '../../src/data/types.ts';
import { inputOrigin } from '../../src/model/input-origin.ts';
import { assumedCount } from '../../src/model/provenance.ts';
import { emptyModel, type StudioModel } from '../../src/model/types.ts';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 10, 1);
const AT = '2026-12-26T00:00:00.000Z';

function model(): StudioModel {
  const m = emptyModel('Catchment');
  m.metadata._time_unit = 'd';
  m.nodes.push(
    { id: 'rain', type: 'source', value: 1, visual: { x: 0, y: 0, label: 'Rain' } },
    { id: 'dam', type: 'storage', value: 0, visual: { x: 100, y: 0, label: 'Dam' } },
    { id: 'heat', type: 'sink', value: 0, visual: { x: 100, y: 100 } }
  );
  m.edges.push({ id: 'in', origin: 'rain', target: 'dam', logic: 'linear', params: { k: 1 } });
  return m;
}

/** What the synthetic server holds; a test may change its values between fetches. */
interface Setup {
  on?: string[];
  answer?: Consent;
  values?: (number | null)[];
}

function setUp(opts: Setup = {}) {
  const state = { on: ['local-server'], answer: 'send' as Consent, values: [20, 22, null, 30] };
  Object.assign(state, opts);
  const seen: string[] = [];
  const asked: string[] = [];
  const answer = (u: URL): unknown => {
    if (u.pathname === '/search')
      return {
        sites: Array.from({ length: 30 }, (_, i) => ({ id: `G${i + 1}`, name: `Gauge ${i + 1}` })),
      };
    if (u.pathname === '/sites/G1/variables')
      return { variables: [{ id: 'flow', name: 'Discharge', unit: 'kL/d' }] };
    const from = Number(u.searchParams.get('from'));
    return { t: state.values.map((_, i) => from + i * DAY), v: state.values, unit: 'kL/d' };
  };
  const gate = createDataGate({
    isEnabled: (id) => state.on.includes(id),
    consent: async (c) => {
      asked.push(c.url);
      return state.answer;
    },
    fetch: (async (url: string) => {
      seen.push(url);
      return new Response(JSON.stringify(answer(new URL(url))), { status: 200 });
    }) as unknown as typeof fetch,
    now: () => AT,
  });
  const via = (s: SourceDescriptor): AdapterContext => ({
    get: (u, p) => gate.get(s, u, p),
    base: 'http://127.0.0.1:8765',
  });
  const data: DataAccess = dataAccess({
    isOn: (id) => state.on.includes(id),
    search: (s, q) => s.adapter.search(q, via(s)),
    variables: (s, site) => s.adapter.series(site, via(s)),
    fetch: (s, req) => s.adapter.fetch(req, via(s)),
  });
  const ctx: ToolContext = {
    draft: model(),
    steps: [],
    author: { provider: 'local', model: 'test-model' },
    now: () => AT,
    data,
  };
  return { ctx, seen, asked, state };
}

const BIND = {
  target: 'rain',
  role: 'forcing',
  source: 'local-server',
  site: 'G1',
  variable: 'flow',
  from: '2026-11-01',
  to: '2026-11-04',
  step: 'day',
  unit: null,
  scale: null,
  offset: null,
  fill: null,
  why: null,
};
const SEARCH = {
  source: 'local-server',
  query: null,
  latitude: null,
  longitude: null,
  within_km: null,
  site: null,
};

async function ok(ctx: ToolContext, name: string, args: Record<string, unknown> = {}) {
  const r = await callTool(ctx, name, args);
  expect(r.ok, JSON.stringify(r.result)).toBe(true);
  return r.result as Record<string, any>;
}

async function refused(ctx: ToolContext, name: string, args: Record<string, unknown> = {}) {
  const before = ctx.draft;
  const steps = ctx.steps.length;
  const r = await callTool(ctx, name, args);
  expect(r.ok, JSON.stringify(r.result)).toBe(false);
  expect(ctx.draft).toBe(before);
  expect(ctx.steps).toHaveLength(steps);
  return (r.result as { error: string }).error;
}

describe('the data tools (issue #53)', () => {
  it('are offered in the chat with strict schemas, and not to the iterate loop', () => {
    expect(DATA_TOOLS.map((t) => t.name)).toEqual([
      'list_data_sources',
      'search_data_source',
      'bind_data_source',
      'unbind_data_source',
      'fetch_bound_data',
    ]);
    for (const t of DATA_TOOLS) {
      expect(CHAT_TOOLS).toContain(t);
      expect(LOOP_TOOLS).not.toContain(t);
      expect(t.parameters.additionalProperties).toBe(false);
      expect([...t.parameters.required].sort()).toEqual(
        Object.keys(t.parameters.properties).sort()
      );
    }
    const names = CHAT_TOOLS.map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('say so where no data source can be reached', async () => {
    const { ctx } = setUp();
    delete ctx.data;
    expect(await refused(ctx, 'list_data_sources')).toMatch(/not available/);
  });
});

describe('list_data_sources', () => {
  it('says which are on, the licence, and that only the person can turn one on', async () => {
    const { ctx, seen } = setUp();
    const r = await ok(ctx, 'list_data_sources');
    expect(r.sources.map((x: { id: string; on: boolean }) => [x.id, x.on])).toEqual([
      ['local-server', true],
      ['uk-ea', false],
      ['usgs', false],
      ['coingecko', false],
    ]);
    expect(r.sources[1].licence).toBe('Open Government Licence v3.0');
    expect(r.sources[1].key).toBe('not needed');
    expect(r.today).toBe('2026-12-26');
    expect(r.note).toMatch(/only the person/i);
    expect(seen).toEqual([]);
  });
});

describe('a source the person has left off', () => {
  it('stays off: every tool refuses, points to Settings, and nothing is asked or sent', async () => {
    const { ctx, seen, asked, state } = setUp();
    await ok(ctx, 'bind_data_source', BIND);
    const before = [seen.length, asked.length];
    state.on = [];
    for (const [name, args] of [
      ['search_data_source', { ...SEARCH, query: 'gauge' }],
      ['bind_data_source', { ...BIND, target: 'dam', role: 'observation' }],
      ['fetch_bound_data', { binding: null }],
    ] as const)
      expect(await refused(ctx, name, args)).toMatch(/turned off.*Settings → Data sources/);
    expect([seen.length, asked.length]).toEqual(before);
    expect(state.on).toEqual([]);
  });
});

describe('search_data_source', () => {
  it('finds sites, at most twenty, saying how many there were', async () => {
    const { ctx, asked } = setUp();
    const r = await ok(ctx, 'search_data_source', { ...SEARCH, query: 'gauge' });
    expect(r.sites).toHaveLength(20);
    expect(r.sites[0]).toEqual({ id: 'G1', name: 'Gauge 1' });
    expect(r.found).toBe(30);
    expect(asked).toEqual(['http://127.0.0.1:8765/search?q=gauge']);
  });

  it('lists the series a site offers', async () => {
    const { ctx } = setUp();
    const r = await ok(ctx, 'search_data_source', { ...SEARCH, site: 'G1' });
    expect(r.series).toEqual([{ id: 'flow', name: 'Discharge', unit: 'kL/d' }]);
  });

  it('searches near a location, keeping the sites the words match', async () => {
    const { ctx } = setUp({ on: ['uk-ea'] });
    const queries: string[] = [];
    ctx.data!.search = async (_s, q) => {
      queries.push(q);
      return [
        { id: 'S1', name: 'Rainfall station', lat: 51.751, lon: -1.25, offers: ['Rainfall'] },
        { id: 'S2', name: 'Synthetic Lock', lat: 51.76, lon: -1.25, offers: ['Water Level'] },
      ];
    };
    const near = { ...SEARCH, source: 'uk-ea', latitude: 51.75, longitude: -1.25, within_km: 5 };
    const r = await ok(ctx, 'search_data_source', { ...near, query: 'rainfall' });
    expect(queries).toEqual(['51.75, -1.25 within 5 km']);
    expect(r.sites).toEqual([
      { id: 'S1', name: 'Rainfall station', measures: ['Rainfall'], km: 0.1 },
    ]);
    // Words that match nothing say what is there instead.
    const none = await ok(ctx, 'search_data_source', { ...near, query: 'snow' });
    expect(none.sites).toEqual([]);
    expect(none.note).toMatch(/Rainfall, Water Level/);
  });

  it('refuses half a location, a source with no places, and an empty search', async () => {
    const { ctx, seen } = setUp();
    expect(await refused(ctx, 'search_data_source', { ...SEARCH, latitude: 1 })).toMatch(/both/);
    expect(
      await refused(ctx, 'search_data_source', { ...SEARCH, latitude: 1, longitude: 2 })
    ).toMatch(/cannot be searched by location/);
    expect(await refused(ctx, 'search_data_source', SEARCH)).toMatch(/query/);
    expect(await refused(ctx, 'search_data_source', { ...SEARCH, source: 'nope' })).toMatch(
      /no data source “nope”/
    );
    expect(seen).toEqual([]);
  });
});

describe('bind_data_source', () => {
  it('sets a source’s forcing from the fetched series, marked as data, made by the assistant', async () => {
    const { ctx } = setUp();
    await ok(ctx, 'search_data_source', { ...SEARCH, query: 'gauge' });
    const r = await ok(ctx, 'bind_data_source', BIND);
    expect(ctx.draft.nodes[0]!.forcing).toMatchObject({
      waveform: 'table',
      times: [0, 1, 2, 3],
      values: [20, 22, 26, 30],
    });
    expect(ctx.draft._provenance?.['node:rain:forcing']).toMatchObject({
      by: 'data',
      source: 'local-server',
      series: 'Gauge 1: Discharge',
    });
    expect(assumedCount(ctx.draft)).toBe(0);
    expect(ctx.draft._bindings).toHaveLength(1);
    expect(ctx.draft._bindings![0]).toMatchObject({
      by: 'assistant',
      siteName: 'Gauge 1',
      variableName: 'Discharge',
      from: T0,
      to: T0 + 3 * DAY,
    });
    expect(bindingsInManifest(ctx.draft)[0]).toMatchObject({ by: 'assistant' });
    expect(ctx.steps).toEqual([
      'Bind “Rain” to Gauge 1: Discharge as its forcing (Local data server, 2026-11-01 to 2026-11-04)',
    ]);
    expect(r).toMatchObject({
      binding: ctx.draft._bindings![0]!.id,
      fetched: { points: 4, gaps: 1, unit: 'kL/d', from: '2026-11-01', to: '2026-11-04' },
      used: { points: 4, unit: 'kL/d', min: 20, max: 30, first: 20, last: 30 },
      model_time: { from: 0, to: 3, unit: 'd' },
      sha256: ctx.draft._bindings![0]!.fetched!.sha256,
    });
    expect(r.checks.runs).toBe(true);
  });

  it('returns a summary, never the series', async () => {
    const { ctx } = setUp({ values: Array.from({ length: 500 }, (_, i) => i + 0.123) });
    const r = await ok(ctx, 'bind_data_source', BIND);
    expect(JSON.stringify(r).length).toBeLessThan(2000);
    expect(JSON.stringify(r)).not.toContain('250.123');
  });

  it('takes a flow by its id, as an observation', async () => {
    const { ctx } = setUp();
    await ok(ctx, 'bind_data_source', { ...BIND, target: 'in', role: 'observation' });
    expect(ctx.draft._observations?.[0]).toMatchObject({ target: 'flow:in', values: [20, 22, 30] });
  });

  it('says on the card, in the mark and in the manifest when the assistant scales the data', async () => {
    const { ctx } = setUp();
    expect(await refused(ctx, 'bind_data_source', { ...BIND, scale: 2 })).toMatch(/why/);
    await ok(ctx, 'bind_data_source', { ...BIND, scale: 2, offset: 1, why: 'two gauges alike' });
    expect(ctx.draft.nodes[0]!.forcing?.values?.[0]).toBe(41);
    expect(ctx.steps[0]).toMatch(/× 2, \+ 1: two gauges alike/);
    expect(inputOrigin(ctx.draft, ctx.draft.nodes[0]!)?.detail).toMatch(
      /× 2, \+ 1, chosen by the assistant: two gauges alike/
    );
    expect(bindingsInManifest(ctx.draft)[0]!.transform).toEqual({ scale: 2, offset: 1 });
    // A refresh keeps the reason.
    await ok(ctx, 'fetch_bound_data', { binding: null });
    expect(inputOrigin(ctx.draft, ctx.draft.nodes[0]!)?.detail).toMatch(/two gauges alike/);
  });

  it('replaces the forcing already bound rather than leaving two', async () => {
    const { ctx } = setUp();
    await ok(ctx, 'bind_data_source', BIND);
    await ok(ctx, 'bind_data_source', { ...BIND, from: '2026-11-02' });
    expect(ctx.draft._bindings).toHaveLength(1);
    expect(ctx.steps[1]).toMatch(/^Rebind/);
  });

  it('notes a binding whose range starts on another day, since both are t = 0', async () => {
    const { ctx } = setUp();
    await ok(ctx, 'bind_data_source', BIND);
    const r = await ok(ctx, 'bind_data_source', {
      ...BIND,
      target: 'dam',
      role: 'observation',
      from: '2026-11-02',
    });
    expect(r.note).toMatch(/2026-11-01/);
  });

  it('refuses what cannot work before asking to fetch anything', async () => {
    const { ctx, asked } = setUp();
    const no = (over: object) => refused(ctx, 'bind_data_source', { ...BIND, ...over });
    expect(await no({ target: 'gone' })).toMatch(/not a symbol or flow/);
    expect(await no({ target: 'dam' })).toMatch(/cannot be bound as forcing/);
    expect(await no({ from: '1 November' })).toMatch(/YYYY-MM-DD/);
    expect(await no({ from: '2026-02-31' })).toMatch(/YYYY-MM-DD/);
    expect(await no({ to: '2026-10-01' })).toMatch(/ends before/);
    expect(await no({ step: 'week' })).toMatch(/step/);
    delete ctx.draft.metadata._time_unit;
    expect(await no({})).toMatch(/set_time_unit/);
    expect(asked).toEqual([]);
  });

  it('refuses a series the site does not offer, naming those it does, and a unit it cannot convert to', async () => {
    const { ctx, seen } = setUp();
    expect(await refused(ctx, 'bind_data_source', { ...BIND, variable: 'made-up' })).toMatch(
      /made-up.*flow \(Discharge, kL\/d\)/
    );
    expect(await refused(ctx, 'bind_data_source', { ...BIND, unit: 'mm' })).toMatch(/kL\/d.*mm/);
    expect(seen.filter((u) => u.includes('from='))).toEqual([]);
  });

  it('changes nothing when the person says no, or the series is empty', async () => {
    const { ctx, state, seen } = setUp({ answer: 'cancel' });
    expect(await refused(ctx, 'bind_data_source', BIND)).toMatch(/person chose not to/);
    expect(seen).toEqual([]);
    state.answer = 'send';
    state.values = [null, null];
    expect(await refused(ctx, 'bind_data_source', BIND)).toMatch(/no values/);
  });
});

describe('unbind_data_source and fetch_bound_data', () => {
  it('lists bindings in describe_model, and removes one with what it set', async () => {
    const { ctx } = setUp();
    const { binding } = await ok(ctx, 'bind_data_source', BIND);
    const d = await ok(ctx, 'describe_model');
    expect(d.boundData).toEqual([
      expect.objectContaining({ binding, target: 'rain', role: 'forcing', by: 'assistant' }),
    ]);
    expect(await refused(ctx, 'unbind_data_source', { binding: 'zz' })).toContain(binding);
    await ok(ctx, 'unbind_data_source', { binding });
    expect(ctx.draft._bindings).toBeUndefined();
    expect(ctx.draft.nodes[0]!.forcing).toBeUndefined();
    expect(ctx.steps[1]).toBe('Unbind “Rain” from G1: Discharge');
  });

  it('refreshes every binding, saying which changed', async () => {
    const { ctx, state } = setUp();
    await ok(ctx, 'bind_data_source', BIND);
    let r = await ok(ctx, 'fetch_bound_data', { binding: null });
    expect(r.refreshed[0].changed).toBe(false);
    state.values = [1, 2, 3, 4];
    r = await ok(ctx, 'fetch_bound_data', { binding: null });
    expect(r.refreshed[0]).toMatchObject({ changed: true, used: { last: 4 } });
    expect(ctx.draft.nodes[0]!.forcing?.values).toEqual([1, 2, 3, 4]);
    expect(ctx.draft._bindings![0]!.by).toBe('assistant');
  });

  it('stops asking after the person says no once', async () => {
    const { ctx, state, asked } = setUp();
    await ok(ctx, 'bind_data_source', BIND);
    await ok(ctx, 'bind_data_source', { ...BIND, target: 'dam', role: 'observation' });
    asked.length = 0;
    state.answer = 'cancel';
    expect(await refused(ctx, 'fetch_bound_data', { binding: null })).toMatch(/chose not to/);
    expect(asked).toHaveLength(1);
  });

  it('says when nothing is bound', async () => {
    const { ctx } = setUp();
    expect(await refused(ctx, 'fetch_bound_data', { binding: null })).toMatch(/Nothing/);
  });
});

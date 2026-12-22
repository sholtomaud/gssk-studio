/**
 * The data-source registry (issue #50, ADR 0040): descriptors, the one egress
 * path for data, the adapter interface, provenance and the series cache. Every
 * response here is synthetic and recorded in the test; nothing reaches a
 * network (NFR-PRIV-002, NFR-PRIV-003).
 */
import { describe, expect, it } from 'vitest';
import { ALLOWED_ORIGINS, isAllowedUrl } from '../../src/assistant/egress.ts';
import { cacheKey, createSeriesCache, memoryStore } from '../../src/data/cache.ts';
import { createDataGate, DataEgressRefused, redactUrl } from '../../src/data/egress.ts';
import { originAllowed } from '../../src/data/origins.ts';
import { DATA_ORIGINS, SOURCES, sourceById } from '../../src/data/registry.ts';
import { checkSeries } from '../../src/data/series.ts';
import { LOCAL_SERVER } from '../../src/data/sources/local-server.ts';
import type { Consent } from '../../src/assistant/egress.ts';
import type { SourceDescriptor } from '../../src/data/types.ts';

const NOW = '2026-12-21T00:00:00.000Z';

/** A fetch that answers each URL from a table of recorded bodies, recording each request. */
function recorded(table: Record<string, unknown>) {
  const seen: { url: string; init: RequestInit | undefined }[] = [];
  const fetch = (async (url: string, init?: RequestInit) => {
    seen.push({ url, init });
    const path = new URL(url);
    const body = table[path.pathname + path.search] ?? table[path.pathname];
    if (body === undefined) return new Response('not found', { status: 404 });
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }) as unknown as typeof globalThis.fetch;
  return { fetch, seen };
}

function gateFor(opts: {
  answers?: Consent[];
  enabled?: string[];
  table?: Record<string, unknown>;
}) {
  const asked: string[] = [];
  const answers = [...(opts.answers ?? [])];
  const { fetch, seen } = recorded(opts.table ?? {});
  const enabled = new Set(opts.enabled ?? []);
  const gate = createDataGate({
    isEnabled: (id) => enabled.has(id),
    consent: async (call) => {
      asked.push(call.url);
      return answers.shift() ?? 'cancel';
    },
    fetch,
    now: () => NOW,
  });
  return { gate, asked, seen, enabled };
}

describe('the registry', () => {
  it('describes every source with publisher, licence, origins and quantities', () => {
    expect(SOURCES.length).toBeGreaterThan(0);
    const ids = new Set<string>();
    for (const s of SOURCES) {
      expect(s.id).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(ids.has(s.id)).toBe(false);
      ids.add(s.id);
      expect(s.name).not.toBe('');
      expect(s.publisher).not.toBe('');
      expect(s.licence.name).not.toBe('');
      expect(s.licence.attribution).not.toBe('');
      expect(s.terms).not.toBe('');
      expect(s.origins.length).toBeGreaterThan(0);
      expect(typeof s.needsKey).toBe('boolean');
      for (const o of s.origins) expect(o).toMatch(/^https?:\/\/[^/]+$/);
    }
    expect(sourceById('local-server')).toBe(LOCAL_SERVER);
    expect(sourceById('nope')).toBeUndefined();
  });

  it('puts every source origin in the CSP list, after the assistant’s, without repeats', () => {
    for (const o of DATA_ORIGINS) expect(ALLOWED_ORIGINS).toContain(o);
    expect(new Set(ALLOWED_ORIGINS).size).toBe(ALLOWED_ORIGINS.length);
    expect(ALLOWED_ORIGINS.slice(0, 6)).toEqual([
      'http://localhost:*',
      'http://127.0.0.1:*',
      'https://api.anthropic.com',
      'https://api.openai.com',
      'https://generativelanguage.googleapis.com',
      'https://openrouter.ai',
    ]);
  });

  it('keeps the assistant to its own providers, even where a data source is allowed', () => {
    expect(isAllowedUrl('https://api.anthropic.com/v1/messages')).toBe(true);
    for (const s of SOURCES)
      for (const o of s.origins)
        if (!o.includes('localhost') && !o.includes('127.0.0.1'))
          expect(isAllowedUrl(`${o}/x`)).toBe(false);
  });
});

describe('origins', () => {
  it('matches an exact origin, or any port for a :* entry', () => {
    expect(originAllowed('https://a.example/x', ['https://a.example'])).toBe(true);
    expect(originAllowed('http://a.example/x', ['https://a.example'])).toBe(false);
    expect(originAllowed('https://a.example.evil/x', ['https://a.example'])).toBe(false);
    expect(originAllowed('http://localhost:8765/x', ['http://localhost:*'])).toBe(true);
    expect(originAllowed('http://localhost/x', ['http://localhost:*'])).toBe(true);
    expect(originAllowed('not a url', ['http://localhost:*'])).toBe(false);
  });
});

describe('redactUrl', () => {
  it('drops keys, tokens and credentials from a URL before it is logged or recorded', () => {
    expect(redactUrl('https://x.example/a?site=1&api_key=SECRET&apikey=S2&token=T&k=v')).toBe(
      'https://x.example/a?site=1&api_key=%E2%80%A6&apikey=%E2%80%A6&token=%E2%80%A6&k=v'
    );
    expect(redactUrl('https://user:pw@x.example/a')).toBe('https://x.example/a');
    expect(redactUrl('nonsense')).toBe('nonsense');
  });
});

describe('the data egress gate (NFR-PRIV-003)', () => {
  const src = LOCAL_SERVER;
  const url = 'http://127.0.0.1:8765/search?q=dam';

  it('refuses a source that is turned off, and asks nothing', async () => {
    const { gate, asked, seen } = gateFor({ answers: ['send'] });
    await expect(gate.get(src, url, 'Search')).rejects.toThrow(DataEgressRefused);
    await expect(gate.get(src, url, 'Search')).rejects.toThrow(/turned off/);
    expect(asked).toEqual([]);
    expect(seen).toEqual([]);
  });

  it('refuses a URL outside the source’s own origins', async () => {
    const { gate, asked, seen } = gateFor({ answers: ['send'], enabled: [src.id] });
    await expect(gate.get(src, 'https://api.anthropic.com/v1/x', 'Search')).rejects.toThrow(
      /not one of .* origins/
    );
    expect(asked).toEqual([]);
    expect(seen).toEqual([]);
  });

  it('refuses a source whose origins are not in the build’s CSP list', async () => {
    const rogue: SourceDescriptor = { ...src, id: 'rogue', origins: ['https://rogue.example'] };
    const { gate, seen } = gateFor({ answers: ['send'], enabled: ['rogue'] });
    await expect(gate.get(rogue, 'https://rogue.example/x', 'Search')).rejects.toThrow(/CSP/);
    expect(seen).toEqual([]);
  });

  it('asks first, sends nothing when refused, and logs the refusal', async () => {
    const { gate, asked, seen } = gateFor({ answers: ['cancel'], enabled: [src.id] });
    await expect(gate.get(src, url, 'Search')).rejects.toThrow(/Not fetched/);
    expect(asked).toEqual([url]);
    expect(seen).toEqual([]);
    expect(gate.log).toEqual([
      expect.objectContaining({
        source: src.id,
        status: 'not sent',
        origin: 'http://127.0.0.1:8765',
      }),
    ]);
  });

  it('fetches with GET and no credentials once approved, and hashes the response', async () => {
    const { gate, seen } = gateFor({
      answers: ['send'],
      enabled: [src.id],
      table: { '/search': { sites: [] } },
    });
    const res = await gate.get(src, url, 'Search');
    expect(seen).toHaveLength(1);
    expect(seen[0]!.init?.method).toBe('GET');
    expect(seen[0]!.init?.credentials).toBe('omit');
    expect(seen[0]!.init?.body).toBeUndefined();
    expect(res.text).toBe('{"sites":[]}');
    expect(res.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(res.retrievedAt).toBe(NOW);
    expect(gate.log.at(-1)).toMatchObject({ status: 200, bytes: 12, responseSha256: res.sha256 });
  });

  it('“fetch without asking” lasts for the session, per source', async () => {
    const { gate, asked } = gateFor({
      answers: ['send-always'],
      enabled: [src.id],
      table: { '/search': { sites: [] } },
    });
    await gate.get(src, url, 'Search');
    await gate.get(src, url, 'Search');
    expect(asked).toHaveLength(1);
  });

  it('reports an error status without hiding it', async () => {
    const { gate } = gateFor({ answers: ['send'], enabled: [src.id] });
    await expect(gate.get(src, 'http://127.0.0.1:8765/missing', 'Search')).rejects.toThrow(
      /answered 404/
    );
    expect(gate.log.at(-1)?.status).toBe(404);
  });
});

describe('checkSeries', () => {
  it('accepts ascending times, finite values or gaps, and a UCUM unit', () => {
    expect(checkSeries({ t: [1, 2, 3], v: [1, null, 3], unit: 'm3/s' })).toEqual({
      t: [1, 2, 3],
      v: [1, null, 3],
      unit: 'm3/s',
    });
  });
  it('refuses a series it cannot trust, saying why', () => {
    expect(() => checkSeries({ t: [2, 1], v: [1, 2], unit: 'mm' })).toThrow(/ascending/);
    expect(() => checkSeries({ t: [1, 2], v: [1], unit: 'mm' })).toThrow(/same length/);
    expect(() => checkSeries({ t: [1], v: ['x'], unit: 'mm' })).toThrow(/number/);
    expect(() => checkSeries({ t: [1], v: [1], unit: 'm//s' })).toThrow(/unit/);
    expect(() => checkSeries(null)).toThrow(/t, v and unit/);
  });
});

describe('the local data server adapter', () => {
  const table = {
    '/search': {
      sites: [
        { id: 'G1', name: 'Gauge one', lat: -27.5, lon: 153 },
        { id: 'D1', name: 'Dam' },
      ],
    },
    '/sites/G1/variables': {
      variables: [{ id: 'flow', name: 'Discharge', unit: 'm3/s' }],
    },
    '/sites/G1/variables/flow': {
      t: [Date.UTC(2026, 0, 1), Date.UTC(2026, 0, 2)],
      v: [1.5, 2.5],
      unit: 'm3/s',
    },
  };
  const ctx = (g: ReturnType<typeof gateFor>) => ({
    get: (u: string, purpose: string) => g.gate.get(LOCAL_SERVER, u, purpose),
    base: 'http://127.0.0.1:8765',
  });

  it('searches, lists variables and fetches a series with provenance', async () => {
    const g = gateFor({ answers: ['send-always'], enabled: ['local-server'], table });
    const a = LOCAL_SERVER.adapter;
    const sites = await a.search('gauge', ctx(g));
    expect(sites).toEqual([
      { id: 'G1', name: 'Gauge one', lat: -27.5, lon: 153 },
      { id: 'D1', name: 'Dam' },
    ]);
    expect(g.seen[0]!.url).toBe('http://127.0.0.1:8765/search?q=gauge');
    const vars = await a.series('G1', ctx(g));
    expect(vars).toEqual([{ id: 'flow', name: 'Discharge', unit: 'm3/s' }]);
    const from = Date.UTC(2026, 0, 1);
    const to = Date.UTC(2026, 0, 3);
    const s = await a.fetch({ site: 'G1', variable: 'flow', from, to, step: 'day' }, ctx(g));
    expect(g.seen[2]!.url).toBe(
      `http://127.0.0.1:8765/sites/G1/variables/flow?from=${from}&to=${to}&step=day`
    );
    expect(s.t).toEqual([from, Date.UTC(2026, 0, 2)]);
    expect(s.v).toEqual([1.5, 2.5]);
    expect(s.unit).toBe('m3/s');
    expect(s.provenance).toMatchObject({
      source: 'local-server',
      url: g.seen[2]!.url,
      retrievedAt: NOW,
      licence: LOCAL_SERVER.licence.name,
    });
    expect(s.provenance.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it('encodes a site id so it cannot reach another path', async () => {
    const g = gateFor({ answers: ['send-always'], enabled: ['local-server'], table });
    await expect(LOCAL_SERVER.adapter.series('../admin', ctx(g))).rejects.toThrow();
    expect(g.seen[0]!.url).toBe('http://127.0.0.1:8765/sites/..%2Fadmin/variables');
  });

  it('refuses a base URL that is not on this machine', async () => {
    const g = gateFor({ answers: ['send'], enabled: ['local-server'], table });
    await expect(
      LOCAL_SERVER.adapter.search('x', { ...ctx(g), base: 'https://evil.example' })
    ).rejects.toThrow(/this machine/);
    expect(g.seen).toEqual([]);
  });

  it('refuses a malformed answer with the reason', async () => {
    const g = gateFor({
      answers: ['send-always'],
      enabled: ['local-server'],
      table: {
        '/search': { nope: 1 },
        '/sites/G1/variables/flow': { t: [2, 1], v: [1, 2], unit: 'mm' },
      },
    });
    await expect(LOCAL_SERVER.adapter.search('x', ctx(g))).rejects.toThrow(/sites/);
    await expect(
      LOCAL_SERVER.adapter.fetch(
        { site: 'G1', variable: 'flow', from: 0, to: 1, step: 'raw' },
        ctx(g)
      )
    ).rejects.toThrow(/ascending/);
  });
});

describe('the series cache (NFR-PRIV-002: beside the model, never in the repository)', () => {
  const req = { site: 'G1', variable: 'flow', from: 0, to: 10, step: 'day' as const };
  const series = {
    t: [0, 5],
    v: [1, 2],
    unit: 'm3/s',
    provenance: {
      source: 'local-server',
      url: 'http://127.0.0.1:8765/x',
      retrievedAt: NOW,
      licence: 'x',
      attribution: 'x',
      sha256: 'a'.repeat(64),
    },
  };

  it('keys a series by source, site, variable, range and step', () => {
    expect(cacheKey('local-server', req)).toBe('local-server|G1|flow|0|10|day');
    expect(cacheKey('local-server', { ...req, site: 'a|b' })).toBe(
      'local-server|a%7Cb|flow|0|10|day'
    );
  });

  it('stores and returns a fetched series, and forgets one source or all', async () => {
    const cache = createSeriesCache(memoryStore());
    expect(await cache.get('local-server', req)).toBeUndefined();
    await cache.put('local-server', req, series);
    expect(await cache.get('local-server', req)).toEqual(series);
    await cache.put('other', req, series);
    expect(await cache.list()).toHaveLength(2);
    await cache.forgetSource('local-server');
    expect(await cache.get('local-server', req)).toBeUndefined();
    expect(await cache.get('other', req)).toEqual(series);
    await cache.clear();
    expect(await cache.list()).toEqual([]);
  });
});

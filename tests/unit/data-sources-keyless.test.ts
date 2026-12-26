/**
 * The first keyless sources (issue #55, ADR 0040): the UK Environment Agency,
 * USGS Water Data and CoinGecko. Every response here is synthetic, written in
 * the shape each API documents and was seen to answer; no real data is
 * committed (NFR-PRIV-002) and nothing reaches a network.
 */
import { describe, expect, it } from 'vitest';
import { createDataGate } from '../../src/data/egress.ts';
import { checkSeries, resample } from '../../src/data/series.ts';
import { COINGECKO } from '../../src/data/sources/coingecko.ts';
import { UK_EA } from '../../src/data/sources/uk-ea.ts';
import { USGS } from '../../src/data/sources/usgs.ts';
import { ALLOWED_ORIGINS, isAllowedUrl } from '../../src/assistant/egress.ts';
import { DATA_ORIGINS, SOURCES } from '../../src/data/registry.ts';
import { parseUnit } from '../../src/model/units.ts';
import type { AdapterContext, SourceDescriptor } from '../../src/data/types.ts';

const NOW = '2026-12-21T00:00:00.000Z';
const DAY = 86_400_000;
const T0 = Date.UTC(2026, 10, 1);

/** Answers each request by a function of its URL, recording the URLs. */
function harness(source: SourceDescriptor, answer: (u: URL) => unknown) {
  const seen: string[] = [];
  const fetch = (async (url: string) => {
    seen.push(url);
    const body = answer(new URL(url));
    if (body === undefined) return new Response('nope', { status: 404 });
    return new Response(JSON.stringify(body), { status: 200 });
  }) as unknown as typeof globalThis.fetch;
  const gate = createDataGate({
    isEnabled: (id) => id === source.id,
    consent: async () => 'send-always',
    fetch,
    now: () => NOW,
  });
  const ctx: AdapterContext = {
    get: (u, purpose) => gate.get(source, u, purpose),
    now: () => Date.UTC(2026, 10, 10),
  };
  return { ctx, seen };
}

describe('the registry with keyless sources', () => {
  it('lists the local server, the Environment Agency, USGS and CoinGecko', () => {
    expect(SOURCES.map((s) => s.id)).toEqual(['local-server', 'uk-ea', 'usgs', 'coingecko']);
    for (const s of SOURCES) expect(s.needsKey).toBe(false);
  });

  it('adds exactly their origins to the CSP list, which the assistant cannot call', () => {
    expect(DATA_ORIGINS).toEqual([
      'http://localhost:*',
      'http://127.0.0.1:*',
      'https://environment.data.gov.uk',
      'https://api.waterdata.usgs.gov',
      'https://api.coingecko.com',
    ]);
    expect(ALLOWED_ORIGINS.slice(6)).toEqual([
      'https://environment.data.gov.uk',
      'https://api.waterdata.usgs.gov',
      'https://api.coingecko.com',
      // Archiving (ADR 0051), after the data sources.
      'https://zenodo.org',
      'https://sandbox.zenodo.org',
    ]);
    expect(isAllowedUrl('https://api.coingecko.com/api/v3/search')).toBe(false);
  });

  it('offers quantities in units the studio can read', () => {
    for (const s of [UK_EA, USGS, COINGECKO])
      for (const q of s.quantities)
        expect(parseUnit(q.unit).ok || /^[A-Z]{3}$/.test(q.unit)).toBe(true);
  });
});

describe('US customary units (UCUM)', () => {
  it('reads cubic feet per second, feet and inches', () => {
    const cfs = parseUnit('[cft_i]/s');
    expect(cfs.ok && cfs.unit.factor).toBeCloseTo(0.028316846592, 12);
    const ft = parseUnit('[ft_i]');
    expect(ft.ok && ft.unit.factor).toBeCloseTo(0.3048, 12);
    const inch = parseUnit('[in_i]');
    expect(inch.ok && inch.unit.factor).toBeCloseTo(0.0254, 12);
  });
});

describe('checkSeries and prices', () => {
  it('accepts an ISO 4217 currency as a price unit', () => {
    expect(checkSeries({ t: [1], v: [2], unit: 'AUD' }).unit).toBe('AUD');
    expect(() => checkSeries({ t: [1], v: [2], unit: 'XYZ' })).toThrow(/unit/);
  });
});

describe('resample', () => {
  const H = 3_600_000;
  it('averages by day, ignoring gaps, and leaves an empty bucket a gap', () => {
    const t = [T0, T0 + 6 * H, T0 + DAY + H, T0 + 2 * DAY + H];
    const v = [1, 3, null, 10];
    expect(resample(t, v, 'day', 'mean')).toEqual({
      t: [T0, T0 + DAY, T0 + 2 * DAY],
      v: [2, null, 10],
    });
  });
  it('sums by hour, for totals such as rainfall', () => {
    const t = [T0, T0 + 15 * 60_000, T0 + H];
    expect(resample(t, [0.25, 0.5, 1], 'hour', 'sum')).toEqual({ t: [T0, T0 + H], v: [0.75, 1] });
  });
  it('groups by calendar month (UTC)', () => {
    const t = [T0, T0 + 20 * DAY, Date.UTC(2026, 11, 3)];
    expect(resample(t, [1, 2, 4], 'month', 'sum')).toEqual({
      t: [T0, Date.UTC(2026, 11, 1)],
      v: [3, 4],
    });
  });
  it('leaves raw as it is', () => {
    expect(resample([1, 2], [3, 4], 'raw', 'mean')).toEqual({ t: [1, 2], v: [3, 4] });
  });
});

describe('the Environment Agency (flood-monitoring API)', () => {
  const base = 'https://environment.data.gov.uk/flood-monitoring';
  const answer = (u: URL): unknown => {
    if (u.pathname === '/flood-monitoring/id/stations')
      return {
        items: [
          {
            '@id': 'http://environment.data.gov.uk/flood-monitoring/id/stations/S1',
            stationReference: 'S1',
            label: 'Synthetic Weir',
            lat: 51.5,
            long: -0.3,
          },
          { stationReference: 'S2', label: ['Twin label', 'Other'] },
          { label: 'no reference' },
        ],
      };
    if (u.pathname === '/flood-monitoring/id/stations/S1/measures')
      return {
        items: [
          {
            notation: 'S1-flow--i-15_min-m3_s',
            parameterName: 'Flow',
            qualifier: '',
            unitName: 'm3/s',
            period: 900,
          },
          {
            notation: 'S1-level-stage-i-15_min-mAOD',
            parameterName: 'Water Level',
            qualifier: 'Stage',
            unitName: 'mAOD',
            period: 900,
          },
          {
            notation: 'S1-rainfall-tipping_bucket_raingauge-t-15_min-mm',
            parameterName: 'Rainfall',
            qualifier: 'Tipping Bucket Raingauge',
            unitName: 'mm',
            period: 900,
          },
          { notation: 'S1-odd--x-furlongs', parameterName: 'Odd', unitName: 'furlongs' },
        ],
      };
    if (u.pathname.endsWith('/readings'))
      return {
        items: [
          // Newest first, as the API sorts, with a duplicate and one outside the range.
          { dateTime: '2026-11-02T00:15:00Z', value: 0.4 },
          { dateTime: '2026-11-01T12:00:00Z', value: 0.2 },
          { dateTime: '2026-11-01T00:00:00Z', value: 0.6 },
          { dateTime: '2026-11-01T00:00:00Z', value: 0.6 },
          { dateTime: '2026-10-31T23:45:00Z', value: 9 },
        ],
      };
    return undefined;
  };

  it('searches stations by name, keeping those with a reference', async () => {
    const h = harness(UK_EA, answer);
    expect(await UK_EA.adapter.search('weir', h.ctx)).toEqual([
      { id: 'S1', name: 'Synthetic Weir', lat: 51.5, lon: -0.3 },
      { id: 'S2', name: 'Twin label' },
    ]);
    expect(h.seen[0]).toBe(`${base}/id/stations?search=weir&_limit=50`);
  });

  it('lists a station’s measures with UCUM units, leaving out units it cannot read', async () => {
    const h = harness(UK_EA, answer);
    expect(await UK_EA.adapter.series('S1', h.ctx)).toEqual([
      { id: 'S1-flow--i-15_min-m3_s', name: 'Flow, every 15 min', unit: 'm3/s' },
      {
        id: 'S1-level-stage-i-15_min-mAOD',
        name: 'Water Level (Stage), every 15 min',
        unit: 'm',
      },
      {
        id: 'S1-rainfall-tipping_bucket_raingauge-t-15_min-mm',
        name: 'Rainfall (Tipping Bucket Raingauge), every 15 min',
        unit: 'mm',
      },
    ]);
    expect(h.seen[0]).toBe(`${base}/id/stations/S1/measures`);
  });

  it('fetches readings in the range, ascending, with provenance', async () => {
    const h = harness(UK_EA, answer);
    const s = await UK_EA.adapter.fetch(
      {
        site: 'S1',
        variable: 'S1-flow--i-15_min-m3_s',
        from: T0,
        to: T0 + 2 * DAY,
        step: 'raw',
      },
      h.ctx
    );
    expect(h.seen[0]).toBe(
      `${base}/id/measures/S1-flow--i-15_min-m3_s/readings?startdate=2026-11-01&enddate=2026-11-03&_sorted&_limit=10000`
    );
    expect(s.t).toEqual([T0, T0 + 12 * 3_600_000, T0 + DAY + 15 * 60_000]);
    expect(s.v).toEqual([0.6, 0.2, 0.4]);
    expect(s.unit).toBe('m3/s');
    expect(s.provenance).toMatchObject({
      source: 'uk-ea',
      licence: 'Open Government Licence v3.0',
      retrievedAt: NOW,
    });
    expect(s.provenance.attribution).toMatch(/Environment Agency/);
  });

  it('sums rainfall and averages flow when a coarser step is asked for', async () => {
    const h = harness(UK_EA, answer);
    const rain = await UK_EA.adapter.fetch(
      {
        site: 'S1',
        variable: 'S1-rainfall-tipping_bucket_raingauge-t-15_min-mm',
        from: T0,
        to: T0 + 2 * DAY,
        step: 'day',
      },
      h.ctx
    );
    expect(rain.t).toEqual([T0, T0 + DAY]);
    expect(rain.v[0]).toBeCloseTo(0.8, 12);
    expect(rain.v[1]).toBeCloseTo(0.4, 12);
    const flow = await UK_EA.adapter.fetch(
      { site: 'S1', variable: 'S1-flow--i-15_min-m3_s', from: T0, to: T0 + 2 * DAY, step: 'day' },
      h.ctx
    );
    expect(flow.v[0]).toBeCloseTo(0.4, 12);
  });

  it('refuses a measure whose unit it cannot read', async () => {
    const h = harness(UK_EA, answer);
    await expect(
      UK_EA.adapter.fetch(
        { site: 'S1', variable: 'S1-odd--x-furlongs', from: T0, to: T0 + DAY, step: 'raw' },
        h.ctx
      )
    ).rejects.toThrow(/furlongs/);
    expect(h.seen).toEqual([]);
  });
});

describe('USGS Water Data (OGC API)', () => {
  const base = 'https://api.waterdata.usgs.gov/ogcapi/v1/collections';
  const answer = (u: URL): unknown => {
    if (u.pathname.endsWith('/monitoring-locations/items'))
      return {
        features: [
          {
            id: 'USGS-00000001',
            properties: { monitoring_location_name: 'SYNTHETIC CREEK NEAR NOWHERE' },
            geometry: { type: 'Point', coordinates: [-77.1, 39.2] },
          },
        ],
      };
    if (u.pathname.endsWith('/time-series-metadata/items'))
      return {
        features: [
          {
            properties: {
              parameter_code: '00060',
              parameter_name: 'Discharge',
              statistic_id: '00003',
              computation_identifier: 'Mean',
              computation_period_identifier: 'Daily',
              unit_of_measure: 'ft^3/s',
            },
          },
          {
            properties: {
              parameter_code: '00045',
              parameter_name: 'Precipitation',
              statistic_id: '00006',
              computation_identifier: 'Sum',
              computation_period_identifier: 'Daily',
              unit_of_measure: 'in',
            },
          },
          {
            properties: {
              parameter_code: '00400',
              parameter_name: 'pH',
              statistic_id: '00003',
              computation_identifier: 'Mean',
              computation_period_identifier: 'Daily',
              unit_of_measure: 'pH Units',
            },
          },
          {
            properties: {
              parameter_code: '00060',
              parameter_name: 'Discharge',
              statistic_id: '00011',
              computation_identifier: 'Instantaneous',
              computation_period_identifier: 'Points',
              unit_of_measure: 'ft^3/s',
            },
          },
        ],
      };
    if (u.pathname.endsWith('/daily/items')) {
      const page = u.searchParams.get('offset') ?? '0';
      if (page === '0')
        return {
          features: [
            { properties: { time: '2026-11-02', value: '20.5', unit_of_measure: 'ft^3/s' } },
            { properties: { time: '2026-11-01', value: '10', unit_of_measure: 'ft^3/s' } },
          ],
          links: [{ rel: 'next', href: `${base}/daily/items?offset=2` }],
        };
      return {
        features: [{ properties: { time: '2026-11-03', value: null, unit_of_measure: 'ft^3/s' } }],
        links: [],
      };
    }
    return undefined;
  };

  it('searches monitoring locations', async () => {
    const h = harness(USGS, answer);
    expect(await USGS.adapter.search('creek', h.ctx)).toEqual([
      { id: 'USGS-00000001', name: 'SYNTHETIC CREEK NEAR NOWHERE', lat: 39.2, lon: -77.1 },
    ]);
    expect(h.seen[0]).toBe(
      `${base}/monitoring-locations/items?q=creek&limit=50&properties=monitoring_location_name&f=json`
    );
  });

  it('lists daily series with UCUM units, leaving out units it cannot read', async () => {
    const h = harness(USGS, answer);
    expect(await USGS.adapter.series('USGS-00000001', h.ctx)).toEqual([
      { id: '00060:00003', name: 'Discharge, daily mean', unit: '[cft_i]/s' },
      { id: '00045:00006', name: 'Precipitation, daily sum', unit: '[in_i]' },
    ]);
    expect(h.seen[0]).toBe(
      `${base}/time-series-metadata/items?monitoring_location_id=USGS-00000001&computation_period_identifier=Daily&limit=200&f=json`
    );
  });

  it('fetches daily values across pages, on the source’s own origin only', async () => {
    const h = harness(USGS, answer);
    const s = await USGS.adapter.fetch(
      { site: 'USGS-00000001', variable: '00060:00003', from: T0, to: T0 + 3 * DAY, step: 'day' },
      h.ctx
    );
    expect(h.seen[0]).toBe(
      `${base}/daily/items?monitoring_location_id=USGS-00000001&parameter_code=00060&statistic_id=00003&time=2026-11-01%2F2026-11-04&limit=10000&f=json`
    );
    expect(h.seen[1]).toBe(`${base}/daily/items?offset=2`);
    expect(s.t).toEqual([T0, T0 + DAY, T0 + 2 * DAY]);
    expect(s.v).toEqual([10, 20.5, null]);
    expect(s.unit).toBe('[cft_i]/s');
    expect(s.provenance).toMatchObject({ source: 'usgs', licence: 'Public domain (USGS)' });
  });

  it('does not follow a next link to another origin', async () => {
    const h = harness(USGS, (u) =>
      u.pathname.endsWith('/daily/items')
        ? {
            features: [{ properties: { time: '2026-11-01', value: '1' } }],
            links: [{ rel: 'next', href: 'https://elsewhere.example/page2' }],
          }
        : undefined
    );
    await expect(
      USGS.adapter.fetch(
        { site: 'USGS-1', variable: '00060:00003', from: T0, to: T0 + DAY, step: 'day' },
        h.ctx
      )
    ).rejects.toThrow(/origin/);
    expect(h.seen).toHaveLength(1);
  });

  it('refuses a malformed variable id', async () => {
    const h = harness(USGS, answer);
    await expect(
      USGS.adapter.fetch(
        { site: 'USGS-1', variable: 'nope', from: T0, to: T0 + DAY, step: 'day' },
        h.ctx
      )
    ).rejects.toThrow(/variable/);
  });
});

describe('CoinGecko (keyless public API)', () => {
  const base = 'https://api.coingecko.com/api/v3';
  const answer = (u: URL): unknown => {
    if (u.pathname === '/api/v3/search')
      return {
        coins: [
          { id: 'synthcoin', name: 'Synthcoin', symbol: 'SYN' },
          { id: 'other', name: 'Other', symbol: 'OTH' },
        ],
      };
    if (u.pathname === '/api/v3/coins/synthcoin/market_chart')
      return {
        prices: [
          [T0 - DAY, 1],
          [T0, 100],
          [T0 + DAY, 110.5],
          [T0 + 2 * DAY, 99],
        ],
      };
    return undefined;
  };

  it('searches coins by name or ticker', async () => {
    const h = harness(COINGECKO, answer);
    expect(await COINGECKO.adapter.search('syn', h.ctx)).toEqual([
      { id: 'synthcoin', name: 'Synthcoin (SYN)' },
      { id: 'other', name: 'Other (OTH)' },
    ]);
    expect(h.seen[0]).toBe(`${base}/search?query=syn`);
  });

  it('offers the price in a few currencies, without a request', async () => {
    const h = harness(COINGECKO, answer);
    const vars = await COINGECKO.adapter.series('synthcoin', h.ctx);
    expect(vars.map((v) => v.id)).toEqual(['aud', 'usd', 'eur', 'gbp']);
    expect(vars[0]).toEqual({ id: 'aud', name: 'Price in AUD', unit: 'AUD' });
    expect(h.seen).toEqual([]);
  });

  it('fetches daily prices in the range, asking for enough days back from now', async () => {
    const h = harness(COINGECKO, answer);
    const s = await COINGECKO.adapter.fetch(
      { site: 'synthcoin', variable: 'aud', from: T0, to: T0 + DAY, step: 'day' },
      h.ctx
    );
    // now is 2026-11-10, so 2026-11-01 is 9 days back; one more for the edge.
    expect(h.seen[0]).toBe(
      `${base}/coins/synthcoin/market_chart?vs_currency=aud&days=10&interval=daily`
    );
    expect(s.t).toEqual([T0, T0 + DAY]);
    expect(s.v).toEqual([100, 110.5]);
    expect(s.unit).toBe('AUD');
    expect(s.provenance.attribution).toMatch(/CoinGecko/);
  });

  it('refuses a range older than the keyless API serves, without asking', async () => {
    const h = harness(COINGECKO, answer);
    await expect(
      COINGECKO.adapter.fetch(
        { site: 'synthcoin', variable: 'aud', from: T0 - 400 * DAY, to: T0, step: 'day' },
        h.ctx
      )
    ).rejects.toThrow(/365 days/);
    await expect(
      COINGECKO.adapter.fetch(
        { site: 'synthcoin', variable: 'xxx', from: T0, to: T0 + DAY, step: 'day' },
        h.ctx
      )
    ).rejects.toThrow(/currency/);
    expect(h.seen).toEqual([]);
  });
});

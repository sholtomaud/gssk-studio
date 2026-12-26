/**
 * Searching a data source near a location (issue #53): a query such as
 * "51.75, -1.25 within 10 km" finds the nearest sites, with what each
 * measures. Responses are synthetic, in the shape each API was seen to answer.
 */
import { describe, expect, it } from 'vitest';
import { distanceKm, nearest, parsePlace, placeQuery } from '../../src/data/place.ts';
import { sourceById } from '../../src/data/registry.ts';
import type { AdapterContext } from '../../src/data/types.ts';

function context(answer: (u: URL) => unknown) {
  const seen: URL[] = [];
  const ctx: AdapterContext = {
    get: async (url) => {
      const u = new URL(url);
      seen.push(u);
      const text = JSON.stringify(answer(u));
      return { text, status: 200, url, sha256: 'ab', retrievedAt: '2026-12-26T00:00:00.000Z' };
    },
  };
  return { ctx, seen };
}

describe('a place as a search', () => {
  it('reads latitude, longitude and an optional distance', () => {
    expect(parsePlace('51.75, -1.25')).toEqual({ lat: 51.75, lon: -1.25, km: 10 });
    expect(parsePlace(' 51.75,-1.25 within 25 km ')).toEqual({ lat: 51.75, lon: -1.25, km: 25 });
    const p = { lat: -27.5, lon: 153, km: 5 };
    expect(parsePlace(placeQuery(p))).toEqual(p);
  });

  it('leaves words, codes and impossible places as text', () => {
    for (const q of [
      'Iffley Lock',
      '1501TH',
      '51.75',
      '91, 0',
      '0, 181',
      '1,2,3',
      '1, 2 within 0 km',
    ])
      expect(parsePlace(q), q).toBeUndefined();
  });

  it('limits the distance to 100 km', () => {
    expect(parsePlace('1, 2 within 5000 km')?.km).toBe(100);
  });

  it('measures great-circle distance', () => {
    expect(distanceKm({ lat: 0, lon: 0 }, { lat: 0, lon: 1 })).toBeCloseTo(111.19, 1);
  });

  it('orders sites by distance, and drops those outside it or nowhere', () => {
    const at = (id: string, lon?: number) => ({
      id,
      name: id,
      ...(lon === undefined ? {} : { lat: 0, lon }),
    });
    const sites = [at('far', 1), at('b', 0.05), at('nowhere'), at('a', -0.01)];
    expect(nearest(sites, { lat: 0, lon: 0, km: 10 }).map((x) => x.id)).toEqual(['a', 'b']);
  });
});

describe('sources that can search near a place', () => {
  it('are the two with stations, and say so', () => {
    expect(
      ['local-server', 'uk-ea', 'usgs', 'coingecko'].filter((id) => sourceById(id)!.searchesNear)
    ).toEqual(['uk-ea', 'usgs']);
  });

  it('the Environment Agency: nearest first, with what each station measures', async () => {
    const { ctx, seen } = context(() => ({
      items: [
        {
          stationReference: 'S2',
          label: 'Synthetic Lock',
          lat: 51.8,
          long: -1.25,
          measures: [{ parameterName: 'Water Level' }, { parameterName: 'Water Level' }],
        },
        {
          stationReference: 'S1',
          label: 'Rainfall station',
          lat: 51.751,
          long: -1.25,
          measures: [{ parameterName: 'Rainfall' }],
        },
      ],
    }));
    const sites = await sourceById('uk-ea')!.adapter.search('51.75, -1.25 within 10 km', ctx);
    expect(sites.map((x) => [x.id, x.offers])).toEqual([
      ['S1', ['Rainfall']],
      ['S2', ['Water Level']],
    ]);
    const q = seen[0]!.searchParams;
    expect([q.get('lat'), q.get('long'), q.get('dist')]).toEqual(['51.75', '-1.25', '10']);
    expect(q.has('search')).toBe(false);
  });

  it('USGS: sites with daily series it can read, then their names', async () => {
    const daily = (site: string, lon: number, name: string, unit: string) => ({
      properties: {
        monitoring_location_id: site,
        parameter_name: name,
        unit_of_measure: unit,
        computation_period_identifier: 'Daily',
      },
      geometry: { coordinates: [lon, 39] },
    });
    const { ctx, seen } = context((u) =>
      u.pathname.includes('time-series-metadata')
        ? {
            features: [
              daily('USGS-2', -77.05, 'Gage height', 'ft'),
              daily('USGS-1', -77.01, 'Discharge', 'ft^3/s'),
              daily('USGS-1', -77.01, 'Turbidity', '_FNU'),
              daily('USGS-3', -77.0, 'Turbidity', '_FNU'),
            ],
          }
        : {
            features: [
              { id: 'USGS-1', properties: { monitoring_location_name: 'SYNTHETIC CREEK' } },
            ],
          }
    );
    const sites = await sourceById('usgs')!.adapter.search('39, -77 within 10 km', ctx);
    expect(sites.map((x) => [x.id, x.name, x.offers])).toEqual([
      ['USGS-1', 'SYNTHETIC CREEK', ['Discharge']],
      ['USGS-2', 'USGS-2', ['Gage height']],
    ]);
    const box = seen[0]!.searchParams.get('bbox')!.split(',').map(Number);
    expect(box[0]).toBeLessThan(-77.1);
    expect(box[3]).toBeGreaterThan(39.08);
    expect(seen[1]!.searchParams.get('id')).toBe('USGS-1,USGS-2');
  });

  it('USGS: nothing near asks for no names', async () => {
    const { ctx, seen } = context(() => ({ features: [] }));
    expect(await sourceById('usgs')!.adapter.search('0, 0', ctx)).toEqual([]);
    expect(seen).toHaveLength(1);
  });
});

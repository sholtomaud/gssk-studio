/**
 * USGS Water Data APIs (OGC API, United States): daily values such as
 * discharge, gauge height and precipitation (issue #55, ADR 0040). Public
 * domain; no key needed for light use (a free api.data.gov key raises the
 * limit). It answers browsers (`Access-Control-Allow-Origin: *`, checked
 * December 2026). Docs: https://api.waterdata.usgs.gov
 */
import { originAllowed } from '../origins.ts';
import { boundingBox, nearest, parsePlace, type Place } from '../place.ts';
import { checkSeries, inRange, resample } from '../series.ts';
import type {
  Adapter,
  AdapterContext,
  GatedResponse,
  Site,
  SourceDescriptor,
  Variable,
} from '../types.ts';
import { arrayOf, getJson, isNum, isStr, isoDate, provenanceOf, toNum } from './shared.ts';

const ORIGIN = 'https://api.waterdata.usgs.gov';
const BASE = `${ORIGIN}/ogcapi/v1/collections`;
const DAY = 86_400_000;
/** Pages of daily values one fetch may follow. */
const MAX_PAGES = 5;

/** USGS units of measure, as UCUM. A series in any other unit is not offered. */
const UNITS: Record<string, string> = {
  'ft^3/s': '[cft_i]/s',
  ft: '[ft_i]',
  in: '[in_i]',
  'mg/l': 'mg/L',
  'm3/s': 'm3/s',
  m: 'm',
  mm: 'mm',
};

const props = (x: unknown) =>
  ((x as Record<string, unknown> | null)?.properties ?? {}) as Record<string, unknown>;

/** A feature's place, as a site's coordinates. */
function coordinates(f: unknown): { lat?: number; lon?: number } {
  const c = ((f as Record<string, unknown>).geometry as { coordinates?: unknown } | undefined)
    ?.coordinates;
  return Array.isArray(c) && isNum(c[0]) && isNum(c[1]) ? { lat: c[1], lon: c[0] } : {};
}

/**
 * The nearest locations with a daily series this studio can read. Most USGS
 * locations are wells and old sites with none, so the series are searched, not
 * the locations; a second request reads the names of the nearest.
 */
async function searchNear(place: Place, ctx: AdapterContext): Promise<Site[]> {
  const near = `within ${place.km} km of ${place.lat}, ${place.lon}`;
  const { body } = await getJson(
    ctx,
    `${BASE}/time-series-metadata/items?bbox=${boundingBox(place)}` +
      '&computation_period_identifier=Daily&limit=1000&f=json',
    `Find USGS daily series ${near}`
  );
  const found = new Map<string, Site & { offers: string[] }>();
  for (const f of arrayOf(body, 'features')) {
    const p = props(f);
    const id = p.monitoring_location_id;
    if (!isStr(id) || !isStr(p.unit_of_measure) || !UNITS[p.unit_of_measure]) continue;
    const site = found.get(id) ?? { id, name: id, ...coordinates(f), offers: [] };
    if (isStr(p.parameter_name) && !site.offers.includes(p.parameter_name))
      site.offers.push(p.parameter_name);
    found.set(id, site);
  }
  const sites = nearest([...found.values()], place).slice(0, 50);
  if (!sites.length) return [];
  const names = await getJson(
    ctx,
    `${BASE}/monitoring-locations/items?id=${sites.map((x) => encodeURIComponent(x.id)).join(',')}` +
      '&limit=50&properties=monitoring_location_name&f=json',
    `Read the names of the USGS locations ${near}`
  );
  const nameOf = new Map(
    arrayOf(names.body, 'features').map((f) => [
      (f as Record<string, unknown>).id,
      props(f).monitoring_location_name,
    ])
  );
  return sites.map((x) => {
    const name = nameOf.get(x.id);
    return isStr(name) ? { ...x, name } : x;
  });
}

const adapter: Adapter = {
  async search(query, ctx) {
    const place = parsePlace(query);
    if (place) return searchNear(place, ctx);
    const url =
      `${BASE}/monitoring-locations/items?q=${encodeURIComponent(query)}` +
      '&limit=50&properties=monitoring_location_name&f=json';
    const { body } = await getJson(ctx, url, `Search USGS monitoring locations for “${query}”`);
    return arrayOf(body, 'features').flatMap((f): Site[] => {
      const o = f as Record<string, unknown>;
      const name = props(f).monitoring_location_name;
      if (!isStr(o.id) || !isStr(name)) return [];
      return [{ id: o.id, name, ...coordinates(f) }];
    });
  },

  async series(site, ctx) {
    const url =
      `${BASE}/time-series-metadata/items?monitoring_location_id=${encodeURIComponent(site)}` +
      '&computation_period_identifier=Daily&limit=200&f=json';
    const { body } = await getJson(ctx, url, `List the daily series at ${site}`);
    const seen = new Set<string>();
    return arrayOf(body, 'features').flatMap((f): Variable[] => {
      const p = props(f);
      if (p.computation_period_identifier !== 'Daily') return [];
      if (!isStr(p.parameter_code) || !isStr(p.statistic_id)) return [];
      const unit = isStr(p.unit_of_measure) ? UNITS[p.unit_of_measure] : undefined;
      const id = `${p.parameter_code}:${p.statistic_id}`;
      if (!unit || seen.has(id)) return [];
      seen.add(id);
      const what = isStr(p.parameter_name) ? p.parameter_name : p.parameter_code;
      const how = isStr(p.computation_identifier)
        ? ` ${p.computation_identifier.toLowerCase()}`
        : '';
      return [{ id, name: `${what}, daily${how}`, unit }];
    });
  },

  async fetch(req, ctx) {
    const m = /^(\d{5}):(\d{5})$/.exec(req.variable);
    if (!m) throw new Error(`"${req.variable}" is not a USGS variable (parameter:statistic).`);
    let url: string | undefined =
      `${BASE}/daily/items?monitoring_location_id=${encodeURIComponent(req.site)}` +
      `&parameter_code=${m[1]}&statistic_id=${m[2]}` +
      `&time=${encodeURIComponent(`${isoDate(req.from)}/${isoDate(req.to + DAY - 1)}`)}` +
      '&limit=10000&f=json';
    const responses: GatedResponse[] = [];
    const points: [number, number | null][] = [];
    let unit: string | undefined;
    for (let page = 0; url && page < MAX_PAGES; page++) {
      if (!originAllowed(url, USGS.origins))
        throw new Error(
          `USGS pointed to the next page on another origin (${new URL(url).origin}).`
        );
      const got: { body: unknown; res: GatedResponse } = await getJson(
        ctx,
        url,
        `Fetch ${req.variable} at ${req.site}${page ? `, page ${page + 1}` : ''}`
      );
      responses.push(got.res);
      for (const f of arrayOf(got.body, 'features')) {
        const p = props(f);
        const t = isStr(p.time) ? Date.parse(`${p.time.slice(0, 10)}T00:00:00Z`) : Number.NaN;
        if (Number.isFinite(t)) points.push([t, toNum(p.value)]);
        if (!unit && isStr(p.unit_of_measure)) unit = UNITS[p.unit_of_measure];
      }
      const next = arrayOf(got.body, 'links').find(
        (l) => (l as Record<string, unknown>).rel === 'next'
      ) as { href?: unknown } | undefined;
      url = isStr(next?.href) ? next.href : undefined;
    }
    if (!responses.length) throw new Error('No data was fetched.');
    const raw = inRange(points, req.from, req.to);
    const how = m[2] === '00006' ? 'sum' : 'mean';
    const s = checkSeries({ ...resample(raw.t, raw.v, req.step, how), unit: unit ?? '[cft_i]/s' });
    return { ...s, provenance: provenanceOf(USGS, responses) };
  },
};

export const USGS: SourceDescriptor = {
  id: 'usgs',
  name: 'USGS Water Data (United States)',
  publisher: 'U.S. Geological Survey',
  licence: {
    name: 'Public domain (USGS)',
    url: 'https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits',
    attribution: 'Data from the U.S. Geological Survey Water Data APIs.',
  },
  terms:
    'Public domain. Without a key, requests are limited per hour from one address; recent values are provisional and may be revised.',
  origins: [ORIGIN],
  needsKey: false,
  searchesNear: true,
  quantities: [
    { name: 'Discharge, daily mean', carrier: 'water', unit: '[cft_i]/s' },
    { name: 'Gauge height, daily mean', carrier: 'water', unit: '[ft_i]' },
    { name: 'Precipitation, daily sum', carrier: 'rainfall', unit: '[in_i]' },
  ],
  about: 'Daily discharge, gauge height and precipitation at USGS monitoring locations.',
  adapter,
};

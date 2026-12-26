/**
 * The Environment Agency's real-time flood-monitoring API (England): river
 * levels and flows and rainfall, every 15 minutes, for about the last month
 * (issue #55, ADR 0040). Open Government Licence v3.0; no key. It answers
 * browsers (`Access-Control-Allow-Origin: *`, checked December 2026).
 * Docs: https://environment.data.gov.uk/flood-monitoring/doc/reference
 */
import { nearest, parsePlace } from '../place.ts';
import { checkSeries, inRange, resample } from '../series.ts';
import type { Adapter, Site, SourceDescriptor, Variable } from '../types.ts';
import { arrayOf, getJson, isNum, isStr, isoDate, provenanceOf, toNum } from './shared.ts';

const ORIGIN = 'https://environment.data.gov.uk';
const BASE = `${ORIGIN}/flood-monitoring`;
const DAY = 86_400_000;

/** The unit a measure's notation ends with, as UCUM (heights above a datum are metres). */
const UNITS: Record<string, string> = {
  m3_s: 'm3/s',
  l_s: 'L/s',
  mm: 'mm',
  m: 'm',
  mAOD: 'm',
  mASD: 'm',
  mBDAT: 'm',
};

const unitOf = (notation: string): string | undefined => UNITS[notation.split('-').at(-1) ?? ''];

const adapter: Adapter = {
  async search(query, ctx) {
    const place = parsePlace(query);
    const url = place
      ? `${BASE}/id/stations?lat=${place.lat}&long=${place.lon}&dist=${place.km}&_limit=1000`
      : `${BASE}/id/stations?search=${encodeURIComponent(query)}&_limit=50`;
    const { body } = await getJson(ctx, url, `Search Environment Agency stations for “${query}”`);
    const sites = arrayOf(body, 'items').flatMap((x): Site[] => {
      const o = x as Record<string, unknown>;
      const label = Array.isArray(o.label) ? o.label[0] : o.label;
      if (!isStr(o.stationReference) || !isStr(label)) return [];
      const site: Site = { id: o.stationReference, name: label };
      if (isNum(o.lat) && isNum(o.long)) {
        site.lat = o.lat;
        site.lon = o.long;
      }
      const offers = arrayOf(o, 'measures')
        .map((m) => (m as Record<string, unknown> | null)?.parameterName)
        .filter(isStr);
      if (offers.length) site.offers = [...new Set(offers)];
      return [site];
    });
    return place ? nearest(sites, place) : sites;
  },

  async series(site, ctx) {
    const url = `${BASE}/id/stations/${encodeURIComponent(site)}/measures`;
    const { body } = await getJson(ctx, url, `List the measures at station ${site}`);
    return arrayOf(body, 'items').flatMap((x): Variable[] => {
      const o = x as Record<string, unknown>;
      if (!isStr(o.notation)) return [];
      const unit = unitOf(o.notation);
      if (!unit) return [];
      const what = isStr(o.parameterName) ? o.parameterName : o.notation;
      const qual = isStr(o.qualifier) ? ` (${o.qualifier})` : '';
      const every = isNum(o.period) ? `, every ${Math.round(o.period / 60)} min` : '';
      return [{ id: o.notation, name: `${what}${qual}${every}`, unit }];
    });
  },

  async fetch(req, ctx) {
    const unit = unitOf(req.variable);
    if (!unit)
      throw new Error(
        `The unit of measure ${req.variable} (${req.variable.split('-').at(-1)}) cannot be read.`
      );
    // startdate and enddate are whole days, enddate inclusive; trimmed to the range below.
    const url =
      `${BASE}/id/measures/${encodeURIComponent(req.variable)}/readings` +
      `?startdate=${isoDate(req.from)}&enddate=${isoDate(req.to + DAY - 1)}&_sorted&_limit=10000`;
    const { body, res } = await getJson(ctx, url, `Fetch ${req.variable}`);
    const points = arrayOf(body, 'items').flatMap((x): [number, number | null][] => {
      const o = x as Record<string, unknown>;
      const t = isStr(o.dateTime) ? Date.parse(o.dateTime) : Number.NaN;
      return Number.isFinite(t) ? [[t, toNum(o.value)]] : [];
    });
    const raw = inRange(points, req.from, req.to);
    const how = req.variable.includes('-rainfall-') ? 'sum' : 'mean';
    const s = checkSeries({ ...resample(raw.t, raw.v, req.step, how), unit });
    return { ...s, provenance: provenanceOf(UK_EA, [res]) };
  },
};

export const UK_EA: SourceDescriptor = {
  id: 'uk-ea',
  name: 'Environment Agency flood monitoring (England)',
  publisher: 'Environment Agency',
  licence: {
    name: 'Open Government Licence v3.0',
    url: 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/',
    attribution:
      'This uses Environment Agency flood and river level data from the real-time data API (Beta). © Crown copyright.',
  },
  terms:
    'Open data, no registration. Readings cover about the last four weeks. The agency asks clients not to crawl every station; fetch what a model uses.',
  origins: [ORIGIN],
  needsKey: false,
  searchesNear: true,
  quantities: [
    { name: 'River flow', carrier: 'water', unit: 'm3/s' },
    { name: 'River level', carrier: 'water', unit: 'm' },
    { name: 'Rainfall', carrier: 'rainfall', unit: 'mm' },
  ],
  about:
    'River levels and flows and rainfall across England, every 15 minutes, for the last month.',
  adapter,
};

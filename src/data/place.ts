/**
 * Searching near a location (issue #53). A source's search takes text; a text
 * of the form "51.75, -1.25 within 10 km" is a place, which sources with
 * `searchesNear` answer with their nearest sites. The same words work in the
 * inspector's site search and for the assistant. Pure.
 */
import type { Site } from './types.ts';

export interface Place {
  lat: number;
  lon: number;
  /** How far around it to look. */
  km: number;
}

export const DEFAULT_KM = 10;
export const MAX_KM = 100;
const EARTH_KM = 6371.0088;
const RAD = Math.PI / 180;

const PLACE =
  /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)(?:\s+within\s+(\d+(?:\.\d+)?)\s*km)?\s*$/i;

/** The place a search names, or undefined when it is words or a code. */
export function parsePlace(query: string): Place | undefined {
  const m = PLACE.exec(query);
  if (!m) return undefined;
  const lat = Number(m[1]);
  const lon = Number(m[2]);
  const km = m[3] === undefined ? DEFAULT_KM : Number(m[3]);
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180 || !(km > 0)) return undefined;
  return { lat, lon, km: Math.min(km, MAX_KM) };
}

export function placeQuery(p: Place): string {
  return `${p.lat}, ${p.lon} within ${p.km} km`;
}

/** Great-circle distance (haversine). */
export function distanceKm(
  a: { lat: number; lon: number },
  b: { lat: number; lon: number }
): number {
  const h =
    Math.sin(((b.lat - a.lat) * RAD) / 2) ** 2 +
    Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(((b.lon - a.lon) * RAD) / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** The sites within the place's distance, nearest first. One with no coordinates is left out. */
export function nearest(sites: readonly Site[], p: Place): Site[] {
  return sites
    .flatMap((site) =>
      site.lat === undefined || site.lon === undefined
        ? []
        : [{ site, d: distanceKm(p, { lat: site.lat, lon: site.lon }) }]
    )
    .filter((x) => x.d <= p.km)
    .sort((a, b) => a.d - b.d)
    .map((x) => x.site);
}

/** A box around the place as west,south,east,north, for an API that takes a `bbox`. */
export function boundingBox(p: Place): string {
  const dLat = p.km / 111;
  const dLon = Math.min(180, dLat / Math.max(0.01, Math.cos(p.lat * RAD)));
  const clip = (x: number, limit: number) => Math.max(-limit, Math.min(limit, x)).toFixed(5);
  return [
    clip(p.lon - dLon, 180),
    clip(p.lat - dLat, 90),
    clip(p.lon + dLon, 180),
    clip(p.lat + dLat, 90),
  ].join(',');
}

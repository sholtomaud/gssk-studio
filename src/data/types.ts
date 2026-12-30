/**
 * The data-source registry's types (issue #50, ADR 0040). A source is a
 * descriptor (who publishes it, under what licence, which origins it calls,
 * what it measures) and an adapter that turns its API into typed, unit-tagged
 * series. Adapters never call `fetch`: every request goes through the data
 * egress gate (`egress.ts`), handed to them as `ctx.get`.
 */

/** A quantity a source offers: a carrier and its UCUM unit (SPEC §5.5). */
export interface Quantity {
  /** What it is, in words: "River discharge", "Rainfall", "Storage". */
  name: string;
  /** The carrier it measures, by name: water, rainfall, money… */
  carrier: string;
  /** A UCUM code: `m3/s`, `mm/d`, `%`, `ML`, `AUD`. */
  unit: string;
}

export interface Licence {
  name: string;
  url?: string;
  /** The attribution text to show beside data from this source. */
  attribution: string;
}

export interface SourceDescriptor {
  /** Stable id, kebab-case. Stored in bindings, so never renamed. */
  id: string;
  name: string;
  publisher: string;
  licence: Licence;
  /** Terms of use and rate limits, in words. */
  terms: string;
  /** Every origin the adapter may call. Each must be in the build's CSP (ADR 0040). */
  origins: readonly string[];
  /** Whether the source needs an API key: exactly when `key.required` (issue #51). */
  needsKey: boolean;
  /** Whether a search may be a location: "51.75, -1.25 within 10 km" (`place.ts`). */
  searchesNear?: boolean;
  /** How a key or token is sent, when the source takes one (issue #51). */
  key?: KeySpec;
  quantities: readonly Quantity[];
  /** A sentence on what it is for, shown on Settings. */
  about: string;
  adapter: Adapter;
}

/**
 * How the data gate attaches a source's key (held for the page only, ADR 0031):
 * in a request header or a query parameter, only to the source's own origins.
 */
export interface KeySpec {
  in: 'header' | 'query';
  /** The header or query parameter's name. */
  name: string;
  /** Put before the key, such as `Bearer `. */
  prefix?: string;
  /** What to call it on Settings: "API key", "Access token". */
  label: string;
  /** Whether a request may go without it. */
  required: boolean;
}

/** A place or ticker a source has series for. */
export interface Site {
  id: string;
  name: string;
  lat?: number;
  lon?: number;
  /** What it measures, in the source's words, where a search says. */
  offers?: string[];
}

/** One series a site offers. */
export interface Variable {
  id: string;
  name: string;
  unit: string;
}

/** How finely to fetch: as recorded, or aggregated by the source. */
export const STEPS = ['raw', 'hour', 'day', 'month'] as const;
export type Step = (typeof STEPS)[number];

export interface SeriesRequest {
  site: string;
  variable: string;
  /** Epoch milliseconds, UTC. */
  from: number;
  to: number;
  step: Step;
}

/** Where a fetched series came from (NFR-HON-001). */
export interface DataProvenance {
  source: string;
  /** The URL fetched, with any key or credential removed. */
  url: string;
  retrievedAt: string;
  licence: string;
  attribution: string;
  /** SHA-256 of the response body, exactly as received. */
  sha256: string;
}

export interface Series {
  /** Epoch milliseconds, UTC, ascending. */
  t: number[];
  /** A value per time; null for a gap the source reports. */
  v: (number | null)[];
  unit: string;
  provenance: DataProvenance;
}

/** A response that came through the data gate. */
export interface GatedResponse {
  text: string;
  status: number;
  /** The URL fetched, redacted. */
  url: string;
  sha256: string;
  retrievedAt: string;
}

export interface AdapterContext {
  /** A GET through the data egress gate: allow-list, consent, log. */
  get: (url: string, purpose: string) => Promise<GatedResponse>;
  /** For a source whose address the person sets (the local server). */
  base?: string;
  /** The clock, in epoch milliseconds; tests fix it. */
  now?: () => number;
}

export interface Adapter {
  search(query: string, ctx: AdapterContext): Promise<Site[]>;
  series(site: string, ctx: AdapterContext): Promise<Variable[]>;
  fetch(req: SeriesRequest, ctx: AdapterContext): Promise<Series>;
}

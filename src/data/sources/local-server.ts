/**
 * A data server on this machine (ADR 0040): the person's own data, served on
 * localhost with a small JSON protocol, so nothing leaves the computer. It is
 * also the source the app's privacy tests use, since localhost is already in
 * the CSP. The protocol, relative to the address set on Settings:
 *
 * - `GET /search?q=…` → `{ "sites": [{ "id", "name", "lat"?, "lon"? }] }`
 * - `GET /sites/{site}/variables` → `{ "variables": [{ "id", "name", "unit" }] }`
 * - `GET /sites/{site}/variables/{variable}?from=&to=&step=` →
 *   `{ "t": [epoch ms…], "v": [number | null…], "unit": "<UCUM>" }`
 *
 * The server must allow this page's origin (CORS), and the `Authorization`
 * header too if it takes an access token.
 */
import { originAllowed } from '../origins.ts';
import { checkSeries } from '../series.ts';
import type { Adapter, AdapterContext, Site, SourceDescriptor, Variable } from '../types.ts';

export const LOCAL_ORIGINS = ['http://localhost:*', 'http://127.0.0.1:*'] as const;
export const LOCAL_DEFAULT_BASE = 'http://localhost:8765';

function base(ctx: AdapterContext): string {
  const b = (ctx.base ?? LOCAL_DEFAULT_BASE).replace(/\/+$/, '');
  if (!originAllowed(b, LOCAL_ORIGINS))
    throw new Error(`The local data server must be on this machine (localhost), not ${b}.`);
  return b;
}

async function json(ctx: AdapterContext, url: string, purpose: string): Promise<unknown> {
  const res = await ctx.get(url, purpose);
  try {
    return JSON.parse(res.text) as unknown;
  } catch {
    throw new Error(`${url} did not answer with JSON.`);
  }
}

const str = (x: unknown): x is string => typeof x === 'string' && x !== '';
const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

const adapter: Adapter = {
  async search(query, ctx) {
    const url = `${base(ctx)}/search?q=${encodeURIComponent(query)}`;
    const body = (await json(ctx, url, `Search the local data server for “${query}”`)) as {
      sites?: unknown;
    } | null;
    if (!Array.isArray(body?.sites)) throw new Error('The local data server sent no sites list.');
    return body.sites.flatMap((s: unknown): Site[] => {
      const o = s as Record<string, unknown>;
      if (!o || !str(o.id) || !str(o.name)) return [];
      const site: Site = { id: o.id, name: o.name };
      if (num(o.lat) && num(o.lon)) {
        site.lat = o.lat;
        site.lon = o.lon;
      }
      return [site];
    });
  },
  async series(site, ctx) {
    const url = `${base(ctx)}/sites/${encodeURIComponent(site)}/variables`;
    const body = (await json(ctx, url, `List the series at ${site}`)) as {
      variables?: unknown;
    } | null;
    if (!Array.isArray(body?.variables))
      throw new Error('The local data server sent no variables list.');
    return body.variables.flatMap((v: unknown): Variable[] => {
      const o = v as Record<string, unknown>;
      return o && str(o.id) && str(o.name) && str(o.unit)
        ? [{ id: o.id, name: o.name, unit: o.unit }]
        : [];
    });
  },
  async fetch(req, ctx) {
    const url =
      `${base(ctx)}/sites/${encodeURIComponent(req.site)}/variables/` +
      `${encodeURIComponent(req.variable)}?from=${req.from}&to=${req.to}&step=${req.step}`;
    const res = await ctx.get(url, `Fetch ${req.variable} at ${req.site}`);
    let raw: unknown;
    try {
      raw = JSON.parse(res.text);
    } catch {
      throw new Error(`${url} did not answer with JSON.`);
    }
    const s = checkSeries(raw);
    return {
      ...s,
      provenance: {
        source: LOCAL_SERVER.id,
        url: res.url,
        retrievedAt: res.retrievedAt,
        licence: LOCAL_SERVER.licence.name,
        attribution: LOCAL_SERVER.licence.attribution,
        sha256: res.sha256,
      },
    };
  },
};

export const LOCAL_SERVER: SourceDescriptor = {
  id: 'local-server',
  name: 'Local data server',
  publisher: 'You, on this computer',
  licence: {
    name: 'Your own data',
    attribution: 'Data from a server on this computer.',
  },
  terms:
    'Whatever your own data allows. Requests go only to localhost, and never leave this machine.',
  origins: LOCAL_ORIGINS,
  needsKey: false,
  // A server behind a token (issue #51): sent as `Authorization: Bearer …` when one is held.
  key: {
    in: 'header',
    name: 'authorization',
    prefix: 'Bearer ',
    label: 'Access token',
    required: false,
  },
  quantities: [{ name: 'Any series it serves', carrier: 'any', unit: 'as served' }],
  about:
    'Serve your own series from this computer with a small JSON protocol (ADR 0040), so nothing leaves the machine.',
  adapter,
};

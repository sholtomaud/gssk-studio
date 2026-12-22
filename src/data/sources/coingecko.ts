/**
 * CoinGecko's keyless public API: crypto-asset prices across exchanges
 * (issue #55, ADR 0040). No key; a small shared limit (about 5 calls a
 * minute), at most the last 365 days, and attribution required. It answers
 * browsers (`Access-Control-Allow-Origin: *`, checked December 2026).
 * Docs: https://docs.coingecko.com/docs/keyless-public-api
 */
import { checkSeries, inRange, resample } from '../series.ts';
import type { Adapter, Site, SourceDescriptor } from '../types.ts';
import { arrayOf, getJson, isNum, isStr, provenanceOf } from './shared.ts';

const ORIGIN = 'https://api.coingecko.com';
const BASE = `${ORIGIN}/api/v3`;
const DAY = 86_400_000;
const CURRENCIES = ['aud', 'usd', 'eur', 'gbp'] as const;

const adapter: Adapter = {
  async search(query, ctx) {
    const url = `${BASE}/search?query=${encodeURIComponent(query)}`;
    const { body } = await getJson(ctx, url, `Search CoinGecko for “${query}”`);
    return arrayOf(body, 'coins')
      .slice(0, 50)
      .flatMap((x): Site[] => {
        const o = x as Record<string, unknown>;
        if (!isStr(o.id) || !isStr(o.name)) return [];
        return [{ id: o.id, name: isStr(o.symbol) ? `${o.name} (${o.symbol})` : o.name }];
      });
  },

  async series() {
    return CURRENCIES.map((c) => ({
      id: c,
      name: `Price in ${c.toUpperCase()}`,
      unit: c.toUpperCase(),
    }));
  },

  async fetch(req, ctx) {
    if (!(CURRENCIES as readonly string[]).includes(req.variable))
      throw new Error(`"${req.variable}" is not a currency CoinGecko is asked for here.`);
    const now = ctx.now?.() ?? Date.now();
    const days = Math.ceil((now - req.from) / DAY) + 1;
    if (days > 365) throw new Error('The keyless CoinGecko API serves only the last 365 days.');
    const url =
      `${BASE}/coins/${encodeURIComponent(req.site)}/market_chart` +
      `?vs_currency=${req.variable}&days=${days}${req.step === 'day' ? '&interval=daily' : ''}`;
    const { body, res } = await getJson(
      ctx,
      url,
      `Fetch the price of ${req.site} in ${req.variable.toUpperCase()}`
    );
    const points = arrayOf(body, 'prices').flatMap((p): [number, number | null][] =>
      Array.isArray(p) && isNum(p[0]) ? [[p[0], isNum(p[1]) ? p[1] : null]] : []
    );
    const raw = inRange(points, req.from, req.to);
    const s = checkSeries({
      ...resample(raw.t, raw.v, req.step === 'day' ? 'raw' : req.step, 'mean'),
      unit: req.variable.toUpperCase(),
    });
    return { ...s, provenance: provenanceOf(COINGECKO, [res]) };
  },
};

export const COINGECKO: SourceDescriptor = {
  id: 'coingecko',
  name: 'CoinGecko crypto prices',
  publisher: 'CoinGecko',
  licence: {
    name: 'CoinGecko API Terms of Service',
    url: 'https://www.coingecko.com/en/api_terms',
    attribution: 'Price data by CoinGecko (coingecko.com).',
  },
  terms:
    'Keyless public API: about 5 calls a minute shared by everyone on your address, the last 365 days only, not for commercial use. Show the attribution with the data.',
  origins: [ORIGIN],
  needsKey: false,
  quantities: [
    { name: 'Price in AUD', carrier: 'money', unit: 'AUD' },
    { name: 'Price in USD', carrier: 'money', unit: 'USD' },
  ],
  about: 'Daily prices of crypto-assets across exchanges, in AUD, USD, EUR or GBP.',
  adapter,
};

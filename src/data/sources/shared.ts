/** Small helpers the source adapters share. */
import type { AdapterContext, GatedResponse, Series, SourceDescriptor } from '../types.ts';

/** GET through the gate and parse JSON, saying which URL answered otherwise. */
export async function getJson(
  ctx: AdapterContext,
  url: string,
  purpose: string
): Promise<{ body: unknown; res: GatedResponse }> {
  const res = await ctx.get(url, purpose);
  try {
    return { body: JSON.parse(res.text) as unknown, res };
  } catch {
    throw new Error(`${res.url} did not answer with JSON.`);
  }
}

export const isStr = (x: unknown): x is string => typeof x === 'string' && x !== '';
export const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

/** A number from a number or a numeric string; null otherwise. */
export function toNum(x: unknown): number | null {
  if (isNum(x)) return x;
  if (typeof x === 'string' && x.trim() !== '' && Number.isFinite(Number(x))) return Number(x);
  return null;
}

/** An array field of an object, or an empty array. */
export function arrayOf(body: unknown, key: string): unknown[] {
  const v = (body as Record<string, unknown> | null)?.[key];
  return Array.isArray(v) ? v : [];
}

/** YYYY-MM-DD of an epoch-millisecond time, in UTC. */
export const isoDate = (t: number): string => new Date(t).toISOString().slice(0, 10);

/** Provenance for a series from one or more gated responses (NFR-HON-001). */
export function provenanceOf(
  source: SourceDescriptor,
  responses: readonly GatedResponse[]
): Series['provenance'] {
  const first = responses[0]!;
  return {
    source: source.id,
    url: first.url,
    retrievedAt: first.retrievedAt,
    licence: source.licence.name,
    attribution: source.licence.attribution,
    // One response: its hash. Several pages: each page's hash, in order.
    sha256: responses.map((r) => r.sha256).join(','),
  };
}

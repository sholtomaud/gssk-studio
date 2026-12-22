/**
 * Reading billing and tariffs from a model file (issue #79): anything that is
 * not a usable billing or tariff is dropped with a note, never guessed.
 */
import type { Billing, Tariff, TariffBlock, TariffChange } from './types.ts';

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const num = (x: unknown): number | undefined =>
  typeof x === 'number' && Number.isFinite(x) ? x : undefined;
const str = (x: unknown): string | undefined => (typeof x === 'string' && x ? x : undefined);

export function parseBilling(raw: unknown): Billing | undefined {
  if (!isObj(raw)) return undefined;
  const period = num(raw.period);
  const first = num(raw.first);
  if (period === undefined || first === undefined) return undefined;
  const b: Billing = { period, first };
  const terms = num(raw.terms);
  if (terms !== undefined) b.terms = terms;
  const tariff = str(raw.tariff);
  if (tariff) b.tariff = tariff;
  return b;
}

function parseBlocks(raw: unknown): TariffBlock[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: TariffBlock[] = [];
  for (const x of raw) {
    const price = isObj(x) ? num(x.price) : undefined;
    if (price === undefined) return undefined;
    const upTo = num((x as Record<string, unknown>).up_to);
    out.push(upTo === undefined ? { price } : { up_to: upTo, price });
  }
  return out.length ? out : undefined;
}

export function parseTariffs(raw: unknown, notes: string[]): Tariff[] {
  if (!Array.isArray(raw)) return [];
  const out: Tariff[] = [];
  for (const x of raw) {
    const id = isObj(x) ? str(x.id) : undefined;
    const usage = isObj(x) ? parseBlocks(x.usage) : undefined;
    if (!isObj(x) || !id || !usage) {
      notes.push('A tariff without an id or a usage price was dropped.');
      continue;
    }
    const t: Tariff = { id, label: str(x.label) ?? id, usage };
    for (const k of ['seller', 'currency', 'fixed_per', 'source'] as const) {
      const v = str(x[k]);
      if (v) t[k] = v;
    }
    const fixed = num(x.fixed);
    if (fixed !== undefined) t.fixed = fixed;
    if (x.example === true) t.example = true;
    if (Array.isArray(x.changes)) {
      const changes: TariffChange[] = [];
      for (const c of x.changes) {
        const from = isObj(c) ? num(c.from) : undefined;
        const u = isObj(c) ? parseBlocks(c.usage) : undefined;
        if (from === undefined || !u) {
          notes.push(
            `A price change in tariff “${id}” without a date or a usage price was dropped.`
          );
          continue;
        }
        const f = num((c as Record<string, unknown>).fixed);
        changes.push({ from, usage: u, ...(f !== undefined ? { fixed: f } : {}) });
      }
      if (changes.length) t.changes = changes;
    }
    out.push(t);
  }
  return out;
}

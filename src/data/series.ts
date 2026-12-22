/**
 * Checks a series a source returned before anything uses it: times ascending,
 * one value per time, each a finite number or a gap, and a unit the app can
 * read (SPEC §5.5). A source that answers otherwise is refused with the reason.
 */
import { isCurrency } from '../model/carriers.ts';
import { parseUnit } from '../model/units.ts';
import type { Step } from './types.ts';

export interface CheckedSeries {
  t: number[];
  v: (number | null)[];
  unit: string;
}

export function checkSeries(raw: unknown): CheckedSeries {
  const r = raw as { t?: unknown; v?: unknown; unit?: unknown } | null;
  if (!r || !Array.isArray(r.t) || !Array.isArray(r.v) || typeof r.unit !== 'string')
    throw new Error('A series needs t, v and unit.');
  const t = r.t as unknown[];
  const v = r.v as unknown[];
  if (t.length !== v.length) throw new Error('A series needs t and v of the same length.');
  for (let i = 0; i < t.length; i++) {
    const ti = t[i];
    if (typeof ti !== 'number' || !Number.isFinite(ti))
      throw new Error(`Time ${i} is not a number.`);
    if (i > 0 && ti <= (t[i - 1] as number)) throw new Error('Times must be ascending.');
    const vi = v[i];
    if (vi !== null && (typeof vi !== 'number' || !Number.isFinite(vi)))
      throw new Error(`Value ${i} is not a number or a gap.`);
  }
  // A price is in a currency (ISO 4217), which is not a UCUM unit (SPEC §5.5).
  const unit = parseUnit(r.unit);
  if (!unit.ok && !isCurrency(r.unit))
    throw new Error(`The unit "${r.unit}" cannot be read: ${unit.error}.`);
  return { t: t as number[], v: v as (number | null)[], unit: r.unit };
}

/** The start of the UTC bucket a time falls in. */
function bucket(t: number, step: Exclude<Step, 'raw'>): number {
  const d = new Date(t);
  if (step === 'month') return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
  const size = step === 'day' ? 86_400_000 : 3_600_000;
  return Math.floor(t / size) * size;
}

/**
 * A series at a coarser step (UTC hours, days or calendar months): the mean of
 * each bucket's values for levels, flows and prices, or their sum for totals
 * such as rainfall. Gaps are left out; a bucket with only gaps is a gap.
 */
export function resample(
  t: readonly number[],
  v: readonly (number | null)[],
  step: Step,
  how: 'mean' | 'sum'
): { t: number[]; v: (number | null)[] } {
  if (step === 'raw') return { t: [...t], v: [...v] };
  const out = { t: [] as number[], v: [] as (number | null)[] };
  let key = Number.NaN;
  let sum = 0;
  let n = 0;
  const flush = () => {
    if (Number.isNaN(key)) return;
    out.t.push(key);
    out.v.push(n === 0 ? null : how === 'sum' ? sum : sum / n);
  };
  for (let i = 0; i < t.length; i++) {
    const k = bucket(t[i]!, step);
    if (k !== key) {
      flush();
      key = k;
      sum = 0;
      n = 0;
    }
    const x = v[i];
    if (x !== null && x !== undefined) {
      sum += x;
      n++;
    }
  }
  flush();
  return out;
}

/** Sorts points by time, keeps the first of any repeated time, and keeps those in [from, to]. */
export function inRange(
  points: readonly [number, number | null][],
  from: number,
  to: number
): { t: number[]; v: (number | null)[] } {
  const sorted = points
    .filter(([t]) => Number.isFinite(t) && t >= from && t <= to)
    .sort((a, b) => a[0] - b[0]);
  const out = { t: [] as number[], v: [] as (number | null)[] };
  for (const [t, v] of sorted) {
    if (out.t.at(-1) === t) continue;
    out.t.push(t);
    out.v.push(v);
  }
  return out;
}

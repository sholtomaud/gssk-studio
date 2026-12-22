/**
 * Checks a series a source returned before anything uses it: times ascending,
 * one value per time, each a finite number or a gap, and a unit the app can
 * read (SPEC §5.5). A source that answers otherwise is refused with the reason.
 */
import { parseUnit } from '../model/units.ts';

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
  const unit = parseUnit(r.unit);
  if (!unit.ok) throw new Error(`The unit "${r.unit}" cannot be read: ${unit.error}.`);
  return { t: t as number[], v: v as (number | null)[], unit: r.unit };
}

/**
 * Observations from a downloaded SDMX-CSV file (issue #32, ADR 0028): what
 * the ABS Data Explorer's "CSV" download and the ABS Data API
 * (`application/vnd.sdmx.data+csv`, with or without `labels=both`) return,
 * and what other SDMX publishers (Eurostat, OECD, IMF) export. No network:
 * the person downloads the file and imports it like any CSV.
 *
 * One row per observation. TIME_PERIOD and OBS_VALUE are the time and the
 * value; DATAFLOW (SDMX-CSV 1) or STRUCTURE, STRUCTURE_ID and ACTION
 * (SDMX-CSV 2) name the dataset; known attributes (unit, multiplier, status…)
 * describe a value; every other column is a dimension, and each distinct
 * combination of dimensions is one series. With labels, a heading reads
 * "FREQ: Frequency" and a cell "Q: Quarterly".
 */
import { uniqueId } from '../model/ids.ts';
import type { ObservationSeries, StudioModel } from '../model/types.ts';
import { parseCsv } from './csv.ts';
import { guessTarget, ObservationFormatError } from './observations.ts';

/** Columns that name the dataset, not a series. */
const STRUCTURE = new Set(['DATAFLOW', 'STRUCTURE', 'STRUCTURE_ID', 'ACTION']);

/** Attributes common in ABS, Eurostat and OECD files: they describe a value, they don't split series. */
const ATTRIBUTES = new Set([
  'UNIT_MEASURE',
  'UNIT_MULT',
  'OBS_STATUS',
  'OBS_COMMENT',
  'OBS_CONF',
  'OBS_FLAG',
  'CONF_STATUS',
  'DECIMALS',
  'BASE_PERIOD',
  'BASE_PER',
  'TIME_FORMAT',
  'TIME_PER_COLLECT',
  'TITLE',
  'COMMENT',
]);

/**
 * "Q: Quarterly" → id Q, label Quarterly. A code may hold a colon itself
 * ("ABS:CPI(2.0.0): Consumer Price Index"), so a cell splits at the first
 * colon followed by a space. A heading may also be written "FREQ:Frequency".
 */
export function splitLabel(s: string, heading = false): { id: string; label: string } {
  const t = s.trim();
  let i = t.indexOf(': ');
  if (i < 0 && heading) i = /^[A-Za-z][\w.]*:/.test(t) ? t.indexOf(':') : -1;
  if (i > 0) {
    const id = t.slice(0, i).trim();
    return { id, label: t.slice(i + 1).trim() || id };
  }
  return { id: t, label: t };
}

/** Is this file SDMX-CSV? Its headings include TIME_PERIOD and OBS_VALUE. */
export function isSdmxCsv(text: string): boolean {
  const first = text.replace(/^﻿/, '').split(/\r?\n/, 1)[0] ?? '';
  const ids = parseCsv(first).headers.map((h) => splitLabel(h, true).id.toUpperCase());
  return ids.includes('TIME_PERIOD') && ids.includes('OBS_VALUE');
}

/** A period's start and its length in months (0 for a day-based period). */
interface Period {
  /** The period's first day, UTC. */
  start: Date;
  /** Months it spans: 12, 6, 3, 1; 0 when it is a day or a week. */
  months: number;
  days: number;
}

/**
 * An SDMX time period: 2019, 2019-A1, 2019-S2, 2019-Q3, 2019-M04, 2019-04,
 * 2019-W05 (ISO week), 2019-04-17 or 2019-D107.
 */
export function parsePeriod(s: string): Period | undefined {
  const t = s.trim();
  const utc = (y: number, m: number, d = 1) => new Date(Date.UTC(y, m, d));
  let m: RegExpExecArray | null;
  if ((m = /^(\d{4})(?:-A1)?$/.exec(t))) return { start: utc(+m[1]!, 0), months: 12, days: 0 };
  if ((m = /^(\d{4})-S([12])$/.exec(t)))
    return { start: utc(+m[1]!, (+m[2]! - 1) * 6), months: 6, days: 0 };
  if ((m = /^(\d{4})-Q([1-4])$/.exec(t)))
    return { start: utc(+m[1]!, (+m[2]! - 1) * 3), months: 3, days: 0 };
  if ((m = /^(\d{4})-M?(0[1-9]|1[0-2])$/.exec(t)))
    return { start: utc(+m[1]!, +m[2]! - 1), months: 1, days: 0 };
  if ((m = /^(\d{4})-W(0[1-9]|[1-4]\d|5[0-3])$/.exec(t))) {
    // ISO week 1 holds the year's first Thursday; weeks start on Monday.
    const jan4 = utc(+m[1]!, 0, 4);
    const monday = jan4.getTime() - ((jan4.getUTCDay() + 6) % 7) * 86_400_000;
    return { start: new Date(monday + (+m[2]! - 1) * 7 * 86_400_000), months: 0, days: 7 };
  }
  if ((m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t))) {
    const d = utc(+m[1]!, +m[2]! - 1, +m[3]!);
    return Number.isNaN(d.getTime()) || d.getUTCDate() !== +m[3]!
      ? undefined
      : { start: d, months: 0, days: 1 };
  }
  if ((m = /^(\d{4})-D(\d{3})$/.exec(t)))
    return { start: utc(+m[1]!, 0, +m[2]!), months: 0, days: 1 };
  return undefined;
}

const MS_DAY = 86_400_000;
/** Days in each model time unit, for day-based periods; months count calendar months. */
const DAYS: Record<string, number> = { d: 1, wk: 7, mo: 365.25 / 12, a: 365.25 };

/**
 * Time from `origin` to `p`, in the model's time unit: calendar months (and
 * years of 12) when both are month-based, days otherwise. Without a time
 * unit, the count of the data's own periods.
 */
function elapsed(origin: Period, p: Period, unit: string | undefined): number {
  const months =
    (p.start.getUTCFullYear() - origin.start.getUTCFullYear()) * 12 +
    (p.start.getUTCMonth() - origin.start.getUTCMonth());
  const days = (p.start.getTime() - origin.start.getTime()) / MS_DAY;
  const monthly = origin.months > 0 && p.months > 0;
  switch (unit) {
    case 'a':
      return monthly ? months / 12 : days / DAYS.a!;
    case 'mo':
      return monthly ? months : days / DAYS.mo!;
    case 'wk':
      return days / 7;
    case 'd':
      return days;
    case 'h':
      return days * 24;
    default:
      // No time unit: count the data's periods (a quarter is 1, a month is 1…).
      return monthly ? months / origin.months : days / (origin.days || 1);
  }
}

/** A unit the studio checks: a currency code or a percentage. Others are left off. */
function unitOf(code: string): string | undefined {
  const c = code.trim().toUpperCase();
  if (/^[A-Z]{3}$/.test(c) && !['NUM', 'PCT', 'IDX'].includes(c)) return c;
  if (c === 'PCT' || c === 'PC' || c === 'PERCENT' || c === '%') return '%';
  return undefined;
}

export interface SdmxImport {
  series: ObservationSeries[];
  /** The first period, which model time t_start stands for. */
  origin: string;
  /** What one unit of the imported time is, in words: the model's time unit, or the data's period. */
  timeUnit: string;
}

/**
 * Every series in an SDMX-CSV file, timed from its earliest period, which
 * lands on the model's t_start. Values are multiplied out by UNIT_MULT
 * (×10ⁿ), so "$ millions" arrive as dollars.
 */
export function observationsFromSdmx(text: string, model: StudioModel, source: string): SdmxImport {
  const { headers, rows } = parseCsv(text);
  const cols = headers.map((h) => ({
    ...splitLabel(h, true),
    up: splitLabel(h, true).id.toUpperCase(),
  }));
  const at = (id: string) => cols.findIndex((c) => c.up === id);
  const iTime = at('TIME_PERIOD');
  const iValue = at('OBS_VALUE');
  if (iTime < 0 || iValue < 0)
    throw new ObservationFormatError('Not an SDMX-CSV file: it needs TIME_PERIOD and OBS_VALUE.');
  const iUnit = at('UNIT_MEASURE');
  const iMult = at('UNIT_MULT');
  const iFlow = [at('DATAFLOW'), at('STRUCTURE_ID')].find((i) => i >= 0) ?? -1;
  const dims = cols.flatMap((c, i) =>
    i === iTime || i === iValue || STRUCTURE.has(c.up) || ATTRIBUTES.has(c.up) ? [] : [i]
  );
  const groups = new Map<string, { key: string[]; rows: string[][] }>();
  const iAction = at('ACTION');
  rows.forEach((r, n) => {
    // SDMX-CSV 2: a row marked D(elete) is not an observation.
    if (iAction >= 0 && /^D/i.test(r[iAction] ?? '')) return;
    if (!parsePeriod(r[iTime] ?? ''))
      throw new ObservationFormatError(
        `Row ${n + 2}: “${r[iTime] ?? ''}” is not an SDMX time period (2019, 2019-Q3, 2019-04, 2019-W05, 2019-04-17).`
      );
    const key = dims.map((i) => r[i] ?? '');
    const k = JSON.stringify(key);
    const g = groups.get(k) ?? { key, rows: [] };
    g.rows.push(r);
    groups.set(k, g);
  });
  if (groups.size === 0) throw new ObservationFormatError('The file has no observations.');
  const periods = rows.flatMap((r) => {
    const p = parsePeriod(r[iTime] ?? '');
    return p ? [{ p, raw: (r[iTime] ?? '').trim() }] : [];
  });
  periods.sort((a, b) => a.p.start.getTime() - b.p.start.getTime());
  const origin = periods[0]!;
  const unit = model.metadata._time_unit;
  const known = unit !== undefined && unit in { ...DAYS, h: 0 };
  const all = [...groups.values()];
  // Name each series by the dimensions that tell it apart; one series takes the dataset's name.
  const varying = dims.filter((_, j) => new Set(all.map((g) => g.key[j])).size > 1);
  const flowName = iFlow >= 0 ? splitLabel(rows[0]?.[iFlow] ?? '').label : '';
  const taken = new Set((model._observations ?? []).map((o) => o.id));
  const series = all.flatMap((g) => {
    const name =
      varying.map((i) => splitLabel(g.key[dims.indexOf(i)] ?? '').label).join(', ') ||
      flowName ||
      'Series';
    const pts = g.rows
      .map((r) => {
        const v = Number((r[iValue] ?? '').trim() || NaN);
        const mult = iMult >= 0 ? Number(splitLabel(r[iMult] ?? '').id) : 0;
        return {
          t:
            model.config.t_start +
            elapsed(origin.p, parsePeriod(r[iTime]!)!, known ? unit : undefined),
          v: Number.isFinite(mult) && mult !== 0 ? v * 10 ** mult : v,
        };
      })
      .filter((p) => Number.isFinite(p.v))
      .sort((a, b) => a.t - b.t);
    if (pts.length === 0) return [];
    const units = new Set(g.rows.map((r) => (iUnit >= 0 ? splitLabel(r[iUnit] ?? '').id : '')));
    const u = units.size === 1 ? unitOf([...units][0]!) : undefined;
    const id = uniqueId(name, taken);
    taken.add(id);
    return [
      {
        id,
        name,
        target: guessTarget(model, name),
        times: pts.map((p) => Number(p.t.toPrecision(12))),
        values: pts.map((p) => p.v),
        ...(u ? { unit: u } : {}),
        source,
      },
    ];
  });
  const period = { 12: 'year', 6: 'half-year', 3: 'quarter', 1: 'month' }[origin.p.months];
  const words: Record<string, string> = { h: 'hour', d: 'day', wk: 'week', mo: 'month', a: 'year' };
  return {
    series,
    origin: origin.raw,
    timeUnit: known
      ? (words[unit as string] as string)
      : (period ?? (origin.p.days === 7 ? 'week' : 'day')),
  };
}

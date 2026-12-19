/**
 * Flows in and out of a budget as amounts per period (SPEC §8 FR-RES-007).
 *
 * A heat sink only accumulates: charted as a level, rent is a ramp that
 * flattens everything else. What a budget asks is whether each period's
 * income covers that period's rent and bills, so the chart draws a sink (and
 * a source that feeds something) as what moved in each period: one pulse per
 * week, fortnight or month, on its own axis. Storages keep their running
 * level on the other axis. Pure, unit-tested.
 */
import type { NodeType } from '../model/types.ts';

/** Where a series is charted: levels and totals on the left, amounts per period on the right. */
export type ChartRole = 'level' | 'pulse';

export function chartRole(
  node: { type: NodeType; holdsState: boolean },
  /** A source that feeds at least one flow: what it supplies is a pulse. */
  feeds = false,
  /**
   * A store outside the system's boundary that is only paid into (`onlyFills`,
   * `outsideBoundaries`): a payee's takings. Like a heat sink, its level is a
   * running total, so a pulse. Savings inside the system stay a level.
   */
  fills = false
): ChartRole {
  if (node.type === 'sink') return 'pulse';
  if (node.type === 'source' && feeds) return 'pulse';
  if (node.holdsState && fills) return 'pulse';
  return 'level';
}

/** The model draws boundaries, and the point lies outside every one of them. */
export function outsideBoundaries(
  boundaries: readonly { x: number; y: number; w: number; h: number }[],
  p: { x: number; y: number }
): boolean {
  return (
    boundaries.length > 0 &&
    boundaries.every((b) => p.x < b.x || p.x > b.x + b.w || p.y < b.y || p.y > b.y + b.h)
  );
}

/** Something flows into `id` and nothing flows out of it: its level only ever adds up. */
export function onlyFills(
  flows: readonly { origin: string; target: string }[],
  id: string
): boolean {
  return flows.some((f) => f.target === id) && !flows.some((f) => f.origin === id);
}

export interface Pulses {
  /** Each period's start and end, in run time; the last may be shorter. */
  starts: Float64Array;
  ends: Float64Array;
  /** What the running total grew by over each period. */
  amounts: Float64Array;
}

/**
 * What a running total (a heat sink's level, a flow's total so far) added in
 * each period from the run's first sample, read between samples by linear
 * interpolation. Non-finite samples are skipped.
 */
export function amountsPerPeriod(
  times: ArrayLike<number>,
  total: ArrayLike<number>,
  period: number
): Pulses {
  const ts: number[] = [];
  const vs: number[] = [];
  for (let i = 0; i < Math.min(times.length, total.length); i++) {
    const t = times[i] ?? NaN;
    const v = total[i] ?? NaN;
    if (Number.isFinite(t) && Number.isFinite(v)) {
      ts.push(t);
      vs.push(v);
    }
  }
  const empty = {
    starts: new Float64Array(),
    ends: new Float64Array(),
    amounts: new Float64Array(),
  };
  const t0 = ts[0];
  const t1 = ts.at(-1);
  if (t0 === undefined || t1 === undefined || !(period > 0) || !(t1 > t0)) return empty;
  let j = 0;
  const at = (t: number): number => {
    while (j < ts.length - 2 && (ts[j + 1] ?? Infinity) < t) j++;
    const a = ts[j] ?? t0;
    const b = ts[j + 1] ?? a;
    const va = vs[j] ?? 0;
    const vb = vs[j + 1] ?? va;
    return b === a ? vb : va + ((vb - va) * (t - a)) / (b - a);
  };
  const n = Math.ceil((t1 - t0) / period - 1e-9);
  const starts = new Float64Array(n);
  const ends = new Float64Array(n);
  const amounts = new Float64Array(n);
  let prev = at(t0);
  for (let k = 0; k < n; k++) {
    const s = t0 + k * period;
    const e = Math.min(t1, t0 + (k + 1) * period);
    const v = at(e);
    starts[k] = s;
    ends[k] = e;
    amounts[k] = v - prev;
    prev = v;
  }
  return { starts, ends, amounts };
}

/** The period that time `t` falls in; the run's end belongs to the last. −1 outside the run. */
export function periodAt(p: Pulses, t: number): number {
  const n = p.starts.length;
  if (!n || t < (p.starts[0] ?? 0) || t > (p.ends[n - 1] ?? 0)) return -1;
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if ((p.starts[mid] ?? 0) <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

export interface PeriodChoice {
  /** Length in the run's time units. */
  value: number;
  label: string;
}

/** Calendar periods in seconds (UCUM's mean Julian month and year, as in units.ts). */
const CALENDAR: [string, number][] = [
  ['second', 1],
  ['minute', 60],
  ['hour', 3600],
  ['day', 86_400],
  ['week', 604_800],
  ['fortnight', 1_209_600],
  ['month', 2_629_800],
  ['quarter', 7_889_400],
  ['year', 31_557_600],
];

/**
 * Periods to pulse over, no shorter than one time unit and no longer than the
 * run: calendar periods when the run has a time unit (`unitSeconds`), else
 * 1, 2, 5, 10 … time units.
 */
export function periodChoices(unitSeconds: number | undefined, span: number): PeriodChoice[] {
  if (!(span > 0)) return [];
  if (unitSeconds && unitSeconds > 0)
    return CALENDAR.map(([label, s]) => ({ label, value: s / unitSeconds })).filter(
      (c) => c.value >= 1 - 1e-9 && c.value <= span + 1e-9
    );
  const out: PeriodChoice[] = [];
  for (let pow = 1; pow <= span; pow *= 10)
    for (const m of [1, 2, 5]) {
      const value = m * pow;
      if (value <= span) out.push({ value, label: `${value} time unit${value === 1 ? '' : 's'}` });
    }
  return out;
}

/** The shortest choice that gives at most `maxPulses` pulses over the run. */
export function defaultPeriod(
  choices: readonly PeriodChoice[],
  span: number,
  maxPulses = 60
): PeriodChoice {
  return (
    choices.find((c) => span / c.value <= maxPulses) ??
    choices.at(-1) ?? { value: span, label: 'the whole run' }
  );
}

/** What leaves node `id` along all its flows so far, sample by sample; null if nothing does. */
export function outflowTotal(
  flows: readonly { origin: string; total: ArrayLike<number> }[],
  id: string
): Float64Array | null {
  const out = flows.filter((f) => f.origin === id);
  const first = out[0];
  if (!first) return null;
  const sum = new Float64Array(first.total.length);
  for (const f of out)
    for (let i = 0; i < sum.length; i++) sum[i] = (sum[i] ?? 0) + (f.total[i] ?? NaN);
  return sum;
}

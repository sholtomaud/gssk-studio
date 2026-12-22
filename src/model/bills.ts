/**
 * Bill forecasts against actual bills (issue #80, FR-BIL-001). For each billed
 * transaction (ADR 0032) and billing period within the run, the forecast
 * usage is what the goods flow moved over the period in the run, and the
 * forecast amount is that usage priced by the app at the seller's tariff,
 * block by block, plus the fixed charge, split where prices change. The band
 * is a stated assumption (±u on usage) until forecasts carry uncertainty
 * (#64). Entered bills are compared with it, and their meter readings become
 * an observation of the goods flow so fit and calibration use them.
 */
import {
  billedTransactions,
  billingDates,
  blockCharge,
  fixedPerModelTime,
  pricesAt,
} from './billing.ts';
import { carrierUnit } from './units.ts';
import { findCarrier, unitOf } from './carriers.ts';
import { moneyCode } from './money.ts';
import { uniqueId } from './ids.ts';
import { parseCsv } from '../fit/csv.ts';
import type { ActualBill, ObservationSeries, StudioModel, Tariff } from './types.ts';

/** What bills need from a run: times and each flow's running total. */
export interface BillRun {
  times: ArrayLike<number>;
  flows: readonly { id: string; total: ArrayLike<number> }[];
  manifest?: { modelHash: string; kernelVersion: string; method: string };
}

export interface BillLine {
  label: string;
  amount: number;
}

export interface BillForecast {
  /** The money flow of the billed transaction. */
  flow: string;
  goods: string;
  /** Who bills: the seller's label (the tariff's seller, else the paid symbol). */
  company: string;
  tariff: string;
  start: number;
  end: number;
  usage: number;
  usageUnit: string;
  amount: number;
  currency: string;
  lines: BillLine[];
  band: { lo: number; hi: number };
  actual?: ActualBill;
  /** Actual − forecast. */
  diff?: number;
  inBand?: boolean;
  provenance: string[];
}

/** Linear interpolation of a running total at time t. */
function totalAt(times: ArrayLike<number>, v: ArrayLike<number>, t: number): number {
  const n = Math.min(times.length, v.length);
  if (n === 0) return NaN;
  if (t <= times[0]!) return v[0]!;
  for (let i = 1; i < n; i++) {
    if (times[i]! >= t) {
      const a = times[i - 1]!;
      const b = times[i]!;
      return b === a ? v[i]! : v[i - 1]! + ((v[i]! - v[i - 1]!) * (t - a)) / (b - a);
    }
  }
  return v[n - 1]!;
}

const fmt = (x: number) =>
  Math.abs(x) >= 100 ? x.toFixed(2) : Number(x.toPrecision(4)).toString();

/**
 * The charge for one period from the tariff, by the app: split at price
 * changes, each part's usage priced at its blocks (block limits pro-rated by
 * the part's share of the period), plus the fixed charge for its length.
 */
export function chargePeriod(
  m: StudioModel,
  t: Tariff,
  start: number,
  end: number,
  usageBetween: (a: number, b: number) => number,
  unit = ''
): { amount: number; lines: BillLine[] } {
  const cuts = [
    start,
    ...(t.changes ?? []).map((c) => c.from).filter((x) => x > start && x < end),
    end,
  ].sort((a, b) => a - b);
  const lines: BillLine[] = [];
  const per = fixedPerModelTime(m, t);
  const span = end - start;
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i]!;
    const b = cuts[i + 1]!;
    const p = pricesAt(t, a);
    const share = span > 0 ? (b - a) / span : 1;
    const blocks = p.usage.map((x) =>
      x.up_to === undefined ? x : { ...x, up_to: x.up_to * share }
    );
    const when = cuts.length > 2 ? ` (${fmt(a)}–${fmt(b)})` : '';
    for (const l of blockCharge(blocks, usageBetween(a, b)).lines)
      lines.push({
        label: `Usage ${fmt(l.units)}${unit ? ` ${unit}` : ''} at ${fmt(l.price)}${blocks.length > 1 ? `, block ${fmt(l.from)}–${Number.isFinite(l.to) ? fmt(l.to) : '∞'}` : ''}${when}`,
        amount: l.amount,
      });
    if (p.fixed && per !== undefined)
      lines.push({
        label: `Fixed charge ${fmt((b - a) * per)} ${t.fixed_per ?? 'd'} at ${fmt(p.fixed)}${when}`,
        amount: p.fixed * (b - a) * per,
      });
  }
  return { amount: lines.reduce((s, l) => s + l.amount, 0), lines };
}

/** Forecast bills for every billed transaction over the run, matched to actual bills. */
export function forecastBills(
  m: StudioModel,
  r: BillRun,
  opts: { uncertainty?: number } = {}
): BillForecast[] {
  const u = opts.uncertainty ?? 0.1;
  const out: BillForecast[] = [];
  for (const b of billedTransactions(m)) {
    const t = b.tariff;
    const flow = r.flows.find((f) => f.id === b.goods.id);
    if (!t || !flow) continue;
    const between = (x: number, y: number) =>
      totalAt(r.times, flow.total, y) - totalAt(r.times, flow.total, x);
    const unit = unitOf(findCarrier(m, b.goods.carrier) ?? { id: '' }) ?? b.goods.carrier ?? '';
    const currency = moneyCode(findCarrier(m, b.money.carrier)) ?? t.currency ?? '';
    const company =
      b.from?.kind === 'override'
        ? (m.nodes.find((n) => n.id === b.money.target)?.visual.label ?? b.money.target)
        : (b.from?.label ?? b.money.target);
    let start = m.config.t_start;
    for (const end of billingDates(b.billing, m.config)) {
      if (end <= start) continue;
      const usage = between(start, end);
      const { amount, lines } = chargePeriod(m, t, start, end, between, unit);
      const scaled = (k: number) =>
        chargePeriod(m, t, start, end, (x, y) => between(x, y) * k).amount;
      const band = { lo: scaled(1 - u), hi: scaled(1 + u) };
      const actual = (m._bills ?? []).find(
        (x) => x.flow === b.money.id && Math.abs(x.at - end) < b.billing.period / 2
      );
      const f: BillForecast = {
        flow: b.money.id,
        goods: b.goods.id,
        company,
        tariff: t.label,
        start,
        end,
        usage,
        usageUnit: unit,
        amount,
        currency,
        lines,
        band,
        provenance: [
          `Usage: what “${b.goods.id}” moved from ${fmt(start)} to ${fmt(end)} in the run${r.manifest ? ` ${r.manifest.modelHash.slice(0, 12)} (GSSK ${r.manifest.kernelVersion}, ${r.manifest.method})` : ''}.`,
          `Prices: tariff “${t.label}”${b.from ? (b.from.kind === 'override' ? ', chosen on the transaction' : `, from ${b.from.label}`) : ''}${t.source ? `; source: ${t.source}` : ''}${t.example ? ' (synthetic example prices)' : ''}.`,
          `Band: usage ±${fmt(u * 100)} %, a stated assumption, not a forecast distribution (#64).`,
          'Amount: computed by the studio from the usage and the tariff, block by block; the run itself charges the first block’s price (ADR 0032).',
        ],
      };
      if (actual) {
        f.actual = actual;
        f.diff = actual.amount - amount;
        f.inBand = actual.amount >= band.lo - 1e-9 && actual.amount <= band.hi + 1e-9;
        f.provenance.push(
          `Actual: bill “${actual.id}”${actual.source ? ` (${actual.source})` : ''}.`
        );
      }
      out.push(f);
      start = end;
    }
  }
  return out;
}

// ---- actual bills ---------------------------------------------------------------

/** The observation each billed transaction's meter readings become: its goods flow's mean rate per period. */
export const billObsId = (flow: string) => `bills_${flow}`.slice(0, 63);

/**
 * Rebuild the meter-reading observations from the bills: for each billed
 * transaction with readings, one series on its goods flow (`flow:<id>`), each
 * reading as the period's mean rate at the period's middle, in the goods' unit
 * per model time unit. The amounts stay on the Bills view: they follow from
 * usage through the tariff, so only usage is fitted.
 */
export function syncBillObservations(m: StudioModel): StudioModel {
  const billed = billedTransactions(m);
  const ours = new Set(billed.map((b) => billObsId(b.money.id)));
  const rest = (m._observations ?? []).filter((o) => !ours.has(o.id));
  const made: ObservationSeries[] = [];
  for (const b of billed) {
    const readings = (m._bills ?? [])
      .filter((x) => x.flow === b.money.id && x.usage !== undefined)
      .sort((x, y) => x.at - y.at);
    if (!readings.length) continue;
    const p = b.billing.period;
    const cu = findCarrier(m, b.goods.carrier);
    const unit =
      cu && carrierUnit(cu) && m.metadata._time_unit
        ? `${unitOf(cu)}/${m.metadata._time_unit}`
        : undefined;
    made.push({
      id: billObsId(b.money.id),
      name: `Meter readings on bills: ${b.goods.id}`,
      target: `flow:${b.goods.id}`,
      times: readings.map((x) => x.at - p / 2),
      values: readings.map((x) => x.usage! / p),
      ...(unit ? { unit } : {}),
      source: 'bills',
    });
  }
  const obs = [...rest, ...made];
  const next: StudioModel = { ...m, edges: m.edges.map((e) => ({ ...e })) };
  if (obs.length) next._observations = obs;
  else delete next._observations;
  // A meter is Odum's sensor on the flow: the fit compares its rate.
  for (const s of made) {
    const e = next.edges.find((x) => `flow:${x.id}` === s.target);
    if (e && !e.visual?.sensor) e.visual = { ...e.visual, sensor: true };
  }
  return next;
}

export function addBills(m: StudioModel, bills: Omit<ActualBill, 'id'>[]): StudioModel {
  const taken = new Set((m._bills ?? []).map((b) => b.id));
  const added = bills.map((b) => {
    const id = uniqueId(`${b.flow}_${b.at}`, taken);
    taken.add(id);
    return { id, ...b };
  });
  return syncBillObservations({ ...m, _bills: [...(m._bills ?? []), ...added] });
}

export function removeBill(m: StudioModel, id: string): StudioModel {
  const rest = (m._bills ?? []).filter((b) => b.id !== id);
  const next = { ...m };
  if (rest.length) next._bills = rest;
  else delete next._bills;
  return syncBillObservations(next);
}

/**
 * Bills from a CSV file: a time column (`at`, `time`, `date` or `period end`,
 * in model time), an `amount` column and optionally `usage`. Rows that do not
 * read are reported, never guessed.
 */
export function parseBillsCsv(text: string): {
  rows: { at: number; amount: number; usage?: number }[];
  problems: string[];
} {
  const t = parseCsv(text);
  const h = t.headers.map((x) => x.trim().toLowerCase());
  const col = (...names: string[]) =>
    h.findIndex((x) => names.some((n) => x === n || x.startsWith(`${n} `)));
  const at = col('at', 'time', 'date', 'period end');
  const amount = col('amount');
  const usage = col('usage');
  const problems: string[] = [];
  if (at < 0 || amount < 0)
    return { rows: [], problems: ['The file needs a time column (at) and an amount column.'] };
  const rows: { at: number; amount: number; usage?: number }[] = [];
  t.rows.forEach((r, i) => {
    const a = Number(r[at]);
    const v = Number(String(r[amount] ?? '').replace(/[^0-9.eE+-]/g, ''));
    const u = usage >= 0 && r[usage]?.trim() ? Number(r[usage]) : undefined;
    if (!Number.isFinite(a) || !Number.isFinite(v) || (u !== undefined && !Number.isFinite(u))) {
      problems.push(`Row ${i + 2} does not read as a time and an amount.`);
      return;
    }
    rows.push(u === undefined ? { at: a, amount: v } : { at: a, amount: v, usage: u });
  });
  return { rows, problems };
}

/** Read `_bills` from a file. */
export function parseBills(
  raw: unknown,
  flows: ReadonlySet<string>,
  notes: string[]
): ActualBill[] {
  if (!Array.isArray(raw)) return [];
  const out: ActualBill[] = [];
  for (const x of raw) {
    const o = typeof x === 'object' && x !== null ? (x as Record<string, unknown>) : {};
    const ok =
      typeof o.id === 'string' &&
      typeof o.flow === 'string' &&
      typeof o.at === 'number' &&
      typeof o.amount === 'number';
    if (!ok || !flows.has(o.flow as string)) {
      notes.push('A bill without an id, a flow in the model, a time or an amount was dropped.');
      continue;
    }
    const b: ActualBill = {
      id: o.id as string,
      flow: o.flow as string,
      at: o.at as number,
      amount: o.amount as number,
    };
    if (typeof o.usage === 'number') b.usage = o.usage;
    if (typeof o.source === 'string' && o.source) b.source = o.source;
    out.push(b);
  }
  return out;
}

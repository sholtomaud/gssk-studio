/**
 * A model's metrics computed on a run (issue #67, FR-MET-001). Each result
 * carries the formula, the series it read, how many periods, and every
 * parameter, so the number can be checked by hand (NFR-HON-001). Pure: it
 * reads a run's series, never the kernel.
 */
import type { MetricDefinition, StudioModel } from '../model/types.ts';
import { uniqueId } from '../model/ids.ts';
import {
  isMetricKind,
  METRICS,
  PARAM_DEFAULTS,
  type MetricKind,
  type MetricParam,
} from './catalogue.ts';
import { emergyIndices } from './emergy.ts';
import { discountedPayback, irr, npv, payback, roi } from './financial.ts';
import {
  alphaBeta,
  calmar,
  expectancy,
  maxDrawdown,
  profitFactor,
  sharpe,
  simpleReturns,
  sortino,
} from './returns.ts';

/** What a metric needs from a run: its times, node levels and flows' running totals. */
export interface RunSeriesLike {
  times: ArrayLike<number>;
  nodes: readonly { id: string; label?: string; values: ArrayLike<number> }[];
  flows: readonly { id: string; total?: ArrayLike<number> }[];
}

export interface MetricValue {
  id: string;
  metric: MetricKind | string;
  label: string;
  /** Undefined when the metric has no value on this run; `problem` says why. */
  value?: number;
  unit: string;
  formula: string;
  source: string;
  /** The series read and the parameters used, in words. */
  inputs: string;
  /** Periods the series was read over. */
  periods: number;
  problem?: string;
}

/** A series by id: a node's level, or `flow:<id>`'s running total. */
export function seriesById(r: RunSeriesLike, id: string): ArrayLike<number> | undefined {
  if (id.startsWith('flow:')) return r.flows.find((f) => f.id === id.slice(5))?.total;
  return r.nodes.find((n) => n.id === id)?.values;
}

/** Linear interpolation of a series at time t. */
function at(times: ArrayLike<number>, v: ArrayLike<number>, t: number): number {
  const n = Math.min(times.length, v.length);
  if (n === 0) return NaN;
  if (t <= times[0]!) return v[0]!;
  for (let i = 1; i < n; i++) {
    const b = times[i]!;
    if (b >= t) {
      const a = times[i - 1]!;
      return b === a ? v[i]! : v[i - 1]! + ((v[i]! - v[i - 1]!) * (t - a)) / (b - a);
    }
  }
  return v[n - 1]!;
}

/** The series' value at the start and at each whole period's end. */
export function periodEnds(
  times: ArrayLike<number>,
  v: ArrayLike<number>,
  period: number
): number[] {
  const t0 = times[0];
  const t1 = times[times.length - 1];
  if (t0 === undefined || t1 === undefined || !(period > 0)) return [];
  const n = Math.floor((t1 - t0) / period + 1e-9);
  const out: number[] = [];
  for (let k = 0; k <= n; k++) out.push(at(times, v, t0 + k * period));
  return out;
}

const changes = (ends: readonly number[]): number[] => ends.slice(1).map((x, i) => x - ends[i]!);

function param(d: MetricDefinition, p: MetricParam): number {
  const v = d.params?.[p];
  return typeof v === 'number' && Number.isFinite(v) ? v : PARAM_DEFAULTS[p];
}

const UNIT_WORDS = { ratio: 'ratio', fraction: '%', periods: 'periods', amount: '' } as const;

/** Compute one metric on a run. */
export function evaluateMetric(
  d: MetricDefinition,
  r: RunSeriesLike,
  labelOf: (id: string) => string = (id) => id
): MetricValue {
  if (!isMetricKind(d.metric)) {
    return {
      id: d.id,
      metric: d.metric,
      label: d.label ?? d.metric,
      unit: '',
      formula: '',
      source: '',
      inputs: '',
      periods: 0,
      problem: `Unknown metric “${d.metric}”`,
    };
  }
  const info = METRICS[d.metric];
  const used = info.params.map((p) => `${p} = ${param(d, p)}`);
  const base = {
    id: d.id,
    metric: d.metric,
    label: d.label ?? info.label,
    unit: UNIT_WORDS[info.unit],
    formula: info.formula,
    source: info.source,
  };
  const fail = (problem: string, inputs = '', periods = 0): MetricValue => ({
    ...base,
    inputs,
    periods,
    problem,
  });
  const read = (id: string | undefined): number[] | string => {
    if (!id) return 'No series chosen';
    const v = seriesById(r, id);
    if (!v) return `No series “${id}” in this run`;
    const ends = periodEnds(r.times, v, d.period);
    return ends.length >= 2 ? ends : `The run is shorter than one period (${d.period})`;
  };

  if (info.input === 'emergy') {
    const parts = ['renewable', 'nonRenewable', 'purchased'] as const;
    const totals: Record<(typeof parts)[number], number> = {
      renewable: 0,
      nonRenewable: 0,
      purchased: 0,
    };
    const words: string[] = [];
    for (const p of parts) {
      const id = d.emergy?.[p];
      if (!id) {
        words.push(`${p}: none (0)`);
        continue;
      }
      const v = seriesById(r, id);
      if (!v || v.length === 0) return fail(`No series “${id}” in this run`);
      totals[p] = v[v.length - 1]! - v[0]!;
      words.push(`${p}: ${labelOf(id)} over the run (${totals[p]})`);
    }
    const x = emergyIndices(totals);
    const value = {
      eyr: x.eyr,
      elr: x.elr,
      esi: x.esi,
      eir: x.eir,
      renewable_share: x.renewableShare,
    }[d.metric as 'eyr'];
    const inputs = words.join('; ');
    return value === undefined
      ? fail('Undefined: a divisor is zero', inputs)
      : { ...base, value, inputs, periods: 0 };
  }

  const ends = read(d.target);
  if (typeof ends === 'string') return fail(ends);
  const periods = ends.length - 1;
  const inputs = [
    `${labelOf(d.target!)} per ${d.period} time units (${periods} periods)`,
    ...used,
  ].join('; ');
  let value: number | undefined;
  const initial = param(d, 'initial');
  const flows = [-initial, ...changes(ends)];
  switch (d.metric) {
    case 'npv':
      value = npv(param(d, 'rate'), flows);
      break;
    case 'irr':
      value = irr(flows);
      break;
    case 'payback':
      value = payback(flows);
      break;
    case 'discounted_payback':
      value = discountedPayback(param(d, 'rate'), flows);
      break;
    case 'roi': {
      const cost = initial !== 0 ? initial : ends[0]!;
      value = roi(cost + ends.at(-1)! - ends[0]!, cost);
      break;
    }
    case 'profit_factor':
      value = profitFactor(changes(ends));
      break;
    case 'expectancy':
      value = expectancy(changes(ends));
      break;
    case 'sharpe':
      value = sharpe(simpleReturns(ends), {
        riskFree: param(d, 'riskFree'),
        periodsPerYear: param(d, 'periodsPerYear'),
      });
      break;
    case 'sortino':
      value = sortino(simpleReturns(ends), {
        target: param(d, 'target'),
        periodsPerYear: param(d, 'periodsPerYear'),
      });
      break;
    case 'max_drawdown':
      value = maxDrawdown(ends).drawdown;
      break;
    case 'calmar':
      value = calmar(ends, param(d, 'periodsPerYear'));
      break;
    case 'alpha':
    case 'beta': {
      const bench = read(d.benchmark);
      if (typeof bench === 'string') return fail(`Benchmark: ${bench}`, inputs, periods);
      const ab = alphaBeta(simpleReturns(ends), simpleReturns(bench), {
        riskFree: param(d, 'riskFree'),
        periodsPerYear: param(d, 'periodsPerYear'),
      });
      value = d.metric === 'alpha' ? ab?.alphaAnnual : ab?.beta;
      const withBench = `${inputs}; benchmark ${labelOf(d.benchmark!)}`;
      return value === undefined
        ? fail('Undefined: the benchmark does not vary', withBench, periods)
        : { ...base, value, inputs: withBench, periods };
    }
  }
  return value === undefined || !Number.isFinite(value)
    ? fail(undefinedWhy(d.metric), inputs, periods)
    : { ...base, value, inputs, periods };
}

function undefinedWhy(k: MetricKind): string {
  switch (k) {
    case 'irr':
      return 'Undefined: the cash flows never change sign';
    case 'payback':
    case 'discounted_payback':
      return 'Not paid back within the run';
    default:
      return 'Undefined on this run (too few periods, or a divisor is zero)';
  }
}

/** Every metric the model defines, on a run. */
export function evaluateMetrics(m: StudioModel, r: RunSeriesLike): MetricValue[] {
  const label = (id: string): string => {
    if (id.startsWith('flow:')) return `flow ${id.slice(5)} (moved)`;
    return m.nodes.find((n) => n.id === id)?.visual.label ?? id;
  };
  return (m._metrics ?? []).map((d) => evaluateMetric(d, r, label));
}

// ---- edits ----------------------------------------------------------------

/** Add a metric; returns the new model and its id. */
export function addMetric(
  m: StudioModel,
  d: Omit<MetricDefinition, 'id'> & { id?: string }
): { model: StudioModel; id: string } {
  const taken = new Set((m._metrics ?? []).map((x) => x.id));
  const id = uniqueId(d.id ?? d.metric, taken);
  return { model: { ...m, _metrics: [...(m._metrics ?? []), { ...d, id }] }, id };
}

export function updateMetric(
  m: StudioModel,
  id: string,
  patch: Partial<Omit<MetricDefinition, 'id'>>
): StudioModel {
  return {
    ...m,
    _metrics: (m._metrics ?? []).map((x) => (x.id === id ? { ...x, ...patch } : x)),
  };
}

export function removeMetric(m: StudioModel, id: string): StudioModel {
  const rest = (m._metrics ?? []).filter((x) => x.id !== id);
  const next = { ...m };
  if (rest.length) next._metrics = rest;
  else delete next._metrics;
  return next;
}

/** Read `_metrics` from a file, dropping entries that are not metrics. */
export function parseMetrics(raw: unknown, notes: string[]): MetricDefinition[] {
  if (!Array.isArray(raw)) return [];
  const out: MetricDefinition[] = [];
  const str = (x: unknown) => (typeof x === 'string' && x ? x : undefined);
  for (const x of raw) {
    if (typeof x !== 'object' || x === null) continue;
    const o = x as Record<string, unknown>;
    const id = str(o.id);
    const metric = str(o.metric);
    const period = typeof o.period === 'number' && o.period > 0 ? o.period : undefined;
    if (!id || !metric || period === undefined) {
      notes.push('A metric without an id, a kind or a period was dropped.');
      continue;
    }
    const d: MetricDefinition = { id, metric, period };
    for (const k of ['label', 'target', 'benchmark'] as const) {
      const v = str(o[k]);
      if (v) d[k] = v;
    }
    if (typeof o.emergy === 'object' && o.emergy !== null) {
      const e = o.emergy as Record<string, unknown>;
      const em: NonNullable<MetricDefinition['emergy']> = {};
      for (const k of ['renewable', 'nonRenewable', 'purchased'] as const) {
        const v = str(e[k]);
        if (v) em[k] = v;
      }
      d.emergy = em;
    }
    if (typeof o.params === 'object' && o.params !== null) {
      const ps: Record<string, number> = {};
      for (const [k, v] of Object.entries(o.params))
        if (typeof v === 'number' && Number.isFinite(v)) ps[k] = v;
      if (Object.keys(ps).length) d.params = ps;
    }
    out.push(d);
  }
  return out;
}

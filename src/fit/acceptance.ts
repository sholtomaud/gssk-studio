/**
 * Acceptance criteria (#58, ADR 0037): when a model is good enough, written
 * down by the person as part of the model, and evaluated after a run or a
 * calibration with the figure each verdict comes from (NFR-HON-001). Pure.
 *
 * Kinds: fit and validation statistics on compared observations (split at a
 * hold-out time), bounds on a series, a balance check per storage, three
 * behaviours (steady state, a peak in a window, an oscillation period),
 * parsimony (a cap on calibrated values) and identifiability (from #45's
 * correlation and standard errors).
 */
import { marksOf } from '../model/provenance.ts';
import type {
  AcceptanceCriterion,
  AcceptanceStatistic,
  Provenance,
  StudioModel,
} from '../model/types.ts';
import type { CalibrationResult } from './calibrate.ts';
import { fitSeries, interpolate } from './stats.ts';

/** What evaluation needs from a run: sampled series of nodes and flows. */
export interface RunLike {
  times: ArrayLike<number>;
  nodes: readonly {
    id: string;
    label?: string;
    /** The node's symbol type; only storages are balanced (a consumer also uses what it takes). */
    type?: string;
    holdsState?: boolean;
    values: ArrayLike<number>;
  }[];
  flows: readonly {
    id: string;
    origin: string;
    target: string;
    values: ArrayLike<number>;
    total?: ArrayLike<number>;
  }[];
  /** Hard-capped storages' refused inflow so far (issue #84). */
  refused?: readonly { id: string; values: ArrayLike<number> }[];
}

export type Verdict = 'pass' | 'fail' | 'n/a';

export interface AcceptanceResult {
  id: string;
  name: string;
  kind: AcceptanceCriterion['kind'];
  active: boolean;
  verdict: Verdict;
  /** The figure tested, if any. */
  value?: number;
  /** By how much it passes (> 0) or fails (< 0), in the figure's units. */
  margin?: number;
  /** Where the figure comes from, in words. */
  from: string;
  message: string;
}

export interface AcceptanceReport {
  results: AcceptanceResult[];
  /** Active criteria only. */
  passed: number;
  failed: number;
  notApplicable: number;
  /** Every active criterion passes (and there is at least one). */
  accepted: boolean;
}

const STAT_LABEL: Record<AcceptanceStatistic, string> = {
  nse: 'NSE',
  kge: 'KGE',
  r2: 'r²',
  rmse: 'RMSE',
  mae: 'MAE',
  pbias: 'PBIAS (%)',
  'abs-pbias': '|PBIAS| (%)',
};

function seriesOf(run: RunLike, target: string): ArrayLike<number> | undefined {
  if (target.startsWith('flow:')) return run.flows.find((f) => f.id === target.slice(5))?.values;
  return run.nodes.find((n) => n.id === target)?.values;
}

/** PBIAS = 100 · Σ(obs − sim) / Σ obs (Moriasi et al. 2007): positive when the model underestimates. */
export function pbias(
  times: ArrayLike<number>,
  sim: ArrayLike<number>,
  obsTimes: readonly number[],
  obsValues: readonly number[]
): number {
  let d = 0;
  let o = 0;
  obsTimes.forEach((t, i) => {
    const s = interpolate(times, sim, t);
    const v = obsValues[i]!;
    if (!Number.isFinite(s) || !Number.isFinite(v)) return;
    d += v - s;
    o += v;
  });
  return o !== 0 ? (100 * d) / o : NaN;
}

function statistic(
  stat: AcceptanceStatistic,
  run: RunLike,
  sim: ArrayLike<number>,
  t: readonly number[],
  v: readonly number[]
): { value: number; n: number } {
  const fs = fitSeries(run.times, sim, t, v);
  if (stat === 'pbias' || stat === 'abs-pbias') {
    const p = pbias(run.times, sim, t, v);
    return { value: stat === 'pbias' ? p : Math.abs(p), n: fs.n };
  }
  return { value: fs[stat], n: fs.n };
}

/** Period of an oscillation from the mean crossings of its second half; NaN if under two cycles. */
export function oscillationPeriod(times: ArrayLike<number>, values: ArrayLike<number>): number {
  const n = values.length;
  const start = Math.floor(n / 2);
  let mean = 0;
  for (let i = start; i < n; i++) mean += values[i]!;
  mean /= n - start;
  const ups: number[] = [];
  for (let i = start + 1; i < n; i++) {
    const a = values[i - 1]! - mean;
    const b = values[i]! - mean;
    if (a < 0 && b >= 0) {
      const f = -a / (b - a);
      ups.push(times[i - 1]! + f * (times[i]! - times[i - 1]!));
    }
  }
  if (ups.length < 3) return NaN;
  return (ups[ups.length - 1]! - ups[0]!) / (ups.length - 1);
}

/** Storage balance: max over storages (type `storage`) of |ΔQ − (in − out)| relative to the larger of |ΔQ| and the flows. */
export function balanceError(run: RunLike): { error: number; worst: string } {
  let worst = '';
  let error = 0;
  for (const n of run.nodes) {
    if (!n.holdsState || (n.type !== undefined && n.type !== 'storage')) continue;
    const ins = run.flows.filter((f) => f.target === n.id && f.total);
    const outs = run.flows.filter((f) => f.origin === n.id && f.total);
    if (!ins.length && !outs.length) continue;
    const last = (a: ArrayLike<number>) => a[a.length - 1]!;
    const inflow = ins.reduce((a, f) => a + last(f.total!), 0);
    const outflow = outs.reduce((a, f) => a + last(f.total!), 0);
    const refused = run.refused?.find((r) => r.id === n.id);
    const net = inflow - outflow - (refused ? last(refused.values) : 0);
    const dq = last(n.values) - n.values[0]!;
    const e = Math.abs(dq - net) / Math.max(Math.abs(dq), inflow + outflow, 1e-12);
    if (e > error || !worst) {
      error = e;
      worst = n.label ?? n.id;
    }
  }
  return { error, worst };
}

const cmp = (value: number, op: '>=' | '<=', threshold: number) =>
  op === '>=' ? value - threshold : threshold - value;

function judge(margin: number): Verdict {
  return Number.isFinite(margin) ? (margin >= 0 ? 'pass' : 'fail') : 'n/a';
}

export function evaluateOne(
  c: AcceptanceCriterion,
  model: StudioModel,
  run: RunLike,
  calibration?: Pick<CalibrationResult, 'params' | 'uncertainty'> | null
): AcceptanceResult {
  const base = { id: c.id, name: c.name, kind: c.kind, active: c.active };
  const na = (message: string): AcceptanceResult => ({
    ...base,
    verdict: 'n/a',
    from: '',
    message,
  });
  const label = (target: string) =>
    run.nodes.find((n) => n.id === target)?.label ??
    model.nodes.find((n) => n.id === target)?.visual.label ??
    target;
  switch (c.kind) {
    case 'fit':
    case 'validation': {
      const o = model._observations?.find((x) => x.id === c.obsId);
      if (!o?.target) return na('Those observations are gone, or not compared with a symbol.');
      const sim = seriesOf(run, o.target);
      if (!sim) return na(`The run has no series for ${o.target}.`);
      const h = c.holdoutFrom;
      const keep = (t: number) =>
        c.kind === 'validation' ? t >= (h ?? Infinity) : h === undefined || t < h;
      const idx = o.times.flatMap((t, i) => (keep(t) ? [i] : []));
      if (!idx.length)
        return na(
          c.kind === 'validation'
            ? `No observations at or after t = ${h}.`
            : 'No observations to fit.'
        );
      const s = statistic(
        c.statistic,
        run,
        sim,
        idx.map((i) => o.times[i]!),
        idx.map((i) => o.values[i]!)
      );
      const margin = cmp(s.value, c.op, c.threshold);
      const where =
        c.kind === 'validation'
          ? `held-out observations from t = ${h}`
          : h === undefined
            ? 'all observations'
            : `observations before t = ${h}`;
      return {
        ...base,
        verdict: judge(margin),
        value: s.value,
        margin,
        from: `${STAT_LABEL[c.statistic]} of the run against ${o.name}, ${where} (n = ${s.n})`,
        message: `${STAT_LABEL[c.statistic]} ${fmt(s.value)} ${c.op === '>=' ? '≥' : '≤'} ${fmt(c.threshold)}`,
      };
    }
    case 'bounds': {
      const v = seriesOf(run, c.target);
      if (!v) return na(`The run has no series for ${c.target}.`);
      let lo = Infinity;
      let hi = -Infinity;
      for (let i = 0; i < v.length; i++) {
        lo = Math.min(lo, v[i]!);
        hi = Math.max(hi, v[i]!);
      }
      const margin = Math.min(
        c.min === undefined ? Infinity : lo - c.min,
        c.max === undefined ? Infinity : c.max - hi
      );
      return {
        ...base,
        verdict: judge(margin === Infinity ? NaN : margin),
        value: margin < 0 && c.min !== undefined && lo < c.min ? lo : hi,
        margin,
        from: `the run's lowest (${fmt(lo)}) and highest (${fmt(hi)}) ${label(c.target)}`,
        message: `${label(c.target)} stays within ${c.min ?? '−∞'} – ${c.max ?? '∞'}`,
      };
    }
    case 'balance': {
      const b = balanceError(run);
      if (!b.worst) return na('No storage has flows to balance.');
      const margin = c.tolerance - b.error;
      return {
        ...base,
        verdict: judge(margin),
        value: b.error,
        margin,
        from: `each storage's change against its flows in and out over the run (worst: ${b.worst})`,
        message: `Balance error ${fmt(b.error)} ≤ ${fmt(c.tolerance)}`,
      };
    }
    case 'steady': {
      const v = seriesOf(run, c.target);
      if (!v) return na(`The run has no series for ${c.target}.`);
      const xs: number[] = [];
      for (let i = 0; i < v.length; i++) if (run.times[i]! >= c.from) xs.push(v[i]!);
      if (xs.length < 2) return na(`The run has too few samples after t = ${c.from}.`);
      const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
      const range = (Math.max(...xs) - Math.min(...xs)) / Math.max(Math.abs(mean), 1e-12);
      return {
        ...base,
        verdict: judge(c.tolerance - range),
        value: range,
        margin: c.tolerance - range,
        from: `the range of ${label(c.target)} from t = ${c.from}, relative to its mean`,
        message: `${label(c.target)} steady from t = ${c.from} (varies ${fmt(range * 100)} %, allowed ${fmt(c.tolerance * 100)} %)`,
      };
    }
    case 'peak': {
      const v = seriesOf(run, c.target);
      if (!v) return na(`The run has no series for ${c.target}.`);
      let at = 0;
      for (let i = 1; i < v.length; i++) if (v[i]! > v[at]!) at = i;
      const t = run.times[at]!;
      const margin = Math.min(t - c.window[0], c.window[1] - t);
      return {
        ...base,
        verdict: judge(margin),
        value: t,
        margin,
        from: `the time of ${label(c.target)}'s highest value in the run`,
        message: `${label(c.target)} peaks at t = ${fmt(t)}, window ${c.window[0]} – ${c.window[1]}`,
      };
    }
    case 'period': {
      const v = seriesOf(run, c.target);
      if (!v) return na(`The run has no series for ${c.target}.`);
      const p = oscillationPeriod(run.times, v);
      if (!Number.isFinite(p))
        return {
          ...base,
          verdict: 'fail',
          from: `mean crossings of ${label(c.target)} in the second half of the run`,
          message: `${label(c.target)} does not oscillate (fewer than two cycles)`,
        };
      const margin = Math.min(p - c.range[0], c.range[1] - p);
      return {
        ...base,
        verdict: judge(margin),
        value: p,
        margin,
        from: `mean crossings of ${label(c.target)} in the second half of the run`,
        message: `Period ${fmt(p)}, allowed ${c.range[0]} – ${c.range[1]}`,
      };
    }
    case 'parsimony': {
      const fitted = Object.values(marksOf(model)).filter((m) => m.by === 'calibration').length;
      const n = calibration?.params?.length ?? fitted;
      return {
        ...base,
        verdict: judge(c.maxParams - n),
        value: n,
        margin: c.maxParams - n,
        from: calibration?.params
          ? 'the values fitted by the last calibration'
          : 'inputs marked as set by calibration',
        message: `${n} fitted values ≤ ${c.maxParams}`,
      };
    }
    case 'identifiability': {
      const u = calibration?.uncertainty;
      const ps = calibration?.params;
      if (!u || !ps) return na('Needs a calibration with estimable uncertainty.');
      let r = 0;
      for (let i = 0; i < ps.length; i++)
        for (let j = i + 1; j < ps.length; j++)
          r = Math.max(r, Math.abs(u.correlation[i]?.[j] ?? 0));
      const rel = Math.max(
        0,
        ...ps.map((p) => (p.se === null || p.after === 0 ? Infinity : p.se / Math.abs(p.after)))
      );
      const margins = [
        c.maxCorrelation === undefined ? Infinity : c.maxCorrelation - r,
        c.maxRelSe === undefined ? Infinity : c.maxRelSe - rel,
      ];
      const margin = Math.min(...margins);
      return {
        ...base,
        verdict: judge(margin === Infinity ? NaN : margin),
        value: margins[0]! <= margins[1]! ? r : rel,
        margin,
        from: 'the last calibration’s correlation and standard errors (linearised, #45)',
        message: `Largest |correlation| ${fmt(r)}${c.maxCorrelation !== undefined ? ` ≤ ${c.maxCorrelation}` : ''}; largest relative standard error ${fmt(rel)}${c.maxRelSe !== undefined ? ` ≤ ${c.maxRelSe}` : ''}`,
      };
    }
  }
}

const fmt = (v: number) => (Number.isFinite(v) ? Number(v.toPrecision(4)).toString() : String(v));

export function evaluateAcceptance(
  model: StudioModel,
  run: RunLike,
  calibration?: Pick<CalibrationResult, 'params' | 'uncertainty'> | null
): AcceptanceReport {
  const results = (model._acceptance ?? []).map((c) => evaluateOne(c, model, run, calibration));
  const act = results.filter((r) => r.active);
  const passed = act.filter((r) => r.verdict === 'pass').length;
  const failed = act.filter((r) => r.verdict === 'fail').length;
  const notApplicable = act.filter((r) => r.verdict === 'n/a').length;
  return {
    results,
    passed,
    failed,
    notApplicable,
    accepted: act.length > 0 && passed === act.length,
  };
}

export const MORIASI_2007 =
  'Moriasi et al. (2007), Model evaluation guidelines for systematic quantification of accuracy in watershed simulations, Trans. ASABE 50(3): “satisfactory” is NSE > 0.50 and |PBIAS| < 25 % for streamflow.';

/**
 * Defaults offered from the data (#58): for each compared series, NSE ≥ 0.5
 * and |PBIAS| ≤ 25 %, with the citation. They start inactive: the person
 * accepts or changes them.
 */
export function suggestedCriteria(model: StudioModel, at: string): AcceptanceCriterion[] {
  const by: Provenance = {
    by: 'user',
    at,
    why: 'Suggested default, not yet approved',
    source: MORIASI_2007,
  };
  const taken = new Set((model._acceptance ?? []).map((c) => c.id));
  const id = (base: string) => {
    let k = base;
    for (let i = 2; taken.has(k); i++) k = `${base}-${i}`;
    taken.add(k);
    return k;
  };
  return (model._observations ?? [])
    .filter((o) => o.target)
    .flatMap((o): AcceptanceCriterion[] => [
      {
        id: id(`nse-${o.id}`),
        name: `NSE of ${o.name} ≥ 0.5`,
        active: false,
        by,
        kind: 'fit',
        obsId: o.id,
        statistic: 'nse',
        op: '>=',
        threshold: 0.5,
      },
      {
        id: id(`pbias-${o.id}`),
        name: `|PBIAS| of ${o.name} ≤ 25 %`,
        active: false,
        by,
        kind: 'fit',
        obsId: o.id,
        statistic: 'abs-pbias',
        op: '<=',
        threshold: 25,
      },
    ]);
}

/**
 * Calibration to observations (FR-CAL-001, ADR 0008, issue #32): flow rates,
 * and also starting levels, held inputs, capacities, thresholds and forcing
 * parameters (`parameters.ts`).
 *
 * Least squares over θ, where θ = ln x for a parameter that must stay
 * positive (a rate) and x / s otherwise, each clamped to its bounds; solved
 * by Levenberg–Marquardt with a forward-difference Jacobian. Every residual
 * evaluation is a real run on the pinned kernel; the app only chooses the
 * next values. Each observed series is scaled by its own spread, so series
 * in different units weigh alike. Observations from a hold-out time on are
 * left out of the fit and reported separately, as validation.
 */
import { canonicalJson, toKernelModel } from '../model/kernel-json.ts';
import { markInputs } from '../model/provenance.ts';
import { cloneModel, type StudioModel } from '../model/types.ts';
import { observationsInModelUnits, unitIssues } from '../model/unit-checks.ts';
import type { GsskKernel } from '../sim/gssk.ts';
import { columnsFor } from '../sim/run.ts';
import { afterFit, screen, type IdentifiabilityReport } from './identifiability.ts';
import { compareModels, parameterUncertainty, type Comparison } from './inference.ts';
import { LevenbergMarquardt, type LmStop } from './lm.ts';
import {
  clamp,
  getParam,
  keyOf,
  resolveParam,
  setParam,
  transformFor,
  type FitParam,
  type FitParamSpec,
  type Transform,
} from './parameters.ts';
import { fitSeries, interpolate, type FitStats } from './stats.ts';

export interface CalibratedRate {
  edgeId: string;
  before: number;
  after: number;
  /** Linearised standard error of k at the optimum, or null if not estimable. */
  se: number | null;
  /**
   * Approximate 95% interval for k: exp(ln k ± t·se) from the log-rate fit,
   * so it stays positive and is not symmetric. Null if not estimable.
   */
  interval?: [number, number] | null;
  /** False when the observations barely change with this rate. */
  informed: boolean;
}

/** Any fitted parameter (issue #32), rates included. */
export interface CalibratedParam {
  key: string;
  label: string;
  before: number;
  after: number;
  /** Delta-method standard error at the optimum, or null if not estimable. */
  se: number | null;
  /** Approximate 95% interval, on the scale it was fitted on. Null if not estimable. */
  interval: [number, number] | null;
  informed: boolean;
  /** Set when it ended at one of its bounds. */
  atBound?: 'lo' | 'hi';
}

export interface SeriesFit {
  obsId: string;
  name: string;
  target: string;
  before: FitStats;
  after: FitStats;
  /** On the held-out observations only (issue #32); absent without a hold-out. */
  holdout?: { before: FitStats; after: FitStats };
}

export interface CalibrationOptions {
  /** Leave observations at or after this time out of the fit, and validate on them. */
  holdoutFrom?: number;
  /**
   * Start the search from these values (by parameter key) instead of the
   * model's own (#59, multi-start). "Before" in the result still means the
   * model as given.
   */
  start?: Record<string, number>;
}

export interface CalibrationResult {
  /** The fitted flow rates, as before issue #32 (a subset of `params`). */
  rates: CalibratedRate[];
  /** Every fitted parameter, in the order chosen (always set by a calibration run). */
  params?: CalibratedParam[];
  /** The hold-out time, when one was used; points before it were fitted. */
  holdoutFrom?: number;
  fits: SeriesFit[];
  sseBefore: number;
  sseAfter: number;
  iterations: number;
  /** Kernel runs used. */
  runs: number;
  stop: LmStop;
  /** The model with the calibrated rates; the caller decides whether to keep it. */
  model: StudioModel;
  /** Joint uncertainty of the fitted parameters on their fitting scales (#45), or null if not estimable. */
  uncertainty?: {
    level: number;
    /** Residual degrees of freedom, n − p. */
    df: number;
    /** Correlation of the fitted parameters (θ), in the order of `params`. */
    correlation: number[][];
    assumptions: string[];
  } | null;
  /**
   * The calibrated model against the starting one, on the same observations.
   * The starting model is the calibrated one with these rates fixed, so the
   * nesting is declared and a likelihood-ratio test applies.
   */
  comparison?: Comparison;
  /** What the data could and could not pin down, at the optimum (#63). */
  identifiability?: IdentifiabilityReport;
}

export const ASSUMPTIONS = [
  'Residuals are independent and Gaussian with one variance, after each series is divided by its spread.',
  'The model is close to linear in the fitted parameters (log-rates, and other values on their own scale) near the optimum (linearised intervals).',
  'Observations are not autocorrelated; series sampled densely in time usually are, which makes intervals too narrow.',
];

export class CalibrationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CalibrationError';
  }
}

/** Every-step trajectories of the given targets (node ids or `flow:<edge>`). */
export function trajectories(
  kernel: GsskKernel,
  model: StudioModel,
  targets: readonly string[]
): { times: Float64Array; series: Map<string, Float64Array> } {
  const inst = kernel.init(canonicalJson(toKernelModel(model)));
  try {
    const steps = Math.max(1, Math.round((inst.tEnd - inst.tStart) / inst.dt));
    const cols = columnsFor(model, inst);
    const pick = targets.map((t) =>
      t.startsWith('flow:')
        ? { t, flow: true, i: inst.edgeIds.indexOf(t.slice(5)) }
        : { t, flow: false, i: cols.get(t) ?? -1 }
    );
    const times = new Float64Array(steps + 1);
    const series = new Map(pick.map((p) => [p.t, new Float64Array(steps + 1)]));
    const state = new Float64Array(inst.nodeIds.length);
    const flows = new Float64Array(inst.edgeIds.length);
    const record = (s: number) => {
      inst.stateInto(state);
      inst.flowsInto(flows);
      times[s] = inst.tStart + s * inst.dt;
      for (const p of pick)
        (series.get(p.t) as Float64Array)[s] =
          p.i < 0 ? NaN : ((p.flow ? flows : state)[p.i] ?? NaN);
    };
    record(0);
    for (let s = 1; s <= steps; s++) {
      inst.step();
      record(s);
    }
    return { times, series };
  } finally {
    inst.free();
  }
}

function spread(v: readonly number[]): number {
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length);
  if (sd > 0) return sd;
  const mag = v.reduce((a, b) => a + Math.abs(b), 0) / v.length;
  return mag > 0 ? mag : 1;
}

export class CalibrationSession {
  readonly maxIterations: number;
  private readonly kernel: GsskKernel;
  private readonly model: StudioModel;
  private readonly params: FitParam[];
  private readonly transforms: Transform[];
  private readonly before: number[];
  private readonly lm: LevenbergMarquardt;
  private readonly obs: NonNullable<StudioModel['_observations']>;
  private readonly targets: string[];
  private readonly sse0: number;
  private readonly holdoutFrom: number | undefined;
  private readonly residualFn: (theta: readonly number[]) => number[];
  /** Each compared series' spread, the scale its residuals are divided by. */
  readonly seriesScales: { obsId: string; target: string; scale: number }[];

  /**
   * `specs` names what to fit: an edge id (its rate, as before issue #32) or
   * a parameter key from `candidateParams`, with optional bounds.
   */
  constructor(
    kernel: GsskKernel,
    model: StudioModel,
    specs: readonly FitParamSpec[],
    maxIterations = 40,
    options: CalibrationOptions = {}
  ) {
    this.kernel = kernel;
    this.model = model;
    this.maxIterations = maxIterations;
    // Issue #62: a fit can hide a unit error behind an absurd rate, so units come first.
    const unitErrors = unitIssues(model).filter((i) => i.severity === 'error');
    if (unitErrors.length) {
      throw new CalibrationError(
        `Fix the units before calibrating: ${unitErrors.map((i) => i.message).join(' ')}`
      );
    }
    const known = new Set([
      ...model.nodes.map((n) => n.id),
      ...model.edges.map((e) => `flow:${e.id}`),
    ]);
    // Compatible units are converted into the target's unit (ML → m³, kWh → MJ).
    this.obs = observationsInModelUnits(model).filter(
      (o) => o.target && known.has(o.target) && o.times.length > 0
    );
    if (this.obs.length === 0) {
      throw new CalibrationError(
        'Compare at least one observation series with a symbol first (Observations).'
      );
    }
    if (specs.length === 0)
      throw new CalibrationError('Choose at least one rate or other value to calibrate.');
    const h = options.holdoutFrom;
    this.holdoutFrom = h !== undefined && Number.isFinite(h) ? h : undefined;
    const fitted = (t: number) => this.holdoutFrom === undefined || t < this.holdoutFrom;
    if (!this.obs.some((o) => o.times.some(fitted)))
      throw new CalibrationError(
        `Every observation is at or after the hold-out time ${this.holdoutFrom}: move it later.`
      );
    this.params = specs.map((spec) => {
      const p = resolveParam(model, spec);
      if (p) return p;
      const key = keyOf(spec);
      const edge = /^edge:(.+):params\.k$/.exec(key)?.[1];
      if (edge !== undefined) {
        const e = model.edges.find((x) => x.id === edge);
        if (!e) throw new CalibrationError(`No flow “${edge}”.`);
        throw new CalibrationError(
          `Flow “${edge}” has k = ${e.params.k}; only positive rates can be calibrated.`
        );
      }
      throw new CalibrationError(`“${key}” is not something calibration can fit in this model.`);
    });
    this.before = this.params.map((p) => getParam(model, p.key) ?? NaN);
    this.transforms = this.params.map((p, i) => transformFor(p, this.before[i] ?? 0));
    this.targets = [...new Set(this.obs.map((o) => o.target as string))];
    const scales = this.obs.map((o) => spread(o.values));
    const residuals = (theta: readonly number[]): number[] => {
      const run = trajectories(this.kernel, this.withTheta(theta), this.targets);
      const out: number[] = [];
      this.obs.forEach((o, j) => {
        const sim = run.series.get(o.target as string);
        o.times.forEach((t, i) => {
          if (!fitted(t)) return;
          const v = sim ? interpolate(run.times, sim, t) : NaN;
          // Points outside the run carry no information either way.
          if (Number.isFinite(v)) out.push((v - (o.values[i] ?? 0)) / (scales[j] ?? 1));
        });
      });
      // A diverged run must not look like a good fit.
      return out.map((v) => (Number.isFinite(v) ? v : 1e6));
    };
    this.residualFn = residuals;
    this.seriesScales = this.obs.map((o, j) => ({
      obsId: o.id,
      target: o.target as string,
      scale: scales[j] ?? 1,
    }));
    const theta0 = this.params.map((p, i) =>
      this.transforms[i]!.toTheta(clamp(p, this.before[i]!))
    );
    const start = options.start;
    const startTheta = start
      ? this.params.map((p, i) => {
          const v = start[p.key];
          return v === undefined || !Number.isFinite(v)
            ? (theta0[i] ?? 0)
            : this.transforms[i]!.toTheta(clamp(p, v));
        })
      : theta0;
    this.lm = new LevenbergMarquardt(residuals, startTheta, { maxIterations });
    this.sse0 =
      startTheta === theta0 ? this.lm.state.sse : residuals(theta0).reduce((a, v) => a + v * v, 0);
  }

  /** The parameters being fitted, resolved (scale, bounds). */
  get fitParams(): readonly FitParam[] {
    return this.params;
  }

  /** Their values in the model as given. */
  get startValues(): number[] {
    return [...this.before];
  }

  /** The observations compared, in the model's units, and the hold-out time. */
  get observations(): { obs: NonNullable<StudioModel['_observations']>; holdoutFrom?: number } {
    return {
      obs: this.obs,
      ...(this.holdoutFrom !== undefined ? { holdoutFrom: this.holdoutFrom } : {}),
    };
  }

  /**
   * Scaled residuals of the fitted observations at these values (one kernel
   * run), for a likelihood (#66). A diverged run gives residuals of 10⁶.
   */
  residualsFor(values: readonly number[]): number[] {
    return this.residualFn(
      this.params.map((p, i) => this.transforms[i]!.toTheta(clamp(p, values[i] ?? NaN)))
    );
  }

  /** The model with these values set (unrounded beyond 12 figures). */
  modelWith(values: readonly number[]): StudioModel {
    return this.withValues(values);
  }

  /** The values θ stands for, each clamped to its bounds. */
  private values(theta: readonly number[]): number[] {
    return this.params.map((p, i) => clamp(p, this.transforms[i]!.fromTheta(theta[i] ?? 0)));
  }

  private withValues(xs: readonly number[]): StudioModel {
    const m = cloneModel(this.model);
    this.params.forEach((p, i) => setParam(m, p.key, Number((xs[i] ?? NaN).toPrecision(12))));
    return m;
  }

  private withTheta(theta: readonly number[]): StudioModel {
    return this.withValues(this.values(theta));
  }

  get done(): boolean {
    return this.lm.done;
  }

  /** Residuals in the fit (observations inside the run, before any hold-out). */
  get residualCount(): number {
    return this.lm.residualCount;
  }

  /**
   * Identifiability at the current point (#63): before advancing, the screen
   * of the starting values. One kernel run per parameter.
   */
  screen(): IdentifiabilityReport {
    return screen(this.lm.jacobianAtOptimum(), this.params, 'before');
  }

  get progress(): { iteration: number; maxIterations: number; sse: number } {
    return {
      iteration: this.lm.state.iteration,
      maxIterations: this.maxIterations,
      sse: this.lm.state.sse,
    };
  }

  /** Iterate for about `budgetMs` (at least one iteration). */
  advance(budgetMs = Infinity): void {
    const deadline = performance.now() + budgetMs;
    do this.lm.iterate();
    while (!this.lm.done && performance.now() < deadline);
  }

  result(): CalibrationResult {
    const s = this.lm.state;
    const after = this.values(s.theta);
    const seTheta = this.lm.standardErrors();
    const Jopt = this.lm.jacobianAtOptimum();
    const u = parameterUncertainty(Jopt, s.sse, s.theta, 0.95);
    const n = Jopt.length;
    const what = this.params.every((p) => p.group === 'rates') ? 'rates' : 'values';
    const comparison = compareModels(
      { name: `starting ${what}`, sse: this.sse0, n, p: 0 },
      { name: `calibrated ${what}`, sse: s.sse, n, p: s.theta.length },
      { reduced: `starting ${what}` }
    );
    const J = this.lm.jacobian;
    const colNorm = (j: number) => Math.sqrt(J.reduce((a, row) => a + (row[j] ?? 0) ** 2, 0));
    const norms = this.params.map((_, j) => colNorm(j));
    const biggest = Math.max(...norms, 0);
    // Six significant figures: far finer than any standard error a fit supports.
    const rounded = after.map((x) => Number(x.toPrecision(6)));
    const model = this.withValues(rounded);
    // What the fit changed is now the calibration's (§5.7): a forcing is marked whole.
    const changed = this.params.filter((_, i) => rounded[i] !== this.before[i]);
    markInputs(
      model,
      [...new Set(changed.map((p) => p.key.replace(/^((?:node|edge):.+?:forcing)\..*$/, '$1')))],
      { by: 'calibration', at: new Date().toISOString() }
    );
    const fitsOf = (m: StudioModel, keep: (t: number) => boolean) => {
      const run = trajectories(this.kernel, m, this.targets);
      return this.obs.map((o) => {
        const idx = o.times.flatMap((t, i) => (keep(t) ? [i] : []));
        return fitSeries(
          run.times,
          run.series.get(o.target as string) ?? [],
          idx.map((i) => o.times[i]!),
          idx.map((i) => o.values[i]!)
        );
      });
    };
    const h = this.holdoutFrom;
    const inFit = (t: number) => h === undefined || t < h;
    const b = fitsOf(this.model, inFit);
    const a = fitsOf(model, inFit);
    const hb = h === undefined ? undefined : fitsOf(this.model, (t) => t >= h);
    const ha = h === undefined ? undefined : fitsOf(model, (t) => t >= h);
    const params: CalibratedParam[] = this.params.map((p, j) => {
      const th = s.theta[j] ?? 0;
      const tr = this.transforms[j]!;
      const se = seTheta?.[j];
      const iv = u?.intervals[j];
      const x = rounded[j] ?? NaN;
      const atBound =
        p.lo !== undefined && x <= p.lo ? 'lo' : p.hi !== undefined && x >= p.hi ? 'hi' : undefined;
      return {
        key: p.key,
        label: p.label,
        before: this.before[j] ?? NaN,
        after: x,
        se: se === undefined || se === null ? null : Math.abs(tr.slope(th)) * se,
        interval: iv
          ? ([tr.fromTheta(iv[0]), tr.fromTheta(iv[1])].sort((m1, m2) => m1 - m2) as [
              number,
              number,
            ])
          : null,
        informed: biggest > 0 && (norms[j] ?? 0) > biggest * 1e-6,
        ...(atBound ? { atBound } : {}),
      };
    });
    return {
      rates: params.flatMap((x) => {
        const edgeId = /^edge:(.+):params\.k$/.exec(x.key)?.[1];
        return edgeId === undefined
          ? []
          : [
              {
                edgeId,
                before: x.before,
                after: x.after,
                se: x.se,
                interval: x.interval,
                informed: x.informed,
              },
            ];
      }),
      params,
      ...(h !== undefined ? { holdoutFrom: h } : {}),
      fits: this.obs.map((o, i) => ({
        obsId: o.id,
        name: o.name,
        target: o.target as string,
        before: b[i] as FitStats,
        after: a[i] as FitStats,
        ...(hb && ha ? { holdout: { before: hb[i] as FitStats, after: ha[i] as FitStats } } : {}),
      })),
      sseBefore: this.sse0,
      sseAfter: s.sse,
      iterations: s.iteration,
      runs: s.evaluations,
      stop: s.stop,
      model,
      uncertainty: u
        ? { level: u.level, df: u.df, correlation: u.correlation, assumptions: ASSUMPTIONS }
        : null,
      comparison,
      identifiability: afterFit(
        Jopt,
        this.params.map((p, j) => ({
          key: p.key,
          label: p.label,
          scale: p.scale,
          after: params[j]!.after,
          se: params[j]!.se,
          interval: params[j]!.interval,
        })),
        u?.correlation ?? null
      ),
    };
  }
}

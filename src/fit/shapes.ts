/**
 * Choosing an input's shape from data (issue #32, ADR 0027). For a source or
 * constant, fit each candidate waveform (step, sine, square, sawtooth, table)
 * to the observations and rank them by AIC and BIC on the residuals, so the
 * data suggest whether a bill is a step, a sawtooth or seasonal.
 *
 * Every fit is a real kernel run through `CalibrationSession`. The levels
 * (v0 and v1, mean and amplitude, table values) are fitted by
 * Levenberg–Marquardt. Timing (t_on, period, phase, duty) is searched on a
 * grid first, because a forward difference cannot see an edge move between
 * two time steps; a pattern search then refines it from the best grid
 * point, refitting the levels at each trial. Searched timing counts as
 * fitted parameters in AIC and BIC.
 */
import { evaluateForcing } from '../model/forcing.ts';
import { markInputs } from '../model/provenance.ts';
import { observationsInModelUnits } from '../model/unit-checks.ts';
import { cloneModel, type Forcing, type StudioModel } from '../model/types.ts';
import type { GsskKernel } from '../sim/gssk.ts';
import { CalibrationError, CalibrationSession, type CalibrationResult } from './calibrate.ts';
import { gaussianCriteria, type Criteria } from './inference.ts';

export const SHAPES = ['step', 'sine', 'square', 'sawtooth', 'table'] as const;
export type Shape = (typeof SHAPES)[number];

export const SHAPE_LABELS: Record<Shape, string> = {
  step: 'Step',
  sine: 'Sine (seasonal)',
  square: 'Square (on and off)',
  sawtooth: 'Sawtooth (builds then resets)',
  table: 'Table (free points)',
};

export interface ShapeFit extends Criteria {
  shape: Shape;
  /** The best forcing found for this shape, ready to put on the node. */
  forcing: Forcing;
  /** Scaled SSE at the best fit (each series divided by its spread). */
  sse: number;
  /** Observations fitted. */
  n: number;
  /** Parameters estimated, searched timing included. */
  p: number;
  /** AIC and BIC above the best shape's (0 for the best). */
  deltaAic: number;
  deltaBic: number;
  /** Akaike weight: the relative support for this shape among those compared. */
  weight: number;
  /** Fit statistics per observed series, for the report. */
  fits: CalibrationResult['fits'];
}

export interface ShapeComparison {
  nodeId: string;
  /** Best first, by AIC. */
  shapes: ShapeFit[];
  preferredByAic: Shape;
  preferredByBic: Shape;
  /** Kernel runs used. */
  runs: number;
}

export interface ShapeOptions {
  shapes?: readonly Shape[];
  /** Points in the table candidate; default from the number of observations. */
  tableKnots?: number;
  /** Leave observations from this time on out, as in a calibration. */
  holdoutFrom?: number;
}

interface Candidate {
  shape: Shape;
  forcing: Forcing;
  /** Forcing fields LM fits. */
  fit: string[];
  /** Searched timing fields, counted as parameters. */
  searched: number;
}

interface Best {
  cand: Candidate;
  result: CalibrationResult;
}

const range = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));

/** Where the fitted observations start and end, how many there are, and their typical spacing. */
function observedSpan(m: StudioModel, holdoutFrom: number | undefined) {
  const times = observationsInModelUnits(m)
    .filter((o) => o.target)
    .flatMap((o) => o.times)
    .filter((t) => holdoutFrom === undefined || t < holdoutFrom)
    .sort((a, b) => a - b);
  if (times.length < 2)
    throw new CalibrationError('Compare at least two observations with a symbol first.');
  const t0 = times[0] as number;
  const t1 = times[times.length - 1] as number;
  const gaps = times
    .slice(1)
    .map((t, i) => t - (times[i] as number))
    .filter((g) => g > 0);
  gaps.sort((a, b) => a - b);
  return { t0, t1, n: times.length, gap: gaps[Math.floor(gaps.length / 2)] ?? t1 - t0 };
}

/** A typical level and spread for the node's input: from its own observations if it has any. */
function scaleOf(m: StudioModel, nodeId: string): { level: number; spread: number } {
  const own = observationsInModelUnits(m).filter((o) => o.target === nodeId);
  const vs = own.flatMap((o) => o.values);
  if (vs.length > 1) {
    const mean = vs.reduce((a, b) => a + b, 0) / vs.length;
    const sd = Math.sqrt(vs.reduce((a, b) => a + (b - mean) ** 2, 0) / vs.length);
    return { level: mean, spread: sd > 0 ? sd : Math.abs(mean) / 2 || 1 };
  }
  const n = m.nodes.find((x) => x.id === nodeId);
  if (!n) return { level: 0, spread: 1 };
  if (!n.forcing) return { level: n.value, spread: Math.abs(n.value) / 2 || 1 };
  const { t_start: a, t_end: b } = m.config;
  const vals = range(41, (i) =>
    evaluateForcing(n.forcing as Forcing, a + ((b - a) * i) / 40, m.config)
  );
  const mean = vals.reduce((x, y) => x + y, 0) / vals.length;
  const sd = Math.sqrt(vals.reduce((x, y) => x + (y - mean) ** 2, 0) / vals.length);
  return { level: mean, spread: sd > 0 ? sd : Math.abs(mean) / 2 || 1 };
}

/** The number of table points: about one per four observations, between 3 and 12. */
export function defaultTableKnots(observations: number): number {
  return Math.max(3, Math.min(12, Math.round(observations / 4)));
}

/** Table times: `k` points evenly over the observed span. */
export function tableTimes(t0: number, t1: number, k: number): number[] {
  return range(k, (i) => Number((t0 + ((t1 - t0) * i) / (k - 1)).toPrecision(12)));
}

/**
 * Fit and rank candidate shapes for the input `nodeId`. Resumable like a
 * calibration: `advance` works for about a time budget, so a worker can
 * report progress and honour a cancel.
 */
export class ShapeSession {
  private readonly kernel: GsskKernel;
  private readonly model: StudioModel;
  private readonly nodeId: string;
  private readonly holdoutFrom: number | undefined;
  private readonly queue: (() => void)[] = [];
  private readonly best = new Map<Shape, Best>();
  private readonly shapes: readonly Shape[];
  private total = 0;
  private runs = 0;

  constructor(kernel: GsskKernel, model: StudioModel, nodeId: string, options: ShapeOptions = {}) {
    this.kernel = kernel;
    this.nodeId = nodeId;
    this.holdoutFrom = options.holdoutFrom;
    const node = model.nodes.find((n) => n.id === nodeId);
    if (!node) throw new CalibrationError(`No symbol “${nodeId}”.`);
    if (node.type !== 'source' && node.type !== 'constant')
      throw new CalibrationError('Only a source or a constant has an input shape to choose.');
    this.model = cloneModel(model);
    this.shapes = options.shapes?.length ? options.shapes : SHAPES;
    const span = observedSpan(this.model, this.holdoutFrom);
    const { level, spread } = scaleOf(this.model, nodeId);
    const amp = spread * Math.SQRT2;
    for (const shape of this.shapes) {
      switch (shape) {
        case 'step': {
          // Onsets strictly inside the observed span; a refinement follows round the best.
          const k = 12;
          const onsets = range(k, (i) => span.t0 + ((span.t1 - span.t0) * (i + 0.5)) / k);
          for (const t_on of onsets)
            this.push({
              shape,
              forcing: { waveform: 'step', t_on, v0: level - spread, v1: level + spread },
              fit: ['v0', 'v1'],
              searched: 1,
            });
          this.queueSearch(shape, span.t0, span.t1, span.gap, (span.t1 - span.t0) / k);
          break;
        }
        case 'sine':
        case 'square':
        case 'sawtooth': {
          const periods = periodGrid(span.gap, span.t1 - span.t0);
          const duties = shape === 'square' ? [0.5] : [undefined];
          const phases = shape === 'sine' ? 4 : 8;
          for (const period of periods)
            for (const duty of duties)
              for (let j = 0; j < phases; j++)
                this.push({
                  shape,
                  forcing: {
                    waveform: shape,
                    mean: level,
                    amplitude: amp,
                    period,
                    phase: Number(((period * j) / phases).toPrecision(12)),
                    ...(duty !== undefined ? { duty } : {}),
                  },
                  fit: ['mean', 'amplitude'],
                  searched: shape === 'square' ? 3 : 2,
                });
          this.queueSearch(shape, span.t0, span.t1, span.gap, span.t1 - span.t0);
          break;
        }
        case 'table': {
          const k = options.tableKnots ?? defaultTableKnots(span.n);
          this.push({
            shape,
            forcing: {
              waveform: 'table',
              times: tableTimes(span.t0, span.t1, k),
              values: range(k, () => level),
              interpolation: 'linear',
              extrapolation: 'hold',
            },
            fit: range(k, (i) => `values.${i}`),
            searched: 0,
          });
          break;
        }
      }
    }
  }

  private push(c: Candidate): void {
    this.queue.push(() => this.tryCandidate(c));
    this.total++;
  }

  private withForcing(f: Forcing): StudioModel {
    const m = cloneModel(this.model);
    const n = m.nodes.find((x) => x.id === this.nodeId);
    if (n) n.forcing = f;
    return m;
  }

  private tryCandidate(c: Candidate, maxIterations = 20): void {
    const m = this.withForcing(c.forcing);
    const specs = c.fit.map((f) => `node:${this.nodeId}:forcing.${f}`);
    const cal = new CalibrationSession(
      this.kernel,
      m,
      specs,
      maxIterations,
      this.holdoutFrom === undefined ? {} : { holdoutFrom: this.holdoutFrom }
    );
    while (!cal.done) cal.advance();
    const result = cal.result();
    this.runs += result.runs;
    const fitted = result.model.nodes.find((x) => x.id === this.nodeId)?.forcing ?? c.forcing;
    const prev = this.best.get(c.shape);
    if (!prev || result.sseAfter < prev.result.sseAfter)
      this.best.set(c.shape, { cand: { ...c, forcing: fitted }, result });
  }

  /**
   * Pattern search on a shape's timing from its best grid point: try each
   * field a step either way, keep any improvement, halve the steps when none
   * helps. Each trial refits the levels. Queued one round at a time.
   */
  private search(
    shape: Shape,
    steps: Record<string, number>,
    minSteps: Record<string, number>,
    bounds: Record<string, [number, number]>,
    anchor?: number
  ): void {
    const b = this.best.get(shape);
    if (!b) return;
    const sse = b.result.sseAfter;
    for (const [field, step] of Object.entries(steps))
      for (const dir of [1, -1]) {
        const f = { ...b.cand.forcing } as Record<string, unknown>;
        const x = (f[field] as number) + dir * step;
        const [lo, hi] = bounds[field] ?? [-Infinity, Infinity];
        if (!(x > lo && x < hi)) continue;
        f[field] = Number(x.toPrecision(12));
        if (field === 'period' && anchor !== undefined) {
          // Keep the cycle nearest the middle of the data where it is, so a
          // change of period stretches about the middle, not the start.
          const p0 = b.cand.forcing.period as number;
          const ph = b.cand.forcing.phase ?? 0;
          const k = Math.round((anchor - ph) / p0);
          f.phase = Number((ph + k * p0 - k * x).toPrecision(12));
        }
        this.tryCandidate({ ...b.cand, forcing: f as unknown as Forcing });
      }
    const improved = (this.best.get(shape)?.result.sseAfter ?? sse) < sse;
    const next = improved
      ? steps
      : Object.fromEntries(Object.entries(steps).map(([k, v]) => [k, v / 2]));
    if (Object.entries(next).some(([k, v]) => v >= (minSteps[k] ?? 0))) {
      this.queue.unshift(() => this.search(shape, next, minSteps, bounds, anchor));
      this.total++;
    }
  }

  /** Queue the timing search for a shape once its grid is done. */
  private queueSearch(shape: Shape, t0: number, t1: number, gap: number, width: number): void {
    this.queue.push(() => {
      const f = this.best.get(shape)?.cand.forcing;
      if (!f) return;
      if (shape === 'step') {
        this.search(shape, { t_on: width / 2 }, { t_on: gap / 20 }, { t_on: [t0, t1] });
        return;
      }
      const period = f.period ?? width;
      const steps: Record<string, number> = { period: period * 0.1, phase: period / 16 };
      const minSteps: Record<string, number> = { period: period * 0.002, phase: period / 1000 };
      const bounds: Record<string, [number, number]> = { period: [gap, 4 * (t1 - t0)] };
      if (shape === 'square') {
        steps.duty = 0.1;
        minSteps.duty = 0.01;
        bounds.duty = [0, 1];
      }
      this.search(shape, steps, minSteps, bounds, (t0 + t1) / 2);
    });
    this.total++;
  }

  get done(): boolean {
    return this.queue.length === 0;
  }

  get progress(): { done: number; total: number } {
    return { done: this.total - this.queue.length, total: this.total };
  }

  /** Work for about `budgetMs` (at least one fit). */
  advance(budgetMs = Infinity): void {
    const deadline = performance.now() + budgetMs;
    do this.queue.shift()?.();
    while (this.queue.length && performance.now() < deadline);
  }

  result(): ShapeComparison {
    const fits = this.shapes.flatMap((shape) => {
      const b = this.best.get(shape);
      if (!b) return [];
      const n = b.result.comparison?.models[0]?.n ?? 0;
      const p = b.cand.fit.length + b.cand.searched;
      return [
        {
          shape,
          forcing: b.cand.forcing,
          sse: b.result.sseAfter,
          n,
          p,
          ...gaussianCriteria(b.result.sseAfter, n, p),
          fits: b.result.fits,
        },
      ];
    });
    if (fits.length === 0) throw new CalibrationError('No shape could be fitted.');
    const minAic = Math.min(...fits.map((f) => f.aic));
    const minBic = Math.min(...fits.map((f) => f.bic));
    const z = fits.reduce((a, f) => a + Math.exp(-(f.aic - minAic) / 2), 0);
    const shapes: ShapeFit[] = fits
      .map((f) => ({
        ...f,
        deltaAic: f.aic - minAic,
        deltaBic: f.bic - minBic,
        weight: Math.exp(-(f.aic - minAic) / 2) / z,
      }))
      .sort((a, b) => a.aic - b.aic);
    const byBic = [...shapes].sort((a, b) => a.bic - b.bic);
    return {
      nodeId: this.nodeId,
      shapes,
      preferredByAic: (shapes[0] as ShapeFit).shape,
      preferredByBic: (byBic[0] as ShapeFit).shape,
      runs: this.runs,
    };
  }
}

/**
 * Candidate periods from four observation gaps (a shorter cycle cannot be
 * seen) to the whole observed span, spaced so that the next period drifts
 * by at most half a cycle across the span: P + P²/(2·span). A finer grid
 * would only find the same basin again; the pattern search does the rest.
 */
export function periodGrid(gap: number, span: number, max = 30): number[] {
  const lo = Math.min(4 * gap, span);
  const out: number[] = [];
  for (let p = lo; p <= span * 1.0001 && out.length < max; p += (p * p) / (2 * span))
    out.push(Number(p.toPrecision(12)));
  return out;
}

/** The model with `forcing` on the input `nodeId`, marked as the calibration's (§5.7). */
export function withShape(m: StudioModel, nodeId: string, forcing: Forcing): StudioModel {
  const out = cloneModel(m);
  const n = out.nodes.find((x) => x.id === nodeId);
  if (!n) return out;
  n.forcing = structuredClone(forcing);
  markInputs(out, [`node:${nodeId}:forcing`], { by: 'calibration', at: new Date().toISOString() });
  return out;
}

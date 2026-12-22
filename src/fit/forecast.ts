/**
 * Forecasts with uncertainty bands (#64): run a calibrated model past its
 * data and show a band, not a line, saying which uncertainties it includes.
 *
 * - **Parameter uncertainty**: S parameter sets drawn from the fit's
 *   linearised distribution (#45): multivariate normal on φ, with φ = ln x for
 *   a value fitted on a log scale and φ = x otherwise, covariance from the
 *   standard errors and correlation, each draw clamped to its bounds. Each set
 *   is a real kernel run to the horizon. Seeded (NFR-DET-001).
 * - **Observation noise**, for prediction bands: each run's value plus a
 *   Gaussian draw with the fitted series' residual standard deviation,
 *   σ̂ = RMSE·√(N/(N − p)).
 * - **Future inputs are as in the model** (its forcings carried on); input
 *   scenarios are not sampled, and the band says so.
 *
 * Bands are pointwise quantiles (median, 50 % and 90 %). A back-test scores
 * coverage on held-out observations: does the 90 % band hold about 90 %?
 * The manifest records method, samples, seed and sources (NFR-HON-001).
 */
import { canonicalJson, toKernelModel } from '../model/kernel-json.ts';
import { cloneModel } from '../model/types.ts';
import { sha256Hex, type GsskKernel } from '../sim/gssk.ts';
import { uniforms } from '../sim/seeds.ts';
import type { CalibrationResult } from './calibrate.ts';
import { trajectories } from './calibrate.ts';
import { clamp, resolveParam, setParam } from './parameters.ts';
import { interpolate } from './stats.ts';

export const MAX_FORECAST_SAMPLES = 1000;
const GRID = 300;

// ---- pure helpers --------------------------------------------------------

/** Lower-triangular L with L Lᵀ = A, or null if A is not positive definite. */
export function cholesky(A: readonly (readonly number[])[]): number[][] | null {
  const n = A.length;
  const L = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j <= i; j++) {
      let s = A[i]![j]!;
      for (let k = 0; k < j; k++) s -= L[i]![k]! * L[j]![k]!;
      if (i === j) {
        if (!(s > 0)) return null;
        L[i]![i] = Math.sqrt(s);
      } else L[i]![j] = s / L[j]![j]!;
    }
  return L;
}

/** Standard normals from a uniform stream (Box–Muller). */
export function normals(u: () => number): () => number {
  let spare: number | null = null;
  return () => {
    if (spare !== null) {
      const s = spare;
      spare = null;
      return s;
    }
    const a = 1 - u();
    const b = u();
    const r = Math.sqrt(-2 * Math.log(a));
    spare = r * Math.sin(2 * Math.PI * b);
    return r * Math.cos(2 * Math.PI * b);
  };
}

/** The p-quantile of sorted values, by linear interpolation (Hyndman & Fan type 7). */
export function quantile(sorted: readonly number[], p: number): number {
  const n = sorted.length;
  if (n === 0) return NaN;
  const h = (n - 1) * p;
  const lo = Math.floor(h);
  const hi = Math.min(n - 1, lo + 1);
  return sorted[lo]! + (h - lo) * (sorted[hi]! - sorted[lo]!);
}

export interface Band {
  median: number[];
  p05: number[];
  p25: number[];
  p75: number[];
  p95: number[];
}

/** Pointwise quantiles of samples (rows = samples, columns = times). */
export function bands(samples: readonly (readonly number[])[]): Band {
  const len = samples[0]?.length ?? 0;
  const b: Band = { median: [], p05: [], p25: [], p75: [], p95: [] };
  for (let i = 0; i < len; i++) {
    const col = samples
      .map((s) => s[i]!)
      .filter(Number.isFinite)
      .sort((x, y) => x - y);
    b.p05.push(quantile(col, 0.05));
    b.p25.push(quantile(col, 0.25));
    b.median.push(quantile(col, 0.5));
    b.p75.push(quantile(col, 0.75));
    b.p95.push(quantile(col, 0.95));
  }
  return b;
}

export interface ParamDraw {
  key: string;
  label: string;
  scale: 'log' | 'linear';
  /** φ at the optimum: ln x or x. */
  mean: number;
  lo?: number;
  hi?: number;
}

/**
 * The fitted parameters' distribution on φ: mean and covariance from the
 * delta-method standard errors and the correlation of θ (φ and θ differ by a
 * constant factor per parameter, so they share a correlation).
 */
export function parameterDistribution(
  params: readonly {
    key: string;
    label: string;
    scale: 'log' | 'linear';
    after: number;
    se: number | null;
    lo?: number;
    hi?: number;
  }[],
  correlation: readonly (readonly number[])[]
): { draws: ParamDraw[]; covariance: number[][] } | null {
  const sd = params.map((p) =>
    p.se === null ? NaN : p.scale === 'log' ? p.se / Math.abs(p.after) : p.se
  );
  if (!sd.every((s) => Number.isFinite(s) && s >= 0)) return null;
  const covariance = params.map((_, i) =>
    params.map((_, j) => (correlation[i]?.[j] ?? +(i === j)) * sd[i]! * sd[j]!)
  );
  return {
    draws: params.map((p) => ({
      key: p.key,
      label: p.label,
      scale: p.scale,
      mean: p.scale === 'log' ? Math.log(p.after) : p.after,
      ...(p.lo !== undefined ? { lo: p.lo } : {}),
      ...(p.hi !== undefined ? { hi: p.hi } : {}),
    })),
    covariance,
  };
}

/** S seeded parameter sets (values, not φ). */
export function sampleParameters(
  draws: readonly ParamDraw[],
  covariance: readonly (readonly number[])[],
  samples: number,
  seed: string
): Record<string, number>[] {
  // A covariance that is singular to rounding gets a tiny ridge.
  let L = cholesky(covariance);
  if (!L) {
    const ridge = 1e-12 * Math.max(1e-300, ...covariance.map((r, i) => r[i]!));
    L = cholesky(covariance.map((r, i) => r.map((v, j) => (i === j ? v + ridge : v))));
  }
  if (!L) throw new Error('The fitted parameters’ covariance is not positive definite.');
  const z = normals(uniforms(seed));
  return Array.from({ length: samples }, () => {
    const e = draws.map(() => z());
    return Object.fromEntries(
      draws.map((d, i) => {
        let phi = d.mean;
        for (let k = 0; k <= i; k++) phi += L[i]![k]! * e[k]!;
        return [d.key, clamp(d, d.scale === 'log' ? Math.exp(phi) : phi)];
      })
    );
  });
}

/** Fraction of observations inside [lo, hi] (interpolated on the grid). */
export function coverage(
  times: readonly number[],
  lo: readonly number[],
  hi: readonly number[],
  obs: { times: readonly number[]; values: readonly number[] }
): { n: number; inside: number; fraction: number } {
  let n = 0;
  let inside = 0;
  obs.times.forEach((t, i) => {
    const l = interpolate(times, lo, t);
    const h = interpolate(times, hi, t);
    if (!Number.isFinite(l) || !Number.isFinite(h)) return;
    n++;
    const v = obs.values[i]!;
    if (v >= l && v <= h) inside++;
  });
  return { n, inside, fraction: n ? inside / n : NaN };
}

// ---- the forecast ----------------------------------------------------------

export interface ForecastOptions {
  /** Run to this time (default: the model's own t_end). */
  horizon?: number;
  /** Parameter sets (default 200). */
  samples?: number;
  /** uint64 seed, decimal. */
  seed: string;
}

export interface ForecastSeries {
  target: string;
  name: string;
  /** Parameter uncertainty only. */
  parameter: Band;
  /** Parameter uncertainty and observation noise. */
  prediction: Band;
  noiseSd: number;
  observed: { times: number[]; values: number[] };
  /** Back-test on observations not fitted (after the hold-out time), when there are some. */
  coverage?: {
    n: number;
    inside90: number;
    inside50: number;
    fraction90: number;
    fraction50: number;
  };
}

export interface ForecastResult {
  times: number[];
  /** The last time the fit saw data: the hold-out time, or the last fitted observation. */
  dataEnd: number;
  horizon: number;
  series: ForecastSeries[];
  manifest: {
    method: string;
    samples: number;
    used: number;
    failed: number;
    seed: string;
    sources: string[];
    notIncluded: string[];
    kernelVersion: string;
    kernelSha256: string;
    modelHash: string;
    params: string[];
  };
}

export class ForecastError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ForecastError';
  }
}

export async function forecastModel(
  kernel: GsskKernel,
  calibration: Pick<CalibrationResult, 'params' | 'uncertainty' | 'fits' | 'holdoutFrom' | 'model'>,
  options: ForecastOptions
): Promise<ForecastResult> {
  const base = calibration.model;
  const params = calibration.params ?? [];
  if (!params.length) throw new ForecastError('Calibrate at least one value before forecasting.');
  const corr = calibration.uncertainty?.correlation;
  if (!corr)
    throw new ForecastError(
      'The fit’s parameter uncertainty could not be estimated (too few observations, or values the data do not inform), so there is no band to draw.'
    );
  const samples = Math.round(options.samples ?? 200);
  if (!(samples >= 20 && samples <= MAX_FORECAST_SAMPLES))
    throw new ForecastError(`Use from 20 to ${MAX_FORECAST_SAMPLES} samples.`);
  if (!/^\d{1,20}$/.test(options.seed) || BigInt(options.seed) >= 2n ** 64n)
    throw new ForecastError('The seed must be a whole number from 0 to 2⁶⁴ − 1.');
  const t0 = base.config.t_start;
  const horizon = options.horizon ?? base.config.t_end;
  if (!(horizon > t0)) throw new ForecastError('The horizon must be after the start of the run.');
  const resolved = params.map((p) => {
    const r = resolveParam(base, p.key);
    return {
      ...p,
      scale: r?.scale ?? 'log',
      ...(r?.lo !== undefined ? { lo: r.lo } : {}),
      ...(r?.hi !== undefined ? { hi: r.hi } : {}),
    };
  });
  const dist = parameterDistribution(resolved, corr);
  if (!dist)
    throw new ForecastError('A fitted value has no standard error, so there is no band to draw.');
  const sets = sampleParameters(dist.draws, dist.covariance, samples, options.seed);
  const model = cloneModel(base);
  model.config.t_end = horizon;
  const targets = [...new Set(calibration.fits.map((f) => f.target))];
  const times = Array.from({ length: GRID + 1 }, (_, i) => t0 + ((horizon - t0) * i) / GRID);
  const runs = new Map(targets.map((t) => [t, [] as number[][]]));
  let failed = 0;
  for (const set of sets) {
    const m = cloneModel(model);
    for (const [k, v] of Object.entries(set)) setParam(m, k, Number(v.toPrecision(12)));
    try {
      const r = trajectories(kernel, m, targets);
      const rows = targets.map((t) => {
        const s = r.series.get(t)!;
        return times.map((x) => interpolate(r.times, s, x));
      });
      if (!rows.every((row) => row.every(Number.isFinite))) throw new Error('not finite');
      targets.forEach((t, i) => runs.get(t)!.push(rows[i]!));
    } catch {
      // A parameter set the kernel cannot run (it diverged) is counted, not drawn.
      failed++;
    }
  }
  const used = samples - failed;
  if (used < 20)
    throw new ForecastError(`Only ${used} of ${samples} parameter sets ran on the kernel.`);
  // Observation noise from the fit's residuals, per series.
  const N = calibration.fits.reduce((a, f) => a + f.after.n, 0);
  const df = Math.max(1, N - params.length);
  const noise = normals(uniforms((BigInt(options.seed) ^ 0x5bd1e995n).toString()));
  const obsOf = (target: string) => {
    const o = base._observations?.find((x) => x.target === target);
    return o ? { times: [...o.times], values: [...o.values] } : { times: [], values: [] };
  };
  const h = calibration.holdoutFrom;
  const series = targets.map((target): ForecastSeries => {
    const fit = calibration.fits.find((f) => f.target === target)!;
    const sd = fit.after.rmse * Math.sqrt(N / df);
    const rows = runs.get(target)!;
    const parameter = bands(rows);
    const prediction = bands(rows.map((row) => row.map((v) => v + sd * noise())));
    const observed = obsOf(target);
    let cov: ForecastSeries['coverage'];
    if (h !== undefined) {
      const idx = observed.times.flatMap((t, i) => (t >= h && t <= horizon ? [i] : []));
      const later = {
        times: idx.map((i) => observed.times[i]!),
        values: idx.map((i) => observed.values[i]!),
      };
      if (later.times.length) {
        const c90 = coverage(times, prediction.p05, prediction.p95, later);
        const c50 = coverage(times, prediction.p25, prediction.p75, later);
        cov = {
          n: c90.n,
          inside90: c90.inside,
          inside50: c50.inside,
          fraction90: c90.fraction,
          fraction50: c50.fraction,
        };
      }
    }
    return {
      target,
      name: fit.name,
      parameter,
      prediction,
      noiseSd: sd,
      observed,
      ...(cov ? { coverage: cov } : {}),
    };
  });
  const fitted = targets.flatMap((t) => obsOf(t).times.filter((x) => h === undefined || x < h));
  const dataEnd = h ?? Math.max(...fitted);
  return {
    times,
    dataEnd,
    horizon,
    series,
    manifest: {
      method: `${samples} parameter sets from the fit's linearised normal distribution (log scale for positive values), each a kernel run; pointwise quantiles`,
      samples,
      used,
      failed,
      seed: options.seed,
      sources: [
        'fitted parameters (linearised, #45)',
        'observation noise (residual σ of each series)',
      ],
      notIncluded: [
        'future inputs: forcings continue as in the model; no input scenarios are sampled',
        'structural error: the model itself is taken as right',
      ],
      kernelVersion: kernel.info.version,
      kernelSha256: kernel.info.sha256,
      modelHash: await sha256Hex(canonicalJson(toKernelModel(model))),
      params: params.map((p) => p.key),
    },
  };
}

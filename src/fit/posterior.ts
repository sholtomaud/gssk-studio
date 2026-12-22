/**
 * Posterior sampling on the kernel (#66): the Bayesian workflow's inference,
 * diagnostics and predictive checks for a model's chosen values.
 *
 * The log posterior is Σ log p(φᵢ) + log p(ln σ) + Σ log L(rⱼ | σ), where r
 * are the fit's scaled residuals (each series divided by its spread, as in
 * least squares) from one kernel run, and σ is their common scale, sampled
 * too (observation error as a parameter). Chains start near the
 * Levenberg–Marquardt optimum, dispersed by twice its linearised standard
 * errors, with that covariance as the first proposal; then adaptive
 * Metropolis (`bayes.ts`), every chain seeded from (seed, chain).
 *
 * A posterior is reported only if every quantity has split-R̂ < 1.01 and an
 * effective sample size of at least 100 (Vehtari et al. 2021); otherwise the
 * result says which failed and gives no posterior figures.
 */
import type { StudioModel } from '../model/types.ts';
import type { GsskKernel } from '../sim/gssk.ts';
import { taskSeed, uniforms } from '../sim/seeds.ts';
import {
  defaultPrior,
  drawPrior,
  effectiveSampleSize,
  logPriorPhi,
  MetropolisChain,
  pointwiseLogLik,
  splitRhat,
  STUDENT_NU,
  summarise,
  waic,
  type Likelihood,
  type Prior,
} from './bayes.ts';
import { CalibrationSession, trajectories, type CalibrationOptions } from './calibrate.ts';
import { normals } from './normals.ts';
import { clamp, type FitParamSpec } from './parameters.ts';
import { interpolate } from './stats.ts';

export const RHAT_MAX = 1.01;
export const ESS_MIN = 100;
const GRID = 200;
const PREDICTIVE_DRAWS = 150;

export interface PosteriorOptions extends CalibrationOptions {
  /** Priors by parameter key; a weakly informative default for the rest. */
  priors?: Record<string, Prior>;
  /** On σ, the residual scale in units of each series' spread. */
  sigmaPrior?: Prior;
  likelihood?: Likelihood;
  chains?: number;
  warmup?: number;
  draws?: number;
  seed: string;
}

export interface BandSeries {
  target: string;
  name: string;
  times: number[];
  p05: number[];
  p25: number[];
  median: number[];
  p75: number[];
  p95: number[];
  observed: { times: number[]; values: number[] };
  /** Fraction of fitted / held-out observations inside the 90 % band. */
  coverage?: { fit: number; fitN: number; holdout?: number; holdoutN?: number };
}

export interface PosteriorParam {
  key: string;
  label: string;
  prior: Prior;
  rhat: number;
  ess: number;
  /** On x. Absent when the chains did not converge. */
  summary?: { mean: number; sd: number; q05: number; q50: number; q95: number };
  /** Thinned draws per chain, on x, for a trace plot. */
  trace: number[][];
}

export interface PosteriorResult {
  converged: boolean;
  problems: string[];
  params: PosteriorParam[];
  sigma: PosteriorParam;
  likelihood: Likelihood;
  chains: number;
  warmup: number;
  draws: number;
  seed: string;
  acceptance: number[];
  /** Kernel runs used. */
  runs: number;
  waic?: { waic: number; elpd: number; pWaic: number; se: number };
  /** Posterior predictive bands (with observation noise); only when converged. */
  predictive?: BandSeries[];
  holdoutFrom?: number;
}

function bandsOf(
  rows: readonly (readonly number[])[]
): Omit<BandSeries, 'target' | 'name' | 'times' | 'observed'> {
  const len = rows[0]?.length ?? 0;
  const out = {
    p05: [] as number[],
    p25: [] as number[],
    median: [] as number[],
    p75: [] as number[],
    p95: [] as number[],
  };
  for (let i = 0; i < len; i++) {
    const s = summarise(rows.map((r) => r[i]!).filter(Number.isFinite));
    const col = rows
      .map((r) => r[i]!)
      .filter(Number.isFinite)
      .sort((a, b) => a - b);
    const q = (p: number) => {
      const h = (col.length - 1) * p;
      const lo = Math.floor(h);
      return col[lo]! + (h - lo) * ((col[Math.min(col.length - 1, lo + 1)] ?? col[lo]!) - col[lo]!);
    };
    out.p05.push(s.q05);
    out.p25.push(q(0.25));
    out.median.push(s.q50);
    out.p75.push(q(0.75));
    out.p95.push(s.q95);
  }
  return out;
}

const SIGMA_PRIOR: Prior = { kind: 'lognormal', median: 0.2, sdLog: 1.5 };

/** Runs of draws over the observed span, with noise, banded per compared series. */
function predictiveBands(
  kernel: GsskKernel,
  cal: CalibrationSession,
  draws: readonly { values: number[]; sigma: number }[],
  likelihood: Likelihood,
  seed: string
): { bands: BandSeries[]; failed: number } {
  const { obs, holdoutFrom } = cal.observations;
  const base = cal.modelWith(cal.startValues);
  const t0 = base.config.t_start;
  const t1 = base.config.t_end;
  const times = Array.from({ length: GRID + 1 }, (_, i) => t0 + ((t1 - t0) * i) / GRID);
  const targets = [...new Set(obs.map((o) => o.target as string))];
  const z = normals(uniforms(seed));
  const chi = normals(uniforms(taskSeed(seed, 1)));
  const noise = () => {
    if (likelihood === 'gaussian') return z();
    // Student-t: z / √(χ²_ν / ν), χ² as a sum of ν squared normals (ν = 4).
    let c = 0;
    for (let k = 0; k < STUDENT_NU; k++) c += chi() ** 2;
    return z() / Math.sqrt(c / STUDENT_NU);
  };
  const perObs = new Map<string, number[][]>(obs.map((o) => [o.id, []]));
  let failed = 0;
  for (const d of draws) {
    try {
      const m = cal.modelWith(d.values);
      const r = trajectories(kernel, m, targets);
      const lines = obs.map((o) => {
        const s = r.series.get(o.target as string)!;
        const scale = cal.seriesScales.find((x) => x.obsId === o.id)?.scale ?? 1;
        return times.map((t) => interpolate(r.times, s, t) + d.sigma * scale * noise());
      });
      if (!lines.every((l) => l.every(Number.isFinite))) throw new Error('not finite');
      obs.forEach((o, i) => perObs.get(o.id)!.push(lines[i]!));
    } catch {
      failed++;
    }
  }
  const bands = obs.map((o): BandSeries => {
    const b = bandsOf(perObs.get(o.id)!);
    const inside = (keep: (t: number) => boolean) => {
      let n = 0;
      let k = 0;
      o.times.forEach((t, i) => {
        if (!keep(t)) return;
        const lo = interpolate(times, b.p05, t);
        const hi = interpolate(times, b.p95, t);
        if (!Number.isFinite(lo) || !Number.isFinite(hi)) return;
        n++;
        if (o.values[i]! >= lo && o.values[i]! <= hi) k++;
      });
      return { n, f: n ? k / n : NaN };
    };
    const fit = inside((t) => holdoutFrom === undefined || t < holdoutFrom);
    const ho = holdoutFrom === undefined ? undefined : inside((t) => t >= holdoutFrom);
    return {
      target: o.target as string,
      name: o.name,
      times,
      ...b,
      observed: { times: [...o.times], values: [...o.values] },
      coverage: {
        fit: fit.f,
        fitN: fit.n,
        ...(ho && ho.n ? { holdout: ho.f, holdoutN: ho.n } : {}),
      },
    };
  });
  return { bands, failed };
}

/** Prior predictive check (#66): runs drawn from the priors, banded against the data. */
export function priorPredictive(
  kernel: GsskKernel,
  model: StudioModel,
  specs: readonly FitParamSpec[],
  options: PosteriorOptions & { samples?: number }
): { bands: BandSeries[]; samples: number; failed: number; priors: Prior[] } {
  const cal = new CalibrationSession(kernel, model, specs, 0, options);
  const ps = cal.fitParams;
  const x0 = cal.startValues;
  const priors = ps.map((p, i) => options.priors?.[p.key] ?? defaultPrior(x0[i]!, p.scale));
  const u = uniforms(options.seed);
  const z = normals(uniforms(taskSeed(options.seed, 1)));
  const n = Math.max(20, Math.min(500, Math.round(options.samples ?? 100)));
  const draws = Array.from({ length: n }, () => ({
    values: ps.map((p, i) => clamp(p, drawPrior(priors[i]!, z, u))),
    sigma: drawPrior(options.sigmaPrior ?? SIGMA_PRIOR, z, u),
  }));
  const { bands, failed } = predictiveBands(
    kernel,
    cal,
    draws,
    options.likelihood ?? 'gaussian',
    taskSeed(options.seed, 2)
  );
  return { bands, samples: n, failed, priors };
}

export class PosteriorSession {
  private readonly kernel: GsskKernel;
  private readonly cal: CalibrationSession;
  private readonly chainsList: MetropolisChain[];
  private readonly priors: Prior[];
  private readonly sigmaPrior: Prior;
  private readonly likelihood: Likelihood;
  private readonly options: PosteriorOptions;
  private runs = 0;
  private next = 0;

  constructor(
    kernel: GsskKernel,
    model: StudioModel,
    specs: readonly FitParamSpec[],
    options: PosteriorOptions
  ) {
    if (!/^\d{1,20}$/.test(options.seed) || BigInt(options.seed) >= 2n ** 64n)
      throw new Error('The seed must be a whole number from 0 to 2⁶⁴ − 1.');
    this.kernel = kernel;
    this.options = options;
    this.likelihood = options.likelihood ?? 'gaussian';
    this.sigmaPrior = options.sigmaPrior ?? SIGMA_PRIOR;
    // The mode and its curvature, by the app's own least squares.
    const lm = new CalibrationSession(kernel, model, specs, 40, options);
    while (!lm.done) lm.advance(Infinity);
    const fit = lm.result();
    this.runs += fit.runs;
    this.cal = new CalibrationSession(kernel, model, specs, 0, options);
    const ps = this.cal.fitParams;
    const x0 = this.cal.startValues;
    this.priors = ps.map((p, i) => options.priors?.[p.key] ?? defaultPrior(x0[i]!, p.scale));
    const toPhi = (x: number, i: number) => (ps[i]!.scale === 'log' ? Math.log(x) : x);
    const mode = (fit.params ?? []).map((p, i) => toPhi(p.after, i));
    const n = Math.max(1, this.cal.residualsFor(x0).length);
    this.runs++;
    const sigmaHat = Math.sqrt(fit.sseAfter / Math.max(1, n - ps.length)) || 0.1;
    // Linearised sd on φ: se/x for log-scale values, se otherwise.
    const sd = (fit.params ?? []).map((p, i) => {
      const s = p.se === null ? NaN : ps[i]!.scale === 'log' ? p.se / Math.abs(p.after) : p.se;
      return Number.isFinite(s) && s > 0 ? s : 0.1 * Math.max(Math.abs(mode[i]!), 1);
    });
    const corr = fit.uncertainty?.correlation;
    const d = ps.length + 1;
    const proposal = Array.from({ length: d }, (_, i) =>
      Array.from({ length: d }, (_, j) => {
        if (i === ps.length || j === ps.length) return i === j ? 0.1 ** 2 : 0;
        return (corr?.[i]?.[j] ?? +(i === j)) * sd[i]! * sd[j]!;
      })
    );
    const logp = (phi: number[]) => this.logPost(phi);
    const chains = Math.max(2, Math.min(8, Math.round(options.chains ?? 4)));
    this.chainsList = Array.from({ length: chains }, (_, c) => {
      const seed = taskSeed(options.seed, c + 10);
      const z = normals(uniforms(taskSeed(seed, 1)));
      const start = [...mode.map((m, i) => m + 2 * sd[i]! * z()), Math.log(sigmaHat) + 0.2 * z()];
      return new MetropolisChain(logp, start, {
        warmup: Math.max(100, Math.round(options.warmup ?? 500)),
        draws: Math.max(100, Math.round(options.draws ?? 1000)),
        seed,
        proposal,
      });
    });
  }

  private valuesOf(phi: readonly number[]): number[] {
    return this.cal.fitParams.map((p, i) => (p.scale === 'log' ? Math.exp(phi[i]!) : phi[i]!));
  }

  private outOfBounds(xs: readonly number[]): boolean {
    return this.cal.fitParams.some(
      (p, i) => (p.lo !== undefined && xs[i]! < p.lo) || (p.hi !== undefined && xs[i]! > p.hi)
    );
  }

  private logPost(phi: readonly number[]): number {
    const ps = this.cal.fitParams;
    let lp = 0;
    for (let i = 0; i < ps.length; i++) lp += logPriorPhi(this.priors[i]!, phi[i]!, ps[i]!.scale);
    const lnSigma = phi[ps.length]!;
    lp += logPriorPhi(this.sigmaPrior, lnSigma, 'log');
    const xs = this.valuesOf(phi);
    if (!Number.isFinite(lp) || this.outOfBounds(xs)) return -Infinity;
    this.runs++;
    const r = this.cal.residualsFor(xs);
    if (r.some((v) => Math.abs(v) >= 1e6)) return -Infinity;
    const ll = pointwiseLogLik(r, Math.exp(lnSigma), this.likelihood);
    return lp + ll.reduce((a, b) => a + b, 0);
  }

  get total(): number {
    return this.chainsList.reduce((a, c) => a + c.total, 0);
  }

  get progress(): { step: number; total: number } {
    return { step: this.chainsList.reduce((a, c) => a + c.progress, 0), total: this.total };
  }

  get done(): boolean {
    return this.chainsList.every((c) => c.done);
  }

  /** Step the chains in turn for about `budgetMs` (at least one step). */
  advance(budgetMs = Infinity): void {
    const deadline = performance.now() + budgetMs;
    do {
      const c = this.chainsList[this.next % this.chainsList.length]!;
      this.next++;
      c.advance();
    } while (!this.done && performance.now() < deadline);
  }

  result(): PosteriorResult {
    const ps = this.cal.fitParams;
    const res = this.chainsList.map((c) => c.result());
    const d = ps.length + 1;
    const onX = (k: number) =>
      res.map((r) =>
        r.draws.map((phi) =>
          k === ps.length ? Math.exp(phi[k]!) : ps[k]!.scale === 'log' ? Math.exp(phi[k]!) : phi[k]!
        )
      );
    const problems: string[] = [];
    const params = Array.from({ length: d }, (_, k): PosteriorParam => {
      const per = onX(k);
      const rhat = splitRhat(per);
      const ess = effectiveSampleSize(per);
      const label = k === ps.length ? 'σ (residual scale, in each series’ spread)' : ps[k]!.label;
      if (!(rhat < RHAT_MAX))
        problems.push(
          `${label}: R̂ = ${rhat.toFixed(3)} (must be under ${RHAT_MAX}): the chains disagree.`
        );
      if (!(ess >= ESS_MIN))
        problems.push(`${label}: effective sample size ${Math.round(ess)} (needs ${ESS_MIN}).`);
      const stride = Math.max(1, Math.ceil(per[0]!.length / 200));
      return {
        key: k === ps.length ? 'sigma' : ps[k]!.key,
        label,
        prior: k === ps.length ? this.sigmaPrior : this.priors[k]!,
        rhat,
        ess,
        trace: per.map((c) => c.filter((_, i) => i % stride === 0)),
      };
    });
    const converged = problems.length === 0;
    if (converged) {
      for (let k = 0; k < d; k++) params[k]!.summary = summarise(onX(k).flat());
    }
    const all = res.flatMap((r) => r.draws);
    const stride = Math.max(1, Math.floor(all.length / PREDICTIVE_DRAWS));
    const thin = all.filter((_, i) => i % stride === 0).slice(0, PREDICTIVE_DRAWS);
    let w: PosteriorResult['waic'];
    let predictive: BandSeries[] | undefined;
    if (converged) {
      const pointwise = thin.map((phi) => {
        this.runs++;
        return pointwiseLogLik(
          this.cal.residualsFor(this.valuesOf(phi)),
          Math.exp(phi[ps.length]!),
          this.likelihood
        );
      });
      w = waic(pointwise);
      const p = predictiveBands(
        this.kernel,
        this.cal,
        thin.map((phi) => ({ values: this.valuesOf(phi), sigma: Math.exp(phi[ps.length]!) })),
        this.likelihood,
        taskSeed(this.options.seed, 3)
      );
      this.runs += thin.length;
      predictive = p.bands;
    }
    const { holdoutFrom } = this.cal.observations;
    return {
      converged,
      problems,
      params: params.slice(0, ps.length),
      sigma: params[ps.length]!,
      likelihood: this.likelihood,
      chains: res.length,
      warmup: this.chainsList[0]!.opts.warmup,
      draws: this.chainsList[0]!.opts.draws,
      seed: this.options.seed,
      acceptance: res.map((r) => r.acceptance),
      runs: this.runs,
      ...(w ? { waic: w } : {}),
      ...(predictive ? { predictive } : {}),
      ...(holdoutFrom !== undefined ? { holdoutFrom } : {}),
    };
  }
}

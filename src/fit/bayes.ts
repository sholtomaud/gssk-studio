/**
 * The pure parts of the Bayesian workflow (#66, Gelman et al. 2020): priors,
 * likelihoods, an adaptive Metropolis sampler, convergence diagnostics and
 * WAIC. No third-party code (ADR 0001); every stochastic step is seeded.
 *
 * Parameters are sampled on φ: φ = ln x for a value that must stay positive
 * (a rate, a capacity), φ = x otherwise, and ln σ for the residual scale.
 * Priors are stated on x and their density written on φ, Jacobian included.
 */
import { normals } from './normals.ts';
import { uniforms } from '../sim/seeds.ts';

export type Prior =
  | { kind: 'lognormal'; median: number; sdLog: number }
  | { kind: 'normal'; mean: number; sd: number }
  | { kind: 'uniform'; lo: number; hi: number };

const LOG_2PI = Math.log(2 * Math.PI);

/** log p(φ) for a prior on x, with φ = ln x (log scale) or φ = x. */
export function logPriorPhi(prior: Prior, phi: number, scale: 'log' | 'linear'): number {
  const x = scale === 'log' ? Math.exp(phi) : phi;
  const jac = scale === 'log' ? phi : 0; // dx/dφ = x
  switch (prior.kind) {
    case 'lognormal': {
      if (!(x > 0)) return -Infinity;
      const z = (Math.log(x) - Math.log(prior.median)) / prior.sdLog;
      // Density of ln x is normal; on φ = ln x no Jacobian, on φ = x it is 1/x.
      const lnx = -0.5 * (LOG_2PI + z * z) - Math.log(prior.sdLog);
      return scale === 'log' ? lnx : lnx - Math.log(x);
    }
    case 'normal': {
      const z = (x - prior.mean) / prior.sd;
      return -0.5 * (LOG_2PI + z * z) - Math.log(prior.sd) + jac;
    }
    case 'uniform':
      return x >= prior.lo && x <= prior.hi ? -Math.log(prior.hi - prior.lo) + jac : -Infinity;
  }
}

/** A draw of x from a prior. */
export function drawPrior(prior: Prior, z: () => number, u: () => number): number {
  switch (prior.kind) {
    case 'lognormal':
      return prior.median * Math.exp(prior.sdLog * z());
    case 'normal':
      return prior.mean + prior.sd * z();
    case 'uniform':
      return prior.lo + (prior.hi - prior.lo) * u();
  }
}

/** A weakly informative default: x within a factor of 10 at about 95 % (log), or ± 2·max(|x|, 1). */
export function defaultPrior(x: number, scale: 'log' | 'linear'): Prior {
  return scale === 'log' && x > 0
    ? { kind: 'lognormal', median: x, sdLog: Math.log(10) / 2 }
    : { kind: 'normal', mean: x, sd: 2 * Math.max(Math.abs(x), 1) };
}

export type Likelihood = 'gaussian' | 'student-t';
/** Degrees of freedom of the Student-t likelihood: heavy tails for outliers. */
export const STUDENT_NU = 4;

function logGamma(x: number): number {
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
  const z = x - 1;
  let a = c[0]!;
  for (let i = 1; i < 9; i++) a += c[i]! / (z + i);
  const t = z + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Pointwise log-likelihood of residuals r with scale σ. */
export function pointwiseLogLik(r: readonly number[], sigma: number, kind: Likelihood): number[] {
  if (kind === 'gaussian') {
    const c = -0.5 * LOG_2PI - Math.log(sigma);
    return r.map((v) => c - (0.5 * v * v) / (sigma * sigma));
  }
  const nu = STUDENT_NU;
  const c =
    logGamma((nu + 1) / 2) - logGamma(nu / 2) - 0.5 * Math.log(nu * Math.PI) - Math.log(sigma);
  return r.map((v) => c - ((nu + 1) / 2) * Math.log1p((v * v) / (nu * sigma * sigma)));
}

// ---- adaptive Metropolis ----------------------------------------------------

export interface ChainOptions {
  warmup: number;
  draws: number;
  seed: string;
  /** Initial proposal covariance (on φ); adapted during warm-up (Haario et al. 2001). */
  proposal: number[][];
}

export interface Chain {
  /** Kept draws on φ, after warm-up. */
  draws: number[][];
  logPost: number[];
  acceptance: number;
}

function cholesky(A: readonly (readonly number[])[]): number[][] | null {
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

/**
 * A resumable random-walk Metropolis chain with a multivariate normal
 * proposal. During warm-up the proposal covariance is re-estimated from the
 * chain every 50 steps, scaled by 2.38²/d (Haario, Saksman & Tamminen 2001;
 * Roberts & Rosenthal 2009), and frozen afterwards, so the kept draws come
 * from a fixed Markov kernel.
 */
export class MetropolisChain {
  readonly opts: ChainOptions;
  private readonly logp: (phi: number[]) => number;
  private readonly z: () => number;
  private readonly u: () => number;
  private x: number[];
  private lp: number;
  private L: number[][];
  private step = 0;
  private accepted = 0;
  private readonly history: number[][] = [];
  readonly kept: number[][] = [];
  readonly keptLogPost: number[] = [];

  constructor(logp: (phi: number[]) => number, x0: readonly number[], opts: ChainOptions) {
    this.opts = opts;
    this.logp = logp;
    const u = uniforms(opts.seed);
    this.u = u;
    this.z = normals(u);
    this.x = [...x0];
    this.lp = logp(this.x);
    const d = x0.length;
    const scaled = opts.proposal.map((r) => r.map((v) => (v * 2.38 * 2.38) / d));
    this.L = cholesky(scaled) ?? scaled.map((_, i) => scaled.map((__, j) => (i === j ? 0.1 : 0)));
  }

  get total(): number {
    return this.opts.warmup + this.opts.draws;
  }

  get done(): boolean {
    return this.step >= this.total;
  }

  get progress(): number {
    return this.step;
  }

  /** One Metropolis step. */
  advance(): void {
    if (this.done) return;
    const d = this.x.length;
    const e = Array.from({ length: d }, () => this.z());
    const y = this.x.map((v, i) => {
      let s = v;
      for (let k = 0; k <= i; k++) s += this.L[i]![k]! * e[k]!;
      return s;
    });
    const ly = this.logp(y);
    const a = Math.log(this.u());
    const warm = this.step < this.opts.warmup;
    if (Number.isFinite(ly) && a < ly - this.lp) {
      this.x = y;
      this.lp = ly;
      if (!warm) this.accepted++;
    }
    this.step++;
    if (warm) {
      this.history.push([...this.x]);
      if (this.step % 50 === 0 && this.history.length >= 100) this.adapt();
    } else {
      this.kept.push([...this.x]);
      this.keptLogPost.push(this.lp);
    }
  }

  private adapt(): void {
    const h = this.history.slice(-Math.max(100, Math.floor(this.history.length / 2)));
    const d = this.x.length;
    const mean = Array.from({ length: d }, (_, i) => h.reduce((a, r) => a + r[i]!, 0) / h.length);
    const cov = Array.from({ length: d }, (_, i) =>
      Array.from({ length: d }, (_, j) => {
        let s = 0;
        for (const r of h) s += (r[i]! - mean[i]!) * (r[j]! - mean[j]!);
        return ((s / (h.length - 1)) * 2.38 * 2.38) / d + (i === j ? 1e-10 : 0);
      })
    );
    const L = cholesky(cov);
    if (L) this.L = L;
  }

  result(): Chain {
    return {
      draws: this.kept,
      logPost: this.keptLogPost,
      acceptance: this.opts.draws > 0 ? this.accepted / this.opts.draws : 0,
    };
  }
}

// ---- diagnostics ------------------------------------------------------------

const mean = (v: readonly number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const variance = (v: readonly number[]) => {
  const m = mean(v);
  return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1);
};

/** Split each chain in half: twice as many chains of half the length. */
function split(chains: readonly (readonly number[])[]): number[][] {
  return chains.flatMap((c) => {
    const h = Math.floor(c.length / 2);
    return [c.slice(0, h), c.slice(c.length - h)];
  });
}

/** Split-R̂ (Gelman et al., BDA3 §11.4): near 1 when the chains agree. */
export function splitRhat(chains: readonly (readonly number[])[]): number {
  const s = split(chains);
  const n = s[0]!.length;
  const means = s.map(mean);
  const B = n * variance(means);
  const W = mean(s.map(variance));
  const varPlus = ((n - 1) / n) * W + B / n;
  return Math.sqrt(varPlus / W);
}

/**
 * Effective sample size across chains (BDA3 §11.5; Stan's estimator): the
 * autocorrelations combined over chains, summed in pairs while positive
 * (Geyer's initial positive sequence), made monotone.
 */
export function effectiveSampleSize(chains: readonly (readonly number[])[]): number {
  const s = split(chains);
  const m = s.length;
  const n = s[0]!.length;
  const means = s.map(mean);
  const W = mean(s.map(variance));
  const varPlus = ((n - 1) / n) * W + variance(means);
  const acov = (c: readonly number[], lag: number, mu: number) => {
    let a = 0;
    for (let i = 0; i + lag < n; i++) a += (c[i]! - mu) * (c[i + lag]! - mu);
    return a / n;
  };
  const rho = (lag: number) => 1 - (W - mean(s.map((c, k) => acov(c, lag, means[k]!)))) / varPlus;
  let sum = 0;
  let prev = Infinity;
  for (let t = 0; t + 1 < n; t += 2) {
    let pair = (t === 0 ? 1 : rho(t)) + rho(t + 1);
    if (!(pair > 0)) break;
    pair = Math.min(pair, prev);
    prev = pair;
    sum += pair;
  }
  const tau = -1 + 2 * sum;
  return (m * n) / Math.max(tau, 1 / Math.log10(m * n));
}

/** WAIC (Watanabe 2010; Vehtari, Gelman & Gabry 2017) from draws × observations log-likelihoods. */
export function waic(pointwise: readonly (readonly number[])[]): {
  waic: number;
  elpd: number;
  pWaic: number;
  se: number;
} {
  const S = pointwise.length;
  const n = pointwise[0]?.length ?? 0;
  const terms: number[] = [];
  let lppd = 0;
  let p = 0;
  for (let i = 0; i < n; i++) {
    const col = pointwise.map((r) => r[i]!);
    const mx = Math.max(...col);
    const l = mx + Math.log(col.reduce((a, v) => a + Math.exp(v - mx), 0) / S);
    const v = variance(col);
    lppd += l;
    p += v;
    terms.push(l - v);
  }
  const elpd = lppd - p;
  const se = Math.sqrt(n * variance(terms));
  return { waic: -2 * elpd, elpd, pWaic: p, se: 2 * se };
}

/** Summary of one parameter's draws (on x). */
export function summarise(xs: readonly number[]): {
  mean: number;
  sd: number;
  q05: number;
  q50: number;
  q95: number;
} {
  const s = [...xs].sort((a, b) => a - b);
  const q = (p: number) => {
    const h = (s.length - 1) * p;
    const lo = Math.floor(h);
    return s[lo]! + (h - lo) * ((s[Math.min(s.length - 1, lo + 1)] ?? s[lo]!) - s[lo]!);
  };
  return { mean: mean(xs), sd: Math.sqrt(variance(xs)), q05: q(0.05), q50: q(0.5), q95: q(0.95) };
}

/**
 * Parameter uncertainty and model comparison for calibrated models (#45,
 * ADR 0020). Pure and unit-tested; no third-party code (ADR 0001).
 *
 * Every number here rests on stated assumptions, shown with it in the UI:
 * residuals independent and Gaussian with one variance (after each series is
 * scaled by its spread), and the model locally linear in its parameters near
 * the optimum. There is no p-value except the likelihood-ratio test, and that
 * only for a nesting the person declares.
 */
import { invert } from './lm.ts';

// ---- distributions -------------------------------------------------------

function logGamma(x: number): number {
  // Lanczos approximation (g = 7, n = 9).
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
  const z = x - 1;
  let a = c[0] ?? 0;
  for (let i = 1; i < 9; i++) a += (c[i] ?? 0) / (z + i);
  const t = z + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Regularized incomplete beta I_x(a, b), by Lentz's continued fraction. */
function incompleteBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const cf = (a: number, b: number, x: number) => {
    const tiny = 1e-300;
    let c = 1;
    let d = 1 - ((a + b) * x) / (a + 1);
    d = 1 / (Math.abs(d) < tiny ? tiny : d);
    let h = d;
    for (let m = 1; m <= 300; m++) {
      const m2 = 2 * m;
      for (const aa of [
        (m * (b - m) * x) / ((a + m2 - 1) * (a + m2)),
        (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1)),
      ]) {
        d = 1 + aa * d;
        d = 1 / (Math.abs(d) < tiny ? tiny : d);
        c = 1 + aa / c;
        if (Math.abs(c) < tiny) c = tiny;
        h *= d * c;
      }
      if (Math.abs(d * c - 1) < 1e-15) break;
    }
    return h;
  };
  const front = Math.exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
  );
  return x < (a + 1) / (a + b + 2) ? (front * cf(a, b, x)) / a : 1 - (front * cf(b, a, 1 - x)) / b;
}

function tCdf(t: number, df: number): number {
  const tail = 0.5 * incompleteBeta(df / (df + t * t), df / 2, 0.5);
  return t >= 0 ? 1 - tail : tail;
}

/** The p-quantile of Student's t with `df` degrees of freedom. */
export function tQuantile(p: number, df: number): number {
  if (!(p > 0 && p < 1) || !(df > 0)) return NaN;
  if (p === 0.5) return 0;
  if (p < 0.5) return -tQuantile(1 - p, df);
  let lo = 0;
  let hi = 1;
  while (tCdf(hi, df) < p) hi *= 2;
  for (let i = 0; i < 200 && hi - lo > 1e-13 * Math.max(1, hi); i++) {
    const mid = (lo + hi) / 2;
    if (tCdf(mid, df) < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Regularized upper incomplete gamma Q(s, x). */
function gammaQ(s: number, x: number): number {
  if (x <= 0) return 1;
  const lead = Math.exp(-x + s * Math.log(x) - logGamma(s));
  if (x < s + 1) {
    // Series for P(s, x).
    let sum = 1 / s;
    let term = sum;
    for (let n = 1; n < 1000; n++) {
      term *= x / (s + n);
      sum += term;
      if (Math.abs(term) < Math.abs(sum) * 1e-16) break;
    }
    return 1 - lead * sum;
  }
  // Continued fraction for Q(s, x) (Lentz).
  const tiny = 1e-300;
  let b = x + 1 - s;
  let c = 1 / tiny;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i < 1000; i++) {
    const an = -i * (i - s);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < tiny) d = tiny;
    c = b + an / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-16) break;
  }
  return lead * h;
}

/** P(X > x) for a chi-square variable with `df` degrees of freedom. */
export function chiSquareSf(x: number, df: number): number {
  return gammaQ(df / 2, x / 2);
}

// ---- parameter uncertainty -----------------------------------------------

export interface ParameterUncertainty {
  /** Residual degrees of freedom, n − p. */
  df: number;
  /** σ̂² = SSE / (n − p). */
  sigma2: number;
  /** σ̂²(JᵀJ)⁻¹. */
  covariance: number[][];
  se: number[];
  correlation: number[][];
  level: number;
  /** θ ± t(df) · se, on the scale θ is fitted on. */
  intervals: [number, number][];
}

/**
 * Linearised uncertainty at the optimum from the Jacobian J (rows =
 * residuals) and the SSE: covariance σ̂²(JᵀJ)⁻¹ with σ̂² = SSE/(n − p), and t
 * intervals with n − p degrees of freedom (Bates & Watts 1988, ch. 2). Null
 * without spare observations, or when JᵀJ is singular.
 */
export function parameterUncertainty(
  J: readonly (readonly number[])[],
  sse: number,
  theta: readonly number[],
  level = 0.95
): ParameterUncertainty | null {
  const n = J.length;
  const p = theta.length;
  if (n <= p) return null;
  const JtJ = Array.from({ length: p }, (_, a) =>
    Array.from({ length: p }, (_, b) =>
      J.reduce((acc, row) => acc + (row[a] ?? 0) * (row[b] ?? 0), 0)
    )
  );
  const scale = Math.max(...JtJ.map((r, i) => Math.abs(r[i] ?? 0)), 0);
  const inv = invert(JtJ);
  if (!inv || !(scale > 0)) return null;
  // A near-singular JᵀJ inverts to nonsense rather than failing.
  for (let i = 0; i < p; i++)
    if (!((inv[i]?.[i] ?? 0) > 0) || !Number.isFinite(inv[i]?.[i])) return null;
  const df = n - p;
  const sigma2 = sse / df;
  const covariance = inv.map((row) => row.map((v) => v * sigma2));
  const se = covariance.map((row, i) => Math.sqrt(Math.max(0, row[i] ?? 0)));
  const correlation = covariance.map((row, i) =>
    row.map((v, j) => (i === j ? 1 : v / ((se[i] ?? 1) * (se[j] ?? 1))))
  );
  const t = tQuantile(1 - (1 - level) / 2, df);
  const intervals = theta.map(
    (v, i) => [v - t * (se[i] ?? NaN), v + t * (se[i] ?? NaN)] as [number, number]
  );
  return { df, sigma2, covariance, se, correlation, level, intervals };
}

// ---- model comparison ----------------------------------------------------

export interface Criteria {
  /** Maximised Gaussian log-likelihood, σ̂² = SSE/n. */
  logLik: number;
  /** 2k − 2 ln L, k = p + 1 (the error variance counts). Akaike 1974. */
  aic: number;
  /** k ln n − 2 ln L. Schwarz 1978. */
  bic: number;
}

export function gaussianCriteria(sse: number, n: number, p: number): Criteria {
  const logLik = -(n / 2) * (Math.log((2 * Math.PI * sse) / n) + 1);
  const k = p + 1;
  return { logLik, aic: 2 * k - 2 * logLik, bic: k * Math.log(n) - 2 * logLik };
}

export interface FittedModel {
  name: string;
  /** Sum of squared (scaled) residuals at the optimum. */
  sse: number;
  /** Observations compared. */
  n: number;
  /** Fitted parameters. */
  p: number;
}

export interface Comparison {
  models: (FittedModel & Criteria)[];
  preferredByAic: string;
  preferredByBic: string;
  /** AIC of the other model minus that of the preferred one. */
  deltaAic: number;
  deltaBic: number;
  /** Only for a declared nesting (Wilks 1938); null otherwise. */
  lrt: { reduced: string; full: string; statistic: number; df: number; p: number } | null;
}

/**
 * Compare two models fitted to the same observations. A likelihood-ratio
 * test is given only when `nesting` names the reduced model: whether one
 * model is a special case of the other is a fact about the models that the
 * person states, not something guessed from parameter counts.
 */
export function compareModels(
  a: FittedModel,
  b: FittedModel,
  nesting?: { reduced: string }
): Comparison {
  if (a.n !== b.n)
    throw new Error(
      `${a.name} and ${b.name} were fitted to ${a.n} and ${b.n} observations; compare models on the same observations`
    );
  const models = [a, b].map((m) => ({ ...m, ...gaussianCriteria(m.sse, m.n, m.p) })) as [
    FittedModel & Criteria,
    FittedModel & Criteria,
  ];
  const [ma, mb] = models;
  const byAic = ma.aic <= mb.aic ? ma : mb;
  const byBic = ma.bic <= mb.bic ? ma : mb;
  let lrt: Comparison['lrt'] = null;
  if (nesting) {
    const reduced = models.find((m) => m.name === nesting.reduced);
    const full = models.find((m) => m.name !== nesting.reduced);
    if (!reduced || !full) throw new Error(`no model named ${nesting.reduced}`);
    if (!(reduced.p < full.p))
      throw new Error(
        `${reduced.name} must have fewer parameters than ${full.name} to be nested in it`
      );
    // −2 ln(L_reduced / L_full) = n ln(SSE_reduced / SSE_full)
    const statistic = Math.max(0, reduced.n * Math.log(reduced.sse / full.sse));
    const df = full.p - reduced.p;
    lrt = {
      reduced: reduced.name,
      full: full.name,
      statistic,
      df,
      p: chiSquareSf(statistic, df),
    };
  }
  return {
    models,
    preferredByAic: byAic.name,
    preferredByBic: byBic.name,
    deltaAic: Math.abs(ma.aic - mb.aic),
    deltaBic: Math.abs(ma.bic - mb.bic),
    lrt,
  };
}

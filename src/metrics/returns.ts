/**
 * Metrics on a value series or its returns (issue #67): risk-adjusted
 * return, drawdown, alpha and beta, and trade statistics. Pure functions;
 * every rate is per period of the series, and `periodsPerYear` annualises.
 */

const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Sample standard deviation (n − 1). */
function sd(xs: readonly number[]): number {
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
}

/** Simple returns between consecutive values: v_t / v_{t−1} − 1, skipping a zero base. */
export function simpleReturns(values: readonly number[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < values.length; i++) {
    const a = values[i - 1]!;
    if (a !== 0) out.push(values[i]! / a - 1);
  }
  return out;
}

export interface RiskFree {
  /** Risk-free return per period of the series. */
  riskFree: number;
  periodsPerYear: number;
}

/** Sharpe ratio (Sharpe 1994): mean excess return over its sample s.d., × √(periods per year). */
export function sharpe(returns: readonly number[], o: RiskFree): number | undefined {
  if (returns.length < 2) return undefined;
  const excess = returns.map((r) => r - o.riskFree);
  const s = sd(excess);
  return s > 0 ? (mean(excess) / s) * Math.sqrt(o.periodsPerYear) : undefined;
}

/**
 * Sortino ratio (Sortino & Price 1994): mean return above a target over the
 * downside deviation, √(Σ min(0, r − target)² / n) over every period.
 */
export function sortino(
  returns: readonly number[],
  o: { target: number; periodsPerYear: number }
): number | undefined {
  if (returns.length < 1) return undefined;
  const excess = returns.map((r) => r - o.target);
  const dd = Math.sqrt(excess.reduce((a, x) => a + Math.min(0, x) ** 2, 0) / excess.length);
  return dd > 0 ? (mean(excess) / dd) * Math.sqrt(o.periodsPerYear) : undefined;
}

export interface Drawdown {
  /** The worst fall from a peak, as a fraction (negative), 0 if it never falls. */
  drawdown: number;
  /** Indices of the peak and the trough. */
  peak: number;
  trough: number;
}

/** Maximum drawdown of a value series. */
export function maxDrawdown(values: readonly number[]): Drawdown {
  let best: Drawdown = { drawdown: 0, peak: 0, trough: 0 };
  let peak = 0;
  for (let i = 0; i < values.length; i++) {
    if (values[i]! > values[peak]!) peak = i;
    const top = values[peak]!;
    const d = top > 0 ? values[i]! / top - 1 : 0;
    if (d < best.drawdown) best = { drawdown: d, peak, trough: i };
  }
  return best;
}

/** Compound annual growth rate of a value series sampled `periodsPerYear` times a year. */
export function cagr(values: readonly number[], periodsPerYear: number): number | undefined {
  const a = values[0];
  const b = values.at(-1);
  const years = (values.length - 1) / periodsPerYear;
  if (a === undefined || b === undefined || !(a > 0) || !(b >= 0) || !(years > 0)) return undefined;
  return (b / a) ** (1 / years) - 1;
}

/** Calmar ratio (Young 1991): CAGR over the size of the maximum drawdown. */
export function calmar(values: readonly number[], periodsPerYear: number): number | undefined {
  const g = cagr(values, periodsPerYear);
  const d = maxDrawdown(values).drawdown;
  return g === undefined || d === 0 ? undefined : g / -d;
}

/**
 * Jensen's alpha and beta against a benchmark's returns over the same
 * periods: β = cov(r, b) / var(b); α = mean(r − rf) − β·mean(b − rf), per
 * period and annualised (× periods per year).
 */
export function alphaBeta(
  returns: readonly number[],
  benchmark: readonly number[],
  o: RiskFree
): { alpha: number; alphaAnnual: number; beta: number } | undefined {
  const n = Math.min(returns.length, benchmark.length);
  if (n < 2) return undefined;
  const r = returns.slice(0, n);
  const b = benchmark.slice(0, n);
  const mr = mean(r);
  const mb = mean(b);
  let cov = 0;
  let varB = 0;
  for (let i = 0; i < n; i++) {
    cov += (r[i]! - mr) * (b[i]! - mb);
    varB += (b[i]! - mb) ** 2;
  }
  // A benchmark that does not vary (beyond rounding) has no beta.
  if (Math.sqrt(varB / n) <= 1e-12 * Math.max(1, Math.abs(mb))) return undefined;
  const beta = cov / varB;
  const alpha = mr - o.riskFree - beta * (mb - o.riskFree);
  return { alpha, alphaAnnual: alpha * o.periodsPerYear, beta };
}

/** Profit factor: gross profit over gross loss of a sequence of trades' P&L. */
export function profitFactor(trades: readonly number[]): number | undefined {
  const won = trades.filter((t) => t > 0).reduce((a, b) => a + b, 0);
  const lost = -trades.filter((t) => t < 0).reduce((a, b) => a + b, 0);
  return lost > 0 ? won / lost : undefined;
}

/** Expectancy: the mean P&L per trade (win rate × mean win − loss rate × mean loss). */
export function expectancy(trades: readonly number[]): number | undefined {
  return trades.length ? mean(trades) : undefined;
}

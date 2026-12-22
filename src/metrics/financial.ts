/**
 * Financial metrics on a sequence of cash flows (issue #67): pure functions,
 * one value per period, the first at t = 0 (undiscounted). Each is checked
 * against a worked example in `tests/unit/metrics.test.ts`.
 *
 * Undefined, never Infinity or NaN, when a metric has no value (an IRR for
 * flows that never change sign, a payback that is never reached).
 */

/** Net present value at a rate per period: Σ c_t / (1 + r)^t, t from 0. */
export function npv(rate: number, flows: readonly number[]): number {
  let sum = 0;
  for (let t = 0; t < flows.length; t++) sum += (flows[t] ?? 0) / (1 + rate) ** t;
  return sum;
}

/** d NPV / d r, for Newton's method. */
function dNpv(rate: number, flows: readonly number[]): number {
  let sum = 0;
  for (let t = 1; t < flows.length; t++) sum -= (t * (flows[t] ?? 0)) / (1 + rate) ** (t + 1);
  return sum;
}

/**
 * Internal rate of return: the rate per period at which NPV is zero. Newton
 * from `guess` (Excel's default 10 %), then bisection over (−99.99 %, 10⁶ %)
 * if Newton fails. Undefined when the flows never change sign or no root is
 * bracketed.
 */
export function irr(flows: readonly number[], guess = 0.1): number | undefined {
  const pos = flows.some((c) => c > 0);
  const neg = flows.some((c) => c < 0);
  if (!pos || !neg) return undefined;
  let r = guess;
  for (let i = 0; i < 100; i++) {
    const f = npv(r, flows);
    const d = dNpv(r, flows);
    if (!Number.isFinite(f) || !Number.isFinite(d) || d === 0) break;
    const next = r - f / d;
    if (!(next > -1)) break;
    if (Math.abs(next - r) < 1e-12) return next;
    r = next;
  }
  let lo = -0.9999;
  let hi = 1e4;
  let flo = npv(lo, flows);
  if (flo * npv(hi, flows) > 0) return undefined;
  for (let i = 0; i < 300; i++) {
    const mid = (lo + hi) / 2;
    const fm = npv(mid, flows);
    if (flo * fm <= 0) hi = mid;
    else {
      lo = mid;
      flo = fm;
    }
  }
  return (lo + hi) / 2;
}

/** Return on investment: (gain − cost) / cost. Undefined for no cost. */
export function roi(gain: number, cost: number): number | undefined {
  return cost === 0 ? undefined : (gain - cost) / cost;
}

/** Periods until the running sum first reaches zero, linear within the period it does. */
function periodsToRecover(flows: readonly number[]): number | undefined {
  let sum = flows[0] ?? 0;
  if (sum >= 0) return 0;
  for (let t = 1; t < flows.length; t++) {
    const c = flows[t] ?? 0;
    if (sum + c >= 0) return t - 1 + -sum / c;
    sum += c;
  }
  return undefined;
}

/** Payback period: periods until the cumulative cash flow turns non-negative. */
export function payback(flows: readonly number[]): number | undefined {
  return periodsToRecover(flows);
}

/** Discounted payback: the same on present values at a rate per period. */
export function discountedPayback(rate: number, flows: readonly number[]): number | undefined {
  return periodsToRecover(flows.map((c, t) => c / (1 + rate) ** t));
}

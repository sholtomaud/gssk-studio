/**
 * Fixed-step RK4 for a small ODE system (issue #70). The kernel is not
 * differentiable and cannot hold a neural network, so training a learned
 * term needs its own integrator; it is checked against the kernel on the
 * same model without the term (tests/kernel/learned-term.test.ts).
 */

export type Rhs = (t: number, y: readonly number[]) => number[];

/** y at each of `at` (sorted, within [t0, t1]), integrated from y0 at t0 with step dt. */
export function integrate(
  rhs: Rhs,
  y0: readonly number[],
  t0: number,
  dt: number,
  at: readonly number[]
): number[][] {
  const out: number[][] = [];
  let y = [...y0];
  let t = t0;
  let next = 0;
  const n = y.length;
  const axpy = (a: readonly number[], k: readonly number[], h: number) =>
    a.map((v, i) => v + h * k[i]!);
  while (next < at.length) {
    while (next < at.length && at[next]! <= t + 1e-9) {
      out.push([...y]);
      next++;
    }
    if (next >= at.length) break;
    const h = Math.min(dt, at[next]! - t);
    const k1 = rhs(t, y);
    const k2 = rhs(t + h / 2, axpy(y, k1, h / 2));
    const k3 = rhs(t + h / 2, axpy(y, k2, h / 2));
    const k4 = rhs(t + h, axpy(y, k3, h));
    const ny = new Array<number>(n);
    for (let i = 0; i < n; i++)
      ny[i] = y[i]! + (h / 6) * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!);
    y = ny;
    t += h;
  }
  return out;
}

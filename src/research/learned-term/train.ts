/**
 * Train a learned outflow on one storage (issue #70, ADR 0038): the known
 * structure dS/dt = inflow − k·S stays as drawn, and a small MLP g(S) is added
 * as one extra outflow. The MLP's weights and the known rate are fitted
 * together by the studio's Levenberg–Marquardt against the observations,
 * integrating with RK4 in TypeScript (the kernel cannot hold a network).
 */
import { LevenbergMarquardt } from '../../fit/lm.ts';
import { evaluate, initialWeights, weightCount, type MlpShape } from './mlp.ts';
import { integrate } from './ode.ts';

export interface StorageData {
  times: readonly number[];
  values: readonly number[];
  /** Known constant inflow (source value × its rate). */
  inflow: number;
  /** Starting level. */
  s0: number;
  dt: number;
}

export interface Trained {
  shape: MlpShape;
  weights: number[];
  /** The known linear rate, refitted alongside the network. */
  k: number;
  sse: number;
  iterations: number;
  evaluations: number;
  /** g(S), the learned outflow. */
  g: (s: number) => number;
}

export interface TrainOptions {
  hidden?: number;
  seed?: number;
  maxIterations?: number;
  /** Independent starts from seeds seed, seed + 1, …; the lowest SSE wins (default 3). */
  starts?: number;
}

/**
 * The best of several starts: a network whose units saturate early is stuck
 * at the best straight-line outflow, so one start is not enough (found in
 * the spike: one seed in three, at four hidden units).
 */
export function trainLearnedOutflow(
  data: StorageData,
  k0: number,
  opts: TrainOptions = {}
): Trained {
  const seed = opts.seed ?? 1;
  let best: Trained | null = null;
  for (let i = 0; i < (opts.starts ?? 3); i++) {
    const t = trainOnce(data, k0, { ...opts, seed: seed + i });
    if (!best || t.sse < best.sse) best = t;
  }
  return best!;
}

function trainOnce(data: StorageData, k0: number, opts: TrainOptions): Trained {
  const peak = Math.max(...data.values.map(Math.abs), 1);
  const shape: MlpShape = {
    hidden: opts.hidden ?? 4,
    inputScale: peak,
    outputScale: data.inflow || 1,
  };
  const nw = weightCount(shape);
  // θ = [ln k, weights…]: k stays positive.
  const theta0 = [Math.log(k0), ...initialWeights(shape, opts.seed ?? 1, 0.1 * shape.outputScale)];
  const resid = (th: readonly number[]) => {
    const k = Math.exp(th[0]!);
    const w = th.slice(1);
    const y = integrate(
      (_t, v) => [data.inflow - k * v[0]! - evaluate(shape, w, v[0]!)],
      [data.s0],
      data.times[0]!,
      data.dt,
      data.times
    );
    return y.map((v, i) => (Number.isFinite(v[0]!) ? v[0]! - data.values[i]! : 1e6) / peak);
  };
  const lm = new LevenbergMarquardt(resid, theta0, {
    maxIterations: opts.maxIterations ?? 200,
    h: 1e-6,
  });
  while (!lm.done) lm.iterate();
  const th = lm.state.theta;
  const weights = th.slice(1, 1 + nw);
  return {
    shape,
    weights,
    k: Math.exp(th[0]!),
    sse: lm.state.sse * peak * peak,
    iterations: lm.state.iteration,
    evaluations: lm.state.evaluations,
    g: (s) => evaluate(shape, weights, s),
  };
}

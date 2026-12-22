/**
 * Multi-start calibration (#59): the same fit from several starting points,
 * in parallel on the worker pool, keeping the best. Levenberg–Marquardt finds
 * a local optimum; if starts that differ by a factor of a few end in
 * different places, the person should know.
 *
 * Start 0 is the model's own values. Start i > 0 draws each parameter from
 * the seeded stream `uniforms(taskSeed(seed, i))`: a log-scale parameter is
 * multiplied by 4^u, a linear one moved by u·max(|x|, 1)/2, with u uniform on
 * [−1, 1], then clamped to its bounds. The best start is the lowest misfit,
 * ties to the lowest index, so the answer depends on the seed alone, not on
 * the pool's size (NFR-DET-001).
 */
import type { StudioModel } from '../model/types.ts';
import { taskSeed, uniforms } from '../sim/seeds.ts';
import type { WorkerPool } from '../workers/pool.ts';
import type { SimApiOf } from '../workers/sim-api.ts';
import type { CalibrationOptions, CalibrationResult } from './calibrate.ts';
import {
  clamp,
  getParam,
  keyOf,
  resolveParam,
  type FitParam,
  type FitParamSpec,
} from './parameters.ts';

export const MAX_STARTS = 32;
/** Two starts agree when their misfits are within this fraction of each other. */
export const AGREE_SSE = 1e-3;

export function startingPoints(
  model: StudioModel,
  specs: readonly FitParamSpec[],
  starts: number,
  seed: string
): Record<string, number>[] {
  const params = specs.map(
    (s): FitParam =>
      resolveParam(model, s) ?? { key: keyOf(s), label: keyOf(s), group: 'rates', scale: 'log' }
  );
  const x0 = params.map((p) => getParam(model, p.key) ?? NaN);
  return Array.from({ length: starts }, (_, i) => {
    const u = uniforms(taskSeed(seed, i));
    return Object.fromEntries(
      params.map((p, j) => {
        const x = x0[j] as number;
        if (i === 0) return [p.key, x];
        const r = 2 * u() - 1;
        const v = p.scale === 'log' ? x * 4 ** r : x + (r * Math.max(Math.abs(x), 1)) / 2;
        return [p.key, clamp(p, v)];
      })
    );
  });
}

export interface StartOutcome {
  start: Record<string, number>;
  /** NaN when the start failed. */
  sse: number;
  after: Record<string, number>;
  stop: CalibrationResult['stop'] | 'failed';
  /** Why the start failed (e.g. the kernel diverged from it). */
  error?: string;
}

export interface MultiStartResult {
  /** The best start's calibration. */
  best: CalibrationResult;
  bestIndex: number;
  seed: string;
  starts: StartOutcome[];
  /** Starts whose misfit is within `AGREE_SSE` of the best. */
  agreeing: number;
  /** Their fitted values differ by at most this fraction (0 for one start). */
  spread: number;
}

export function summarise(
  results: readonly (CalibrationResult | Error)[],
  starts: readonly Record<string, number>[],
  seed: string
): MultiStartResult {
  let bestIndex = -1;
  results.forEach((r, i) => {
    if (r instanceof Error) return;
    const b = results[bestIndex];
    if (!b || b instanceof Error || r.sseAfter < b.sseAfter) bestIndex = i;
  });
  if (bestIndex < 0) throw results[0] as Error;
  const best = results[bestIndex] as CalibrationResult;
  const tol = AGREE_SSE * Math.max(best.sseAfter, 1e-12);
  const close = results.filter(
    (r): r is CalibrationResult => !(r instanceof Error) && r.sseAfter - best.sseAfter <= tol
  );
  let spread = 0;
  for (const r of close)
    (r.params ?? []).forEach((p, j) => {
      const b = best.params?.[j]?.after ?? p.after;
      const d = Math.abs(p.after - b) / Math.max(Math.abs(b), 1e-12);
      if (d > spread) spread = d;
    });
  return {
    best,
    bestIndex,
    seed,
    starts: results.map((r, i) =>
      r instanceof Error
        ? {
            start: starts[i] as Record<string, number>,
            sse: NaN,
            after: {},
            stop: 'failed' as const,
            error: r.message,
          }
        : {
            start: starts[i] as Record<string, number>,
            sse: r.sseAfter,
            after: Object.fromEntries((r.params ?? []).map((p) => [p.key, p.after])),
            stop: r.stop,
          }
    ),
    agreeing: close.length,
    spread,
  };
}

export async function multiStartCalibrate(
  pool: WorkerPool<SimApiOf>,
  model: StudioModel,
  specs: FitParamSpec[],
  maxIterations: number,
  options: CalibrationOptions & { starts: number; seed: string }
): Promise<MultiStartResult> {
  const { starts: n, seed, ...rest } = options;
  if (!(Number.isInteger(n) && n >= 1 && n <= MAX_STARTS))
    throw new Error(`Use from 1 to ${MAX_STARTS} starts.`);
  if (!/^\d{1,20}$/.test(seed) || BigInt(seed) >= 2n ** 64n)
    throw new Error('The seed must be a whole number from 0 to 2⁶⁴ − 1.');
  const starts = startingPoints(model, specs, n, seed);
  // A start the kernel diverges from fails alone; start 0's own errors (no
  // observations, unit errors) fail the whole fit, as a single calibration would.
  const results = await pool.map(starts, (w, start, i) =>
    w
      .calibrate(model, specs, maxIterations, i === 0 ? rest : { ...rest, start })
      .catch((e: unknown) => {
        if (i === 0 || (e instanceof Error && e.name === 'CancelledError')) throw e;
        return e instanceof Error ? e : new Error(String(e));
      })
  );
  return summarise(results, starts, seed);
}

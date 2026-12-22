/**
 * Ensembles and sensitivity shared out over a worker pool (#59).
 *
 * An ensemble of N runs is cut into chunks of at most `CHUNK_RUNS`, a cut that
 * depends only on N. Chunk i runs on the kernel with seed `taskSeed(seed, i)`,
 * and the chunks' envelopes are merged in chunk order: the min of mins, the
 * max of maxes, and the run-weighted mean. So the answer depends on the seed
 * and N, never on the pool's size; an ensemble of up to `CHUNK_RUNS` runs is
 * one chunk with the person's own seed, exactly the kernel's single call.
 *
 * Sensitivity is one task per rate, concatenated in the model's edge order:
 * exactly the serial answer.
 */
import type { Elasticity } from '../fit/sensitivity.ts';
import type { StudioModel } from '../model/types.ts';
import type { SimApiOf } from '../workers/sim-api.ts';
import type { WorkerPool } from '../workers/pool.ts';
import {
  EnsembleError,
  type EnsembleOptions,
  type EnsembleResult,
  type EnsembleSeries,
} from './ensemble.ts';
import { taskSeed } from './seeds.ts';

export const CHUNK_RUNS = 25;

/** Runs per chunk: as even as possible, each at most `size` (and at least 2 when N ≥ 2). */
export function chunkRuns(runs: number, size = CHUNK_RUNS): number[] {
  const n = Math.max(1, Math.ceil(runs / size));
  const base = Math.floor(runs / n);
  return Array.from({ length: n }, (_, i) => base + (i < runs % n ? 1 : 0));
}

export type PooledEnsembleResult = EnsembleResult & {
  manifest: EnsembleResult['manifest'] & { chunks: { runs: number; seed: string }[] };
};

/** Merge chunk envelopes (same model, same sampling) into one. */
export function mergeEnsembles(
  parts: readonly EnsembleResult[],
  opts: EnsembleOptions
): PooledEnsembleResult {
  const first = parts[0];
  if (!first) throw new Error('No ensemble chunks to merge.');
  const total = parts.reduce((a, p) => a + p.manifest.runs, 0);
  const nodes: EnsembleSeries[] = first.nodes.map((n, j) => {
    const len = n.mean.length;
    const min = new Float64Array(len).fill(Infinity);
    const max = new Float64Array(len).fill(-Infinity);
    const mean = new Float64Array(len);
    for (const p of parts) {
      const s = p.nodes[j] as EnsembleSeries;
      const w = p.manifest.runs / total;
      for (let i = 0; i < len; i++) {
        min[i] = Math.min(min[i] as number, s.min[i] as number);
        max[i] = Math.max(max[i] as number, s.max[i] as number);
        mean[i] = (mean[i] as number) + w * (s.mean[i] as number);
      }
    }
    return { id: n.id, label: n.label, min, mean, max };
  });
  return {
    manifest: {
      ...first.manifest,
      seed: opts.seed,
      runs: total,
      chunks: parts.map((p) => ({ runs: p.manifest.runs, seed: p.manifest.seed })),
    },
    times: first.times,
    nodes,
    elapsedMs: Math.max(...parts.map((p) => p.elapsedMs)),
  };
}

export async function pooledEnsemble(
  pool: WorkerPool<SimApiOf>,
  model: StudioModel,
  opts: EnsembleOptions
): Promise<PooledEnsembleResult> {
  const started = performance.now();
  const sizes = chunkRuns(Math.round(opts.runs));
  if (!/^\d{1,20}$/.test(opts.seed) || BigInt(opts.seed) >= 2n ** 64n)
    throw new EnsembleError('The seed must be a whole number from 0 to 2⁶⁴ − 1.');
  if (sizes.some((r) => r < 2)) {
    // Let the kernel's own validation say why (too few runs).
    await pool.run((w) => w.ensemble(model, opts));
  }
  const parts = await pool.map(sizes, (w, runs, i) =>
    w.ensemble(model, { ...opts, runs, seed: taskSeed(opts.seed, i) })
  );
  const merged = mergeEnsembles(parts, opts);
  merged.elapsedMs = performance.now() - started;
  return merged;
}

export async function pooledSensitivity(
  pool: WorkerPool<SimApiOf>,
  model: StudioModel,
  targets: string[]
): Promise<Elasticity[]> {
  const edges = model.edges.filter((e) => e.params.k > 0).map((e) => e.id);
  const parts = await pool.map(edges, (w, id) => w.sensitivity(model, targets, [id]));
  return parts.flat();
}

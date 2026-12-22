import { describe, expect, it } from 'vitest';
import {
  CancelledError,
  defaultPoolSize,
  WorkerPool,
  type PoolWorker,
} from '../../src/workers/pool.ts';
import { expose, wrap, type Endpoint } from '../../src/workers/rpc.ts';
import { splitmix64, taskSeed, uniforms } from '../../src/sim/seeds.ts';
import { chunkRuns, mergeEnsembles } from '../../src/sim/pooled.ts';
import type { EnsembleResult } from '../../src/sim/ensemble.ts';

/** A "worker" in this thread: the API served over a MessageChannel. */
function inProcess<Api extends Record<string, (...a: never[]) => unknown>>(
  make: () => Api,
  log: string[] = []
): () => PoolWorker<Api> {
  let n = 0;
  return () => {
    const id = n++;
    const { port1, port2 } = new MessageChannel();
    expose(make(), port2 as unknown as Endpoint);
    log.push(`start ${id}`);
    return {
      remote: wrap<Api>(port1 as unknown as Endpoint),
      terminate: () => {
        log.push(`terminate ${id}`);
        port1.close();
        port2.close();
      },
    };
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe('worker pool (#59)', () => {
  it('sizes itself one below the cores, from 1 to 8', () => {
    expect(defaultPoolSize(1)).toBe(1);
    expect(defaultPoolSize(2)).toBe(1);
    expect(defaultPoolSize(4)).toBe(3);
    expect(defaultPoolSize(64)).toBe(8);
    expect(defaultPoolSize(undefined)).toBe(1);
    expect(
      () =>
        new WorkerPool(
          inProcess(() => ({})),
          0
        )
    ).toThrow(/at least one/);
  });

  it('returns results in item order, whatever order they finish in, and never runs more than its size', async () => {
    let running = 0;
    let peak = 0;
    const api = () => ({
      async slow(x: number, ms: number) {
        running++;
        peak = Math.max(peak, running);
        await sleep(ms);
        running--;
        return x * 10;
      },
    });
    const pool = new WorkerPool(inProcess(api), 3);
    expect(pool.workers).toBe(0); // started on first use
    const out = await pool.map([1, 2, 3, 4, 5, 6, 7], (w, x) => w.slow(x, 40 - x * 5));
    expect(out).toEqual([10, 20, 30, 40, 50, 60, 70]);
    expect(peak).toBe(3);
    expect(pool.workers).toBe(3);
    pool.close();
  });

  it('passes a task’s error to its caller and keeps the worker', async () => {
    const pool = new WorkerPool(
      inProcess(() => ({
        boom(): number {
          throw new Error('kernel said no');
        },
        ok: () => 1,
      })),
      1
    );
    await expect(pool.run((w) => w.boom())).rejects.toThrow('kernel said no');
    await expect(pool.run((w) => w.ok())).resolves.toBe(1);
    expect(pool.startedTotal).toBe(1);
    pool.close();
  });

  it('cancel terminates every busy worker and rejects running and queued tasks', async () => {
    const log: string[] = [];
    const pool = new WorkerPool(
      inProcess(() => ({ hang: () => new Promise<number>(() => {}), ok: () => 2 }), log),
      2
    );
    const tasks = [1, 2, 3].map(() => pool.run((w) => w.hang()));
    await sleep(10);
    pool.cancel();
    for (const t of tasks) await expect(t).rejects.toBeInstanceOf(CancelledError);
    expect(log.filter((l) => l.startsWith('terminate'))).toEqual(['terminate 0', 'terminate 1']);
    // New work starts fresh workers.
    await expect(pool.run((w) => w.ok())).resolves.toBe(2);
    expect(pool.startedTotal).toBe(3);
    pool.close();
  });
});

describe('seeds for parallel work (NFR-DET-001)', () => {
  it('SplitMix64 matches the reference outputs', () => {
    // Reference: the first outputs of SplitMix64 seeded with 0 (Vigna, splitmix64.c).
    let s = 0n;
    const next = () => {
      const out = splitmix64(s);
      s = (s + 0x9e3779b97f4a7c15n) & ((1n << 64n) - 1n);
      return out;
    };
    expect(next().toString(16)).toBe('e220a8397b1dcdaf');
    expect(next().toString(16)).toBe('6e789e6aa1b965f4');
    expect(next().toString(16)).toBe('6c45d188009454f');
  });

  it('task 0 keeps the seed; other tasks get distinct, repeatable seeds', () => {
    expect(taskSeed('42', 0)).toBe('42');
    const seeds = Array.from({ length: 50 }, (_, i) => taskSeed('42', i));
    expect(new Set(seeds).size).toBe(50);
    expect(taskSeed('42', 7)).toBe(seeds[7]);
    for (const s of seeds) expect(BigInt(s) < 2n ** 64n).toBe(true);
  });

  it('uniforms are repeatable and in [0, 1)', () => {
    const a = uniforms('7');
    const b = uniforms('7');
    const xs = Array.from({ length: 1000 }, () => a());
    expect(xs).toEqual(Array.from({ length: 1000 }, () => b()));
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...xs)).toBeLessThan(1);
    expect(xs.reduce((s, x) => s + x, 0) / xs.length).toBeCloseTo(0.5, 1);
  });
});

describe('ensemble chunks', () => {
  it('cuts runs evenly into chunks of at most 25, each at least 2', () => {
    expect(chunkRuns(10)).toEqual([10]);
    expect(chunkRuns(25)).toEqual([25]);
    expect(chunkRuns(26)).toEqual([13, 13]);
    expect(chunkRuns(100)).toEqual([25, 25, 25, 25]);
    expect(chunkRuns(101)).toEqual([21, 20, 20, 20, 20]);
    expect(chunkRuns(500).every((r) => r <= 25 && r >= 2)).toBe(true);
    expect(chunkRuns(500).reduce((a, b) => a + b)).toBe(500);
  });

  it('merges envelopes: min of mins, max of maxes, run-weighted mean', () => {
    const part = (runs: number, seed: string, min: number[], mean: number[], max: number[]) =>
      ({
        manifest: { runs, seed, perturbation: 0.1 } as EnsembleResult['manifest'],
        times: Float64Array.from([0, 1]),
        nodes: [
          {
            id: 'a',
            label: 'A',
            min: Float64Array.from(min),
            mean: Float64Array.from(mean),
            max: Float64Array.from(max),
          },
        ],
        elapsedMs: runs,
      }) as EnsembleResult;
    const m = mergeEnsembles(
      [part(3, '1', [1, 2], [2, 3], [3, 4]), part(1, '9', [0, 5], [6, 5], [7, 5])],
      { runs: 4, perturbation: 0.1, seed: '1' }
    );
    const a = m.nodes[0]!;
    expect([...a.min]).toEqual([0, 2]);
    expect([...a.max]).toEqual([7, 5]);
    expect([...a.mean]).toEqual([0.75 * 2 + 0.25 * 6, 0.75 * 3 + 0.25 * 5]);
    expect(m.manifest.runs).toBe(4);
    expect(m.manifest.seed).toBe('1');
    expect(m.manifest.chunks).toEqual([
      { runs: 3, seed: '1' },
      { runs: 1, seed: '9' },
    ]);
  });
});

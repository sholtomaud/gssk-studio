/**
 * The worker pool on the real kernel (#59): the same answers on 1 worker and
 * on N. The "workers" here are in-process (MessageChannel), so this checks
 * the scheduling, seeding and merging; `scripts/bench-pool.ts` measures the
 * speed-up with real threads.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { trajectories } from '../../src/fit/calibrate.ts';
import { multiStartCalibrate, startingPoints } from '../../src/fit/multistart.ts';
import { elasticities } from '../../src/fit/sensitivity.ts';
import { interpolate } from '../../src/fit/stats.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import { ensembleModel } from '../../src/sim/ensemble.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { pooledEnsemble, pooledSensitivity } from '../../src/sim/pooled.ts';
import { WorkerPool, type PoolWorker } from '../../src/workers/pool.ts';
import { expose, wrap, type Endpoint } from '../../src/workers/rpc.ts';
import { createSimApi, type SimApiOf } from '../../src/workers/sim-api.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

function pool(size: number): WorkerPool<SimApiOf> {
  return new WorkerPool<SimApiOf>((): PoolWorker<SimApiOf> => {
    const { port1, port2 } = new MessageChannel();
    expose(
      createSimApi(async () => kernel),
      port2 as unknown as Endpoint
    );
    return {
      remote: wrap<SimApiOf>(port1 as unknown as Endpoint),
      terminate: () => (port1.close(), port2.close()),
    };
  }, size);
}

const reservoir = (): StudioModel => cloneModel(EXAMPLES[2]!.model);

/** Reservoir observed at 21 times with a ±3 % wobble, its rates knocked off. */
function observed(): { model: StudioModel; truth: number[] } {
  const t = reservoir();
  delete t._observations;
  const run = trajectories(kernel, t, ['reservoir']);
  const ts = Array.from({ length: 21 }, (_, i) => i * 5);
  const values = ts.map(
    (x, i) =>
      interpolate(run.times, run.series.get('reservoir')!, x) * (1 + 0.03 * Math.sin(i * 2.3))
  );
  const model = cloneModel(t);
  model._observations = [{ id: 'r', name: 'reservoir', target: 'reservoir', times: ts, values }];
  const truth = ['runoff', 'release'].map((id) => model.edges.find((e) => e.id === id)!.params.k);
  for (const id of ['runoff', 'release']) model.edges.find((e) => e.id === id)!.params.k *= 1.5;
  return { model, truth };
}

describe('worker pool on the kernel (#59)', () => {
  it('a 100-run ensemble is identical on 1 and 3 workers', async () => {
    const m = reservoir();
    const opts = { runs: 100, perturbation: 0.2, seed: '20261221' };
    const [a, b] = [await pooledEnsemble(pool(1), m, opts), await pooledEnsemble(pool(3), m, opts)];
    expect(a.manifest.chunks.map((c) => c.runs)).toEqual([25, 25, 25, 25]);
    expect(b.manifest.chunks).toEqual(a.manifest.chunks);
    expect(a.manifest.runs).toBe(100);
    expect(b.nodes.map((n) => [...n.min, ...n.mean, ...n.max])).toEqual(
      a.nodes.map((n) => [...n.min, ...n.mean, ...n.max])
    );
  });

  it('an ensemble of up to 25 runs is exactly the kernel’s single call', async () => {
    const m = reservoir();
    const opts = { runs: 20, perturbation: 0.1, seed: '7' };
    const direct = await ensembleModel(kernel, m, opts);
    const pooled = await pooledEnsemble(pool(3), m, opts);
    expect(pooled.nodes.map((n) => [...n.mean])).toEqual(direct.nodes.map((n) => [...n.mean]));
    expect(pooled.manifest.seed).toBe(direct.manifest.seed);
  });

  it('sensitivity on the pool is exactly the serial answer', async () => {
    const m = reservoir();
    const serial = elasticities(kernel, m, ['reservoir', 'town']);
    expect(await pooledSensitivity(pool(1), m, ['reservoir', 'town'])).toEqual(serial);
    expect(await pooledSensitivity(pool(3), m, ['reservoir', 'town'])).toEqual(serial);
  });

  it('multi-start calibration is identical on 1 and 3 workers, finds the truth and says the starts agree', async () => {
    const { model, truth } = observed();
    const opts = { starts: 4, seed: '11' };
    const a = await multiStartCalibrate(pool(1), model, ['runoff', 'release'], 40, opts);
    const b = await multiStartCalibrate(pool(3), model, ['runoff', 'release'], 40, opts);
    expect(b.starts).toEqual(a.starts);
    expect(b.bestIndex).toBe(a.bestIndex);
    expect(b.best.params).toEqual(a.best.params);
    expect(a.starts).toHaveLength(4);
    // Starts really differ, and all reach the same optimum.
    expect(new Set(a.starts.map((s) => s.start['edge:runoff:params.k'])).size).toBe(4);
    expect(a.agreeing).toBe(4);
    expect(a.spread).toBeLessThan(0.01);
    a.best.rates.forEach((r, i) => expect(r.after / truth[i]!).toBeCloseTo(1, 1));
    // "Before" is the model as given, not the start.
    for (const p of a.best.params!)
      expect(p.before).toBe(model.edges.find((e) => `edge:${e.id}:params.k` === p.key)!.params.k);
  });

  it('starting points: start 0 is the model, the rest within a factor of 4 and inside bounds', () => {
    const { model } = observed();
    const k = model.edges.find((e) => e.id === 'runoff')!.params.k;
    const pts = startingPoints(
      model,
      [{ key: 'edge:runoff:params.k', lo: k / 2, hi: k * 4 }, 'release'],
      20,
      '3'
    );
    expect(pts[0]!['edge:runoff:params.k']).toBe(k);
    for (const p of pts) {
      const v = p['edge:runoff:params.k']!;
      expect(v).toBeGreaterThanOrEqual(k / 2);
      expect(v).toBeLessThanOrEqual(k * 4);
    }
    expect(startingPoints(model, ['release'], 5, '3')).toEqual(
      startingPoints(model, ['release'], 5, '3')
    );
  });
});

#!/usr/bin/env node
/**
 * Benchmark the sim worker pool (#59) on this machine: a 100-run ensemble,
 * sensitivity, and an 8-start calibration of the reservoir example, on 1
 * worker and on N (default: cores − 1, at most 8), with real threads. Checks
 * that the answers are identical and prints the speed-up.
 *
 *   node scripts/bench-pool.ts [workers]
 */
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import { isDeepStrictEqual } from 'node:util';
import { multiStartCalibrate } from '../src/fit/multistart.ts';
import { EXAMPLES } from '../src/model/examples/index.ts';
import { cloneModel } from '../src/model/types.ts';
import { pooledEnsemble, pooledSensitivity } from '../src/sim/pooled.ts';
import { defaultPoolSize, WorkerPool } from '../src/workers/pool.ts';
import { wrap, type Endpoint } from '../src/workers/rpc.ts';
import type { SimApiOf } from '../src/workers/sim-api.ts';

const n = Number(process.argv[2] ?? defaultPoolSize(availableParallelism()));

function pool(size: number): WorkerPool<SimApiOf> {
  return new WorkerPool<SimApiOf>(() => {
    const w = new Worker(new URL('./bench-sim-worker.ts', import.meta.url));
    const ep: Endpoint = {
      postMessage: (m) => w.postMessage(m),
      addEventListener: (_t, l) => w.on('message', (data) => l({ data } as MessageEvent)),
    };
    return { remote: wrap<SimApiOf>(ep), terminate: () => void w.terminate() };
  }, size);
}

const model = cloneModel(EXAMPLES[2]!.model);
const calModel = cloneModel(model);
for (const id of ['runoff', 'release']) calModel.edges.find((e) => e.id === id)!.params.k *= 1.5;

const jobs: [string, (p: WorkerPool<SimApiOf>) => Promise<unknown>][] = [
  [
    '100-run ensemble',
    (p) => pooledEnsemble(p, model, { runs: 100, perturbation: 0.2, seed: '1' }),
  ],
  ['sensitivity', (p) => pooledSensitivity(p, model, ['reservoir', 'town'])],
  [
    '8-start calibration',
    (p) => multiStartCalibrate(p, calModel, ['runoff', 'release'], 40, { starts: 8, seed: '1' }),
  ],
];

const strip = (v: unknown): unknown =>
  JSON.parse(
    JSON.stringify(v, (k, x) =>
      k === 'elapsedMs' || k === 'at' ? 0 : x instanceof Float64Array ? [...x] : x
    )
  );

console.log(`cores ${availableParallelism()}, pool of ${n}\n`);
let failed = false;
for (const [name, job] of jobs) {
  const times: number[] = [];
  const answers: unknown[] = [];
  for (const size of [1, n]) {
    const p = pool(size);
    await job(p); // warm up: start the workers and load the kernel
    const t0 = performance.now();
    answers.push(strip(await job(p)));
    times.push(performance.now() - t0);
    p.close();
  }
  const same = isDeepStrictEqual(answers[0], answers[1]);
  if (!same) failed = true;
  console.log(
    `${name.padEnd(22)} 1 worker ${times[0]!.toFixed(0).padStart(6)} ms   ${n} workers ${times[1]!
      .toFixed(0)
      .padStart(
        6
      )} ms   ×${(times[0]! / times[1]!).toFixed(2)}   ${same ? 'identical' : 'DIFFERENT'}`
  );
}
process.exit(failed ? 1 : 0);

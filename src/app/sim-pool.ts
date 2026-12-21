/**
 * The UI's pool of sim workers (#59): calibration starts, ensemble chunks and
 * sensitivity columns in parallel, one kernel per worker. Workers start on
 * first use; this module itself is loaded on first use, so first load is
 * unchanged.
 */
import { defaultPoolSize, WorkerPool } from '../workers/pool.ts';
import { wrap } from '../workers/rpc.ts';
import type { SimApiOf } from '../workers/sim-api.ts';

let pool: WorkerPool<SimApiOf> | null = null;

export function simPool(): WorkerPool<SimApiOf> {
  pool ??= new WorkerPool<SimApiOf>(() => {
    const w = new Worker(new URL('../workers/sim.worker.ts', import.meta.url), {
      type: 'module',
      name: 'sim-pool',
    });
    return { remote: wrap<SimApiOf>(w), terminate: () => w.terminate() };
  }, defaultPoolSize(navigator.hardwareConcurrency));
  return pool;
}

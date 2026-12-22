/**
 * A pool of workers serving one RPC API (#59). Calibration starts, ensemble
 * chunks and sensitivity columns are independent kernel runs, so they are
 * shared out across up to `size` workers, each holding its own kernel.
 *
 * Results never depend on the pool's size: `map` returns them in the order
 * of its items, and every task carries its own inputs and seed. Workers start
 * on first use. `cancel()` terminates every worker that is running a task
 * (a worker inside a kernel run cannot read a message until the run ends),
 * rejects every queued and running task, and leaves idle workers alone.
 */
import type { Remote } from './rpc.ts';

export interface PoolWorker<Api> {
  remote: Remote<Api>;
  terminate(): void;
}

export class CancelledError extends Error {
  constructor(message = 'Cancelled.') {
    super(message);
    this.name = 'CancelledError';
  }
}

/** Workers to use: one fewer than the cores (the page needs one), from 1 to 8. */
export function defaultPoolSize(hardwareConcurrency: number | undefined, cap = 8): number {
  const n = Math.floor((hardwareConcurrency ?? 2) - 1);
  return Math.max(1, Math.min(cap, Number.isFinite(n) ? n : 1));
}

type Task<Api> = (w: Remote<Api>) => Promise<unknown>;

interface Job<Api> {
  task: Task<Api>;
  resolve: (v: unknown) => void;
  reject: (e: unknown) => void;
}

export class WorkerPool<Api> {
  readonly size: number;
  private readonly factory: () => PoolWorker<Api>;
  private readonly idle: PoolWorker<Api>[] = [];
  private readonly busy = new Map<PoolWorker<Api>, Job<Api>>();
  private readonly queue: Job<Api>[] = [];
  private started = 0;

  constructor(factory: () => PoolWorker<Api>, size: number) {
    if (!(Number.isInteger(size) && size >= 1))
      throw new Error('A pool needs at least one worker.');
    this.factory = factory;
    this.size = size;
  }

  /** Workers started so far (they start on first use). */
  get workers(): number {
    return this.idle.length + this.busy.size;
  }

  /** Workers started over the pool's life, replacements after a cancel included. */
  get startedTotal(): number {
    return this.started;
  }

  /** Run one task on the next free worker. */
  run<R>(task: (w: Remote<Api>) => Promise<R>): Promise<R> {
    return new Promise<R>((resolve, reject) => {
      this.queue.push({ task, resolve: resolve as (v: unknown) => void, reject });
      this.pump();
    });
  }

  /** Run a task per item, in parallel; results in the items' order. */
  map<T, R>(
    items: readonly T[],
    task: (w: Remote<Api>, item: T, index: number) => Promise<R>
  ): Promise<R[]> {
    return Promise.all(items.map((item, i) => this.run((w) => task(w, item, i))));
  }

  /** Stop everything: terminate running workers, reject running and queued tasks. */
  cancel(reason = 'Cancelled.'): void {
    const queued = this.queue.splice(0);
    for (const job of queued) job.reject(new CancelledError(reason));
    for (const [w, job] of [...this.busy]) {
      this.busy.delete(w);
      w.terminate();
      job.reject(new CancelledError(reason));
    }
  }

  /** Cancel, and terminate the idle workers too. */
  close(): void {
    this.cancel('The pool was closed.');
    for (const w of this.idle.splice(0)) w.terminate();
  }

  private pump(): void {
    while (this.queue.length > 0) {
      let w = this.idle.pop();
      if (!w && this.workers < this.size) {
        w = this.factory();
        this.started++;
      }
      if (!w) return;
      const job = this.queue.shift() as Job<Api>;
      this.busy.set(w, job);
      const worker = w;
      job.task(worker.remote).then(
        (v) => this.settle(worker, job, () => job.resolve(v)),
        (e: unknown) => this.settle(worker, job, () => job.reject(e))
      );
    }
  }

  private settle(w: PoolWorker<Api>, job: Job<Api>, done: () => void): void {
    // A cancelled job's worker was terminated and its promise already rejected.
    if (this.busy.get(w) !== job) return;
    this.busy.delete(w);
    this.idle.push(w);
    done();
    this.pump();
  }
}

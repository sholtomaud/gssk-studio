# ADR 0033 — A pool of sim workers, with answers independent of its size

**Status**: accepted (#59)

## Context

ADR 0004 put whole runs in one sim worker. Calibration, ensembles and sensitivity are many
independent kernel runs, CPU-bound and embarrassingly parallel; with one worker they use one core.
NFR-DET-001 requires that a seed gives the same answer every time, so parallelism must not make an
answer depend on how many cores the person's machine has.

## Decision

- **A generic pool** (`src/workers/pool.ts`) over the existing RPC: up to `size` workers (cores − 1,
  1–8), started on first use, a FIFO queue, `map` returning results in item order. **Cancel
  terminates** every busy worker and rejects running and queued tasks: a worker inside a kernel run
  cannot read a cancel message until the run ends.
- **The sim API is shared** (`src/workers/sim-api.ts`): the browser worker supplies the fetched and
  verified kernel, a Node worker the file on disk. So the pool is tested on the real kernel and
  benchmarked with real threads (`scripts/bench-pool.ts`).
- **Work is cut by its own size, never by the pool's**:
  - ensembles in chunks of at most 25 runs (an even cut that depends only on N), chunk i seeded
    `taskSeed(seed, i)` (SplitMix64 of the seed and i; chunk 0 keeps the seed), merged in chunk
    order. An ensemble of up to 25 runs is exactly the kernel's single call. Larger ensembles
    differ from what a single `GSSK_EnsembleForecast` call with that seed would give; the manifest
    lists the chunks and their seeds, so the band can be reproduced;
  - sensitivity one rate per task, concatenated in edge order: exactly the serial answer;
  - multi-start calibration one start per task, start i drawn from `uniforms(taskSeed(seed, i))`,
    the lowest misfit winning with ties to the first.
- A single-start calibration stays in one worker. Parallel Jacobian columns need
  Levenberg–Marquardt to drive evaluations from the UI thread (it is synchronous inside
  `CalibrationSession` today); that is a follow-up, recorded in SPEC §12.5.

## Consequences

- Up to 8 kernel instances can be alive at once, a few MB of wasm memory each.
- On a 4-core machine (3 workers) the benchmark measured a 100-run ensemble ×1.8–2.3, sensitivity
  ×1.4–2.2 and an 8-start calibration ×3.1–3.5, with identical answers (2026-12-21, this
  container; numbers vary by machine).
- Tests: `tests/unit/pool.test.ts` (ordering, concurrency, errors, cancel, seeds, chunking,
  merging); `tests/kernel/pool.test.ts` (1 vs 3 workers identical for ensembles, sensitivity and
  multi-start; a short ensemble equal to the kernel's single call).

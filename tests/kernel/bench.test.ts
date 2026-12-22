/**
 * Issue #61, replay mode: every benchmark task runs from its recorded replies
 * on the real kernel, so a change to the tools that breaks a task fails CI.
 * With BENCH_REPORT=<file>, the run's report is written there as JSON.
 */
import { writeFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { runTask, totalsOf, type BenchReport, type TaskScore } from '../../src/assistant/bench.ts';
import type { ProviderConfig } from '../../src/assistant/providers.ts';
import { replayFetch } from '../../src/assistant/bench.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { kernelTools } from '../bench/kernel-tools.ts';
import { BENCH_VERSION, TASKS } from '../bench/tasks.ts';
import { loadKernel } from './helpers.ts';

const replay: ProviderConfig = {
  kind: 'local',
  endpoint: 'http://127.0.0.1:8080',
  model: 'replay',
};

let kernel: GsskKernel;
const scores: TaskScore[] = [];
beforeAll(async () => {
  kernel = await loadKernel();
});

describe(`assistant benchmark v${BENCH_VERSION}, replay mode (issue #61)`, () => {
  it('has at least five tasks, each with criteria, a reference and a recording', () => {
    expect(TASKS.length).toBeGreaterThanOrEqual(5);
    expect(new Set(TASKS.map((t) => t.id)).size).toBe(TASKS.length);
    for (const t of TASKS) {
      expect(t.criteria.length).toBeGreaterThan(0);
      expect(t.replay.length).toBeGreaterThan(0);
      // The reference itself meets every criterion but the fit (it has no recording to fit).
      expect(t.reference().nodes.length).toBeGreaterThan(0);
    }
  });

  it.each(TASKS.map((t) => [t.id, t] as const))('%s: the recording solves it', async (_, task) => {
    const s = await runTask(task, {
      cfg: replay,
      key: undefined,
      fetch: replayFetch(task.replay),
      ...kernelTools(kernel),
    });
    scores.push(s);
    expect(s.error).toBeUndefined();
    expect(s.criteria.failed).toEqual([]);
    expect(s.toolErrors).toBe(0);
    expect(s.structure.distance).toBe(0);
    expect(s.stop).toBe('end');
  });

  it('a task the recording does not solve scores its failures', async () => {
    const task = TASKS.find((t) => t.id === 'odum-rules')!;
    const s = await runTask(
      { ...task, replay: [task.replay.at(-1)] },
      {
        cfg: replay,
        key: undefined,
        fetch: replayFetch([task.replay.at(-1)]),
        ...kernelTools(kernel),
      }
    );
    expect(s.criteria.passed).toBeLessThan(s.criteria.total);
    expect(s.criteria.failed.join(' ')).toMatch(/grass/);
    expect(s.structure.distance).toBe(4);
  });

  it('writes the report when asked', () => {
    const file = process.env.BENCH_REPORT;
    if (!file) return;
    const report: BenchReport = {
      label: process.env.BENCH_LABEL ?? 'replay',
      mode: 'replay',
      provider: 'local',
      model: 'replay',
      at: new Date().toISOString(),
      tasks: scores,
      totals: totalsOf(scores),
    };
    writeFileSync(file, `${JSON.stringify(report, null, 2)}\n`);
  });
});

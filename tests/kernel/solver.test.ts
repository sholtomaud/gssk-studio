/**
 * Issue #36: what a run says when auto falls back to RK4, and when it blows up.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import { explainRun } from '../../src/sim/explain.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

/** A storage that feeds its own growth: X' = k·X², which reaches Inf in finite time. */
function runaway(): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Runaway' },
    config: { t_start: 0, t_end: 50, dt: 0.01, method: 'rk4' },
    nodes: [
      { id: 'src', type: 'source', value: 1, visual: { x: 0, y: 0 } },
      { id: 'boom', type: 'storage', value: 10, visual: { x: 0, y: 0, label: 'Boom' } },
    ],
    edges: [
      {
        id: 'grow',
        origin: 'src',
        target: 'boom',
        logic: 'interaction',
        params: { k: 1, control_nodes: ['boom', 'boom'] },
      },
    ],
    _diagram: { boundaries: [] },
  };
}

describe('solver messages (issue #36)', () => {
  it('keeps a blown-up run up to the failure and names what went to NaN/Inf', async () => {
    const m = runaway();
    const r = await runModel(kernel, m);
    const b = r.diagnostics.blowUp;
    expect(b).not.toBeNull();
    expect(b!.nodes).toContain('boom');
    expect(b!.flows).toContain('grow');
    expect(b!.t).toBeGreaterThan(0);
    expect(b!.t).toBeLessThan(m.config.t_end);
    expect(r.manifest.stepsTaken).toBe(b!.step - 1);
    expect(r.times.length).toBeGreaterThan(1);
    expect(r.times.at(-1)).toBeLessThanOrEqual(b!.t);
    // Every kept sample is finite: the chart draws the run up to the failure.
    for (const v of r.nodes.find((n) => n.id === 'boom')!.values)
      expect(Number.isFinite(v)).toBe(true);
    expect(r.diagnostics.solverConfident).toBe(false);

    const x = explainRun(r, m);
    expect(x.tone).toBe('critical');
    expect(x.label).toMatch(/^Blew up at t = .+ in “Boom”$/);
    expect(x.details.join('\n')).toMatch(/“grow” multiplies or divides storages/);
    expect(x.fixes.map((f) => f.label)).toContain('Halve the step');
  });

  it('calls the auto cross-check failing an RK4 fallback, and marks when (K-7)', async () => {
    const m = cloneModel(EXAMPLES.find((e) => e.id === 'seasonal')!.model);
    m.config.method = 'auto';
    const r = await runModel(kernel, m);
    const d = r.diagnostics;
    expect(d.blowUp).toBeNull();
    expect(d.fallbackSteps).toBeGreaterThan(0);
    expect(r.manifest.rk4FallbackSteps).toBe(d.fallbackSteps);
    expect(d.firstFallbackT).toBeGreaterThan(0);
    expect(d.fallbackSpans.length).toBeGreaterThan(0);
    const covered = d.fallbackSpans.reduce((s, [a, b]) => s + (b - a), 0);
    expect(covered).toBeGreaterThanOrEqual(d.fallbackSteps * m.config.dt - 1e-6);

    const x = explainRun(r, m);
    expect(x.tone).toBe('warning');
    expect(x.label).not.toMatch(/diverged/i);
    expect(x.label).toMatch(/Auto used RK4 on/);
    expect(x.summary).toMatch(/Nothing failed/);
    expect(x.details.join('\n')).toMatch(/forced.*K-7/);
    expect(x.fixes[0]).toMatchObject({ label: 'Run with rk4', config: { method: 'rk4' } });
  });

  it('says nothing is wrong when nothing is', async () => {
    const m = EXAMPLES[0]!.model;
    const r = await runModel(kernel, m);
    expect(r.diagnostics.fallbackSteps).toBe(0);
    expect(r.manifest.rk4FallbackSteps).toBe(0);
    expect(r.manifest.stepsTaken).toBe(r.manifest.steps);
    expect(explainRun(r, m)).toMatchObject({ tone: 'good', label: 'Solver OK', fixes: [] });
  });
});

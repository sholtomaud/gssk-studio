/**
 * The assistant's compute_metric (issue #67): the app computes the figure on
 * a kernel run; the assistant may only quote what it returns (NFR-HON-002).
 */
import { describe, expect, it } from 'vitest';
import { callTool, TOOLS, type ToolContext } from '../../src/assistant/tools.ts';
import { addNode } from '../../src/model/ops.ts';
import { emptyModel } from '../../src/model/types.ts';

const times = [0, 1, 2, 3];
function context(): ToolContext {
  const draft = addNode(emptyModel(), 'storage', { x: 0, y: 0 }, 'Bank').model;
  return {
    draft,
    steps: [],
    author: { provider: 'local', model: 'test-model' },
    now: () => '2026-12-21T00:00:00.000Z',
    runSeries: async () => ({
      times,
      nodes: [{ id: 'bank', values: [100, 110, 121, 133.1] }],
      flows: [],
    }),
  };
}

const args = {
  metric: 'npv',
  target: 'bank',
  benchmark: null,
  renewable: null,
  non_renewable: null,
  purchased: null,
  period: 1,
  rate: 0.1,
  risk_free: null,
  target_return: null,
  periods_per_year: null,
  initial: 25,
  save: false,
};

describe('compute_metric (issue #67)', () => {
  it('is offered with a strict schema listing every metric', () => {
    const t = TOOLS.find((x) => x.name === 'compute_metric')!;
    expect(t.parameters.properties.metric).toMatchObject({
      enum: expect.arrayContaining(['npv', 'esi']),
    });
  });

  it('returns the app’s figure with its formula, inputs and source', async () => {
    const ctx = context();
    const r = await callTool(ctx, 'compute_metric', args);
    expect(r.ok, JSON.stringify(r.result)).toBe(true);
    const v = r.result as { value: number; formula: string; inputs: string; source: string };
    // −25, then 10, 11 and 12.1 at 10 %: 10/1.1 + 11/1.21 + 12.1/1.331 = 27.27…
    expect(v.value).toBeCloseTo(-25 + 10 / 1.1 + 11 / 1.21 + 12.1 / 1.331, 9);
    expect(v.formula).toContain('Σ');
    expect(v.source).toContain('Excel');
    expect(ctx.draft._metrics).toBeUndefined();
  });

  it('saves the metric to the model when asked', async () => {
    const ctx = context();
    await callTool(ctx, 'compute_metric', { ...args, save: true });
    expect(ctx.draft._metrics).toEqual([
      { id: 'npv', metric: 'npv', target: 'bank', period: 1, params: { rate: 0.1, initial: 25 } },
    ]);
    expect(ctx.steps.at(-1)).toMatch(/metric/i);
  });

  it('refuses an unknown series or metric, and without a way to run', async () => {
    expect((await callTool(context(), 'compute_metric', { ...args, target: 'nope' })).ok).toBe(
      false
    );
    expect((await callTool(context(), 'compute_metric', { ...args, metric: 'magic' })).ok).toBe(
      false
    );
    const ctx = context();
    delete ctx.runSeries;
    expect((await callTool(ctx, 'compute_metric', args)).ok).toBe(false);
  });
});

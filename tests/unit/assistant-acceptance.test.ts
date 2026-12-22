import { describe, expect, it } from 'vitest';
import { callTool, CHAT_TOOLS, type ToolContext } from '../../src/assistant/tools.ts';
import type { RunLike } from '../../src/fit/acceptance.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';

// The assistant reads, evaluates and proposes acceptance criteria (#58, ADR 0037);
// what it proposes is never active until the person approves it.

const AT = '2026-12-21T00:00:00.000Z';

function reservoir(): StudioModel {
  return cloneModel(exampleById('reservoir')!.model);
}

/** A run that passes exactly through the gauge's points. */
function perfectRun(m: StudioModel): RunLike {
  const obs = m._observations![0]!;
  const times = [...obs.times];
  return {
    times,
    nodes: m.nodes.map((n) => ({
      id: n.id,
      type: n.type,
      values: n.id === obs.target ? [...obs.values] : times.map(() => 1),
    })),
    flows: [],
  };
}

function context(m = reservoir()): ToolContext {
  return {
    draft: m,
    steps: [],
    author: { provider: 'local', model: 'test-model' },
    now: () => AT,
    runSeries: async (x) => perfectRun(x),
  };
}

async function ok(ctx: ToolContext, name: string, args: Record<string, unknown>) {
  const r = await callTool(ctx, name, args);
  expect(r.ok, JSON.stringify(r.result)).toBe(true);
  return r.result as Record<string, unknown>;
}

describe('acceptance tools (#58)', () => {
  it('offers the chat get, evaluate and propose', () => {
    const names = CHAT_TOOLS.map((t) => t.name);
    for (const n of ['get_acceptance', 'evaluate_acceptance', 'propose_acceptance'])
      expect(names).toContain(n);
  });

  it('proposes criteria that stay inactive, marked as the assistant’s, until approved', async () => {
    const ctx = context();
    const obsId = ctx.draft._observations![0]!.id;
    const r = await ok(ctx, 'propose_acceptance', {
      criteria: [
        {
          kind: 'fit',
          name: 'Good fit',
          obs: obsId,
          statistic: 'nse',
          op: '>=',
          threshold: 0.7,
          holdout_from: null,
          target: null,
          min: null,
          max: null,
          tolerance: null,
          from: null,
          to: null,
          max_params: null,
          max_correlation: null,
          max_rel_se: null,
        },
        {
          kind: 'bounds',
          name: 'Never overflows',
          obs: null,
          statistic: null,
          op: null,
          threshold: null,
          holdout_from: null,
          target: 'reservoir',
          min: 0,
          max: 300,
          tolerance: null,
          from: null,
          to: null,
          max_params: null,
          max_correlation: null,
          max_rel_se: null,
        },
      ],
      why: 'Moriasi et al. (2007) call NSE > 0.5 satisfactory',
    });
    expect(r.added).toHaveLength(2);
    const list = ctx.draft._acceptance!;
    expect(list).toHaveLength(2);
    for (const c of list) {
      expect(c.active).toBe(false);
      expect(c.by.by).toBe('assistant');
      expect(c.by.model).toBe('test-model');
    }
    expect(ctx.steps.join(' ')).toMatch(/acceptance/i);
  });

  it('refuses a malformed criterion and names why', async () => {
    const ctx = context();
    const r = await callTool(ctx, 'propose_acceptance', {
      criteria: [
        { kind: 'fit', name: 'x', obs: 'nope', statistic: 'nse', op: '>=', threshold: 0.7 },
      ],
      why: null,
    });
    expect(r.ok).toBe(false);
    expect(JSON.stringify(r.result)).toMatch(/nope/);
  });

  it('lists the criteria with who set them and whether they are active', async () => {
    const ctx = context();
    const obsId = ctx.draft._observations![0]!.id;
    ctx.draft._acceptance = [
      {
        id: 'nse',
        name: 'NSE ≥ 0.5',
        kind: 'fit',
        obsId,
        statistic: 'nse',
        op: '>=',
        threshold: 0.5,
        active: true,
        by: { by: 'user', at: AT },
      },
    ];
    const r = await ok(ctx, 'get_acceptance', {});
    expect(r.criteria).toEqual([
      expect.objectContaining({ id: 'nse', active: true, by: 'user', kind: 'fit' }),
    ]);
  });

  it('evaluates the active criteria on a run of the draft, and reports inactive ones apart', async () => {
    const ctx = context();
    const obsId = ctx.draft._observations![0]!.id;
    ctx.draft._acceptance = [
      {
        id: 'nse',
        name: 'NSE ≥ 0.9',
        kind: 'fit',
        obsId,
        statistic: 'nse',
        op: '>=',
        threshold: 0.9,
        active: true,
        by: { by: 'user', at: AT },
      },
      {
        id: 'b',
        name: 'Below 1',
        kind: 'bounds',
        target: obsId === 'x' ? 'x' : 'reservoir',
        max: 1,
        active: false,
        by: { by: 'assistant', at: AT },
      },
    ];
    const r = await ok(ctx, 'evaluate_acceptance', {});
    expect(r.accepted).toBe(true);
    expect(r.passed).toBe(1);
    expect(r.results).toEqual([expect.objectContaining({ id: 'nse', verdict: 'pass' })]);
    expect(r.inactive).toEqual([expect.objectContaining({ id: 'b' })]);
  });

  it('cannot evaluate without a way to run', async () => {
    const ctx = context();
    delete ctx.runSeries;
    const r = await callTool(ctx, 'evaluate_acceptance', {});
    expect(r.ok).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { callTool, type ToolContext } from '../../src/assistant/tools.ts';
import { SYSTEM_PROMPT } from '../../src/assistant/conversation.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';

const AT = '2026-12-10T00:00:00.000Z';

/** The reservoir example, holding water in kL, its gauge read in kg: a unit error. */
function mismatched(): StudioModel {
  const m = cloneModel(exampleById('reservoir')!.model);
  m.carriers = [{ id: 'water', unit: 'kL', _label: 'Water' }];
  m.nodes.find((n) => n.id === 'reservoir')!.carrier = 'water';
  m._observations![0]!.unit = 'kg';
  return m;
}

function context(draft: StudioModel, extra: Partial<ToolContext> = {}): ToolContext {
  return {
    draft,
    steps: [],
    author: { provider: 'local', model: 'test-model' },
    now: () => AT,
    ...extra,
  };
}

describe('the assistant and unit errors (issue #62)', () => {
  it('get_checks marks unit errors as blocking calibration', async () => {
    const r = await callTool(context(mismatched()), 'get_checks', {});
    expect(r.ok).toBe(true);
    expect(r.result).toContainEqual(
      expect.objectContaining({ severity: 'error', blocks: 'calibration', on: 'reservoir' })
    );
  });

  it('calibrate refuses a model with a unit error, names it, and never calls calibration', async () => {
    let called = false;
    const ctx = context(mismatched(), {
      calibrate: async () => {
        called = true;
        throw new Error('should not run');
      },
    });
    const r = await callTool(ctx, 'calibrate', { flows: ['runoff'], max_iterations: null });
    expect(r.ok).toBe(false);
    const text = JSON.stringify(r.result);
    expect(text).toContain('Fix the units before calibrating');
    expect(text).toContain('cannot convert');
    expect(called).toBe(false);
  });

  it('still runs a model with a unit error', async () => {
    let ran = false;
    const ctx = context(mismatched(), {
      run: async () => {
        ran = true;
        return { runId: 'r1', final: {} } as never;
      },
    });
    const r = await callTool(ctx, 'run_model', {});
    expect(r.ok, JSON.stringify(r.result)).toBe(true);
    expect(ran).toBe(true);
  });

  it('sets the model’s time unit, and describes each rate’s unit', async () => {
    const m = cloneModel(exampleById('reservoir')!.model);
    m.carriers = [{ id: 'water', unit: 'kL', _label: 'Water' }];
    for (const n of m.nodes) if (n.id !== 'town') n.carrier = 'water';
    const ctx = context(m);
    const set = await callTool(ctx, 'set_time_unit', { unit: 'd' });
    expect(set.ok, JSON.stringify(set.result)).toBe(true);
    expect(ctx.draft.metadata._time_unit).toBe('d');
    const d = (await callTool(ctx, 'describe_model', {})).result as {
      flows: { id: string; kUnit?: string }[];
    };
    expect(d.flows.find((f) => f.id === 'release')?.kUnit).toBe('1/d');
    const bad = await callTool(ctx, 'set_time_unit', { unit: 'fortnight' });
    expect(bad.ok).toBe(false);
  });

  it('tells the model to fix unit errors before calibrating', () => {
    expect(SYSTEM_PROMPT).toContain('unit and dimension error');
    expect(SYSTEM_PROMPT).toContain('set_time_unit');
  });
});

import { describe, expect, it } from 'vitest';
import { callTool, TOOLS, type ToolContext } from '../../src/assistant/tools.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { cloneModel } from '../../src/model/types.ts';

describe('the assistant can read the model’s equations (issue #111)', () => {
  it('get_equations returns the LaTeX the Equations view shows, and what it cannot write', async () => {
    expect(TOOLS.some((t) => t.name === 'get_equations')).toBe(true);
    const ctx: ToolContext = {
      draft: cloneModel(exampleById('cistern')!.model),
      steps: [],
      author: { provider: 'local', model: 'test-model' },
      now: () => '2026-12-21T00:00:00.000Z',
    };
    const r = await callTool(ctx, 'get_equations', {});
    expect(r.ok).toBe(true);
    const out = r.result as { latex: string; parameters: string; unsupported: string[] };
    expect(out.latex).toContain('\\frac{dQ_{\\text{Cistern}}}{dt}');
    expect(out.parameters).toContain('\\toprule');
    expect(out.unsupported).toEqual([]);
    // Reading never edits.
    expect(ctx.steps).toHaveLength(0);
  });
});

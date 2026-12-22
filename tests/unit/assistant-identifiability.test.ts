import { describe, expect, it } from 'vitest';
import { callTool, type ToolContext } from '../../src/assistant/tools.ts';
import type { CalibrationResult } from '../../src/fit/calibrate.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { cloneModel } from '../../src/model/types.ts';

const AT = '2026-12-21T00:00:00.000Z';
const fit = (rmse: number) => ({
  n: 11,
  excluded: 0,
  rmse,
  mae: rmse,
  bias: 0,
  r2: 1,
  nse: 1,
  kge: 1,
});

describe('calibrate tool reports identifiability (#63)', () => {
  it('passes on the flags and the app’s own advice', async () => {
    const draft = cloneModel(exampleById('reservoir')!.model);
    const ctx: ToolContext = {
      draft,
      steps: [],
      author: { provider: 'local', model: 'test-model' },
      now: () => AT,
      calibrate: async (m, ids) =>
        ({
          rates: ids.map((edgeId) => ({ edgeId, before: 1, after: 1, se: null, informed: true })),
          fits: [{ obsId: 'o', name: 'Level', target: 'reservoir', before: fit(2), after: fit(1) }],
          sseBefore: 4,
          sseAfter: 1,
          iterations: 3,
          runs: 9,
          stop: 'converged',
          model: m,
          identifiability: {
            stage: 'after',
            influence: [],
            condition: Infinity,
            flags: [{ kind: 'collinear', keys: ['a', 'b'], message: 'A and B act together.' }],
            advice: ['A and B act together. Fix all but one of a, b…'],
            identifiable: [],
          },
        }) satisfies CalibrationResult,
    };
    const r = await callTool(ctx, 'calibrate', { flows: ['runoff'], max_iterations: null });
    expect(r.ok).toBe(true);
    expect((r.result as Record<string, unknown>).identifiability).toEqual({
      flags: [{ kind: 'collinear', keys: ['a', 'b'] }],
      advice: ['A and B act together. Fix all but one of a, b…'],
      identifiable: [],
    });
  });
});

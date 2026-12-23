/**
 * Built-in currencies reach the kernel as declared carriers (ADR 0053): a
 * model whose stores carry `aud` with nothing declared runs, and runs the
 * same as the one that declares it.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import type { StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const V = { x: 0, y: 0 };

function savings(declared: boolean): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Savings', _currency: 'AUD' },
    config: { t_start: 0, t_end: 12, dt: 0.1, method: 'rk4' },
    nodes: [
      { id: 'bank', type: 'storage', value: 1000, carrier: 'aud', visual: V },
      { id: 'savings', type: 'storage', value: 0, carrier: 'aud', visual: V },
    ],
    // No carrier on the flow: it carries what the bank holds.
    edges: [{ id: 'save', origin: 'bank', target: 'savings', logic: 'linear', params: { k: 0.1 } }],
    ...(declared
      ? { carriers: [{ id: 'aud', _label: 'Australian Dollar', _currency: 'AUD' }] }
      : {}),
    _diagram: { boundaries: [] },
  };
}

describe('built-in currencies in the kernel', () => {
  it('runs a model of AUD stores with nothing declared, as if AUD were declared', async () => {
    const bare = await runModel(kernel, savings(false));
    const declared = await runModel(kernel, savings(true));
    expect(bare.final.savings).toBeCloseTo(1000 * (1 - Math.exp(-1.2)), 3);
    expect(bare.final).toEqual(declared.final);
  });
});

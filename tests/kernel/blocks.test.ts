/**
 * Checking a building block on the pinned kernel (ADR 0017): the trust
 * levels the library's CI awards, earned one after another.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { blockFromGroup, type Block } from '../../src/model/blocks.ts';
import { groupNodes } from '../../src/model/groups.ts';
import { inputKey } from '../../src/model/provenance.ts';
import { emptyModel, type StudioModel } from '../../src/model/types.ts';
import { checkBlock } from '../../src/sim/block-check.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const AT = '2026-12-21T00:00:00.000Z';

/** A tank that drains at rate k = 0.1: its level is 10·e^(−0.1 t), a closed form to test against. */
function drain(): StudioModel {
  const m = emptyModel('Drain');
  m.config = { t_start: 0, t_end: 30, dt: 0.01, method: 'rk4' };
  m.nodes.push(
    { id: 'tank', type: 'storage', value: 10, visual: { x: 0, y: 0, label: 'Tank' } },
    { id: 'out', type: 'sink', value: 0, visual: { x: 200, y: 0, label: 'Out' } }
  );
  m.edges.push({ id: 'leak', origin: 'tank', target: 'out', logic: 'linear', params: { k: 0.1 } });
  return m;
}

function drainBlock(): Block {
  const { model, id } = groupNodes(drain(), ['tank', 'out'], 'Drain');
  const { block } = blockFromGroup(model, id!, { id: 'test/drain', version: '1.0.0' });
  const times = [0, 5, 10, 20, 30];
  block.tests = [
    {
      id: 'closed-form',
      source: 'Q(t) = Q0·e^(−kt)',
      observations: [{ target: 'tank', times, values: times.map((t) => 10 * Math.exp(-0.1 * t)) }],
      fitness: { stat: 'rmse', max: 1e-6 },
    },
  ];
  return block;
}

describe('checking a building block (ADR 0017)', () => {
  it('earns fitted when its checks pass, it runs reproducibly and its tests reproduce', async () => {
    const r = await checkBlock(kernel, drainBlock());
    expect(r.errors).toEqual([]);
    expect(r.trust).toBe('fitted');
    expect(r.tests[0]!.pass).toBe(true);
    expect(r.tests[0]!.series[0]!.stats!.rmse).toBeLessThan(1e-6);
    expect(r.kernel.sha256).toBe(kernel.info.sha256);
  });

  it('stops at runs when a test misses its fitness, and says by how much', async () => {
    const b = drainBlock();
    b.tests![0]!.set = { [inputKey('edge', 'leak', 'params.k')]: 0.2 };
    const r = await checkBlock(kernel, b);
    expect(r.trust).toBe('runs');
    expect(r.tests[0]!.pass).toBe(false);
    expect(r.tests[0]!.series[0]!.stats!.rmse).toBeGreaterThan(0.5);
  });

  it('stops at runs with no tests, and at structural when a run cannot finish', async () => {
    const b = drainBlock();
    delete b.tests;
    expect((await checkBlock(kernel, b)).trust).toBe('runs');
    b.edges[0]!.params.k = 1e308;
    b.nodes[0]!.value = 1e308;
    const r = await checkBlock(kernel, b);
    expect(r.trust).toBe('structural');
    expect(r.runProblem).toBeTruthy();
  });

  it('is unchecked when the model checks find an error', async () => {
    const b = drainBlock();
    b.config.dt = 0;
    const r = await checkBlock(kernel, b);
    expect(r.trust).toBe('unchecked');
    expect(r.errors.length).toBeGreaterThan(0);
  });

  it('lists every input without a source', async () => {
    const b = drainBlock();
    expect((await checkBlock(kernel, b)).unsourced).toEqual([
      'node:tank:value',
      'edge:leak:params.k',
    ]);
    b.provenance['node:tank:value'] = { by: 'user', at: AT, why: 'Starts full.' };
    b.provenance['edge:leak:params.k'] = { by: 'data', at: AT, cite: 'Test' };
    expect((await checkBlock(kernel, b)).unsourced).toEqual([]);
  });

  it('a run’s manifest says how much rests on cited data, calibration or assumption', async () => {
    const m = drain();
    m._provenance = { 'edge:leak:params.k': { by: 'data', at: AT, cite: 'Test' } };
    const r = await runModel(kernel, m);
    expect(r.manifest.inputSources).toEqual({
      cited: 1,
      calibration: 0,
      assumption: 0,
      unsourced: 1,
    });
  });
});

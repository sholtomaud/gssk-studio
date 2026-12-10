import { beforeAll, describe, expect, it } from 'vitest';
import { exampleById } from '../../src/model/examples/index.ts';
import { serialiseModel } from '../../src/model/io.ts';
import { toKernelModel } from '../../src/model/kernel-json.ts';
import { PATTERN_EXAMPLES, defaultPattern, patternNodeId } from '../../src/model/pattern.ts';
import { switchState } from '../../src/model/switch.ts';
import type { Forcing, ModelNode, StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel, type RunResult } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const V = { x: 0, y: 0 };

/** A supply through a patterned switch into a storage. */
function model(pattern: Forcing, t_end = 20, dt = 0.05): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Pattern' },
    config: { t_start: 0, t_end, dt, method: 'rk4' },
    nodes: [
      { id: 'grid', type: 'source', value: 2, visual: V },
      { id: 'sw', type: 'switch', value: 0, params: { k: 0.5 }, forcing: pattern, visual: V },
      { id: 'out', type: 'storage', value: 0, visual: V },
    ] as ModelNode[],
    edges: [
      { id: 'draw', origin: 'grid', target: 'sw', logic: 'linear', params: { k: 1 } },
      { id: 'pass', origin: 'sw', target: 'out', logic: 'linear', params: { k: 1 } },
    ],
    _diagram: { boundaries: [] },
  };
}

/**
 * Over every sample interval where the app's state holds throughout, `out`
 * gains exactly when the app shows the switch on. An interval that starts
 * on a switching time is left out: the step's first stage reads the
 * pattern's level from just before it, as a sensor's is read at a crossing.
 */
function expectFlowExactlyWhenOn(m: StudioModel, r: RunResult): void {
  const out = r.nodes.find((n) => n.id === 'out')!.values;
  const none = new Map<string, number>();
  let on = 0;
  let off = 0;
  for (let i = 0; i + 1 < r.times.length; i++) {
    const t0 = r.times[i]!;
    const t1 = r.times[i + 1]!;
    const eps = (t1 - t0) * 1e-6;
    const states = [t0 - eps, t0, (t0 + t1) / 2, t1].map((t) => switchState(m, 'sw', none, t)!.on);
    if (states.some((s) => s !== states[0])) continue;
    const gained = out[i + 1]! - out[i]!;
    if (states[0]) {
      on++;
      expect(gained, `t ${t0}`).toBeGreaterThan(1e-9);
    } else {
      off++;
      expect(Math.abs(gained), `t ${t0}`).toBeLessThan(1e-12);
    }
  }
  expect(on).toBeGreaterThan(0);
  expect(off).toBeGreaterThan(0);
}

describe('switch patterns (FR-RES-003, ADR 0023): the app’s on/off is the kernel’s flow', () => {
  it('a square pattern: period, duty and phase', async () => {
    const m = model({
      waveform: 'square',
      mean: 0.5,
      amplitude: 0.5,
      period: 4,
      duty: 0.3,
      phase: 1,
    });
    expectFlowExactlyWhenOn(m, await runModel(kernel, m));
  });

  it('a step pattern, on from t and off from t', async () => {
    const on = model(defaultPattern('step', { t_start: 0, t_end: 20, dt: 0.05, method: 'rk4' }));
    expectFlowExactlyWhenOn(on, await runModel(kernel, on));
    const off = model({ waveform: 'step', t_on: 7, v0: 1, v1: 0 });
    expectFlowExactlyWhenOn(off, await runModel(kernel, off));
  });

  it('a repeating table of on/off times', async () => {
    const m = model({
      waveform: 'table',
      times: [0, 1, 3, 6],
      values: [0, 1, 0, 0],
      interpolation: 'step',
      extrapolation: 'cycle',
    });
    expectFlowExactlyWhenOn(m, await runModel(kernel, m));
  });

  for (const ex of PATTERN_EXAMPLES) {
    it(`the ${ex.id} example pattern`, async () => {
      const m = model(ex.forcing, 24 * 7, 0.05);
      expectFlowExactlyWhenOn(m, await runModel(kernel, m));
    });
  }

  it('reads the pattern, not a level: its own threshold is set aside', async () => {
    const m = model({ waveform: 'step', t_on: 5, v0: 0, v1: 1 }, 10);
    m.nodes[1]!.params!.threshold = 100;
    expectFlowExactlyWhenOn(m, await runModel(kernel, m));
  });

  it('keeps the hidden pattern out of the results', async () => {
    const m = model(defaultPattern('square', { t_start: 0, t_end: 20, dt: 0.05, method: 'rk4' }));
    const r = await runModel(kernel, m);
    expect(r.nodes.map((n) => n.id)).toEqual(['grid', 'sw', 'out']);
    expect(r.flows.map((f) => f.id)).toEqual(['draw', 'pass']);
    expect(toKernelModel(m).nodes.map((n) => n.id)).toContain(patternNodeId('sw'));
  });

  it('runs the fridge example with its compressor cycling', async () => {
    const ex = exampleById('fridge')!;
    const r = await runModel(kernel, ex.model);
    expect(r.diagnostics.solverConfident).toBe(true);
    const sw = ex.model.nodes.find((n) => n.type === 'switch' && n.forcing)!;
    const states = Array.from(r.times, (t) => switchState(ex.model, sw.id, new Map(), t)!.on);
    expect(states).toContain(true);
    expect(states).toContain(false);
  });

  // Kernel request K-13 (SPEC §17). When this starts failing, the kernel gates
  // a switch by its own forcing: drop the rewrite in kernel-json.ts and this test.
  it('still passes flow through a switch whose own forcing is off (K-13 open)', () => {
    const m = model({ waveform: 'step', t_on: 100, v0: 0, v1: 1 }, 2, 0.1);
    const inst = kernel.init(serialiseModel(m));
    try {
      for (let i = 0; i < 10; i++) inst.step();
      expect(inst.state()[inst.nodeIndex('out')]).toBeGreaterThan(0.5);
    } finally {
      inst.free();
    }
  });
});

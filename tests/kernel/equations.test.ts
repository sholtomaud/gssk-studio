import { beforeAll, describe, expect, it } from 'vitest';
import { evaluateRates, modelEquations } from '../../src/model/equations.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { toKernelModel } from '../../src/model/kernel-json.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

/** A small seeded generator (NFR-DET-001), for levels away from the examples' own. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

const H = 1e-7;

/**
 * The kernel's dQ/dt at time t for the model's initial levels: one Euler
 * step of length H from t is Q + H·f(t, Q), so (Q₁ − Q₀)/H is f exactly, up
 * to rounding.
 */
function kernelRates(m: StudioModel): { levels: Map<string, number>; rates: Map<string, number> } {
  const k = toKernelModel(m);
  const inst = kernel.init(JSON.stringify(k));
  try {
    const q0 = Array.from(inst.state());
    inst.step(H);
    const q1 = Array.from(inst.state());
    return {
      levels: new Map(inst.nodeIds.map((id, i) => [id, q0[i]!])),
      rates: new Map(inst.nodeIds.map((id, i) => [id, (q1[i]! - q0[i]!) / H])),
    };
  } finally {
    inst.free();
  }
}

/** The example at time t, stepped by Euler with step H, with its stocks at seeded levels. */
function probe(m: StudioModel, t: number, random: (() => number) | null): StudioModel {
  const c = cloneModel(m);
  c.config = { ...c.config, t_start: t, t_end: t + 1, dt: H, method: 'euler' };
  if (random)
    for (const n of c.nodes)
      if (['storage', 'producer', 'consumer'].includes(n.type))
        n.value = n.value * (0.5 + random()) + random();
  return c;
}

describe('the printed equations are the kernel’s (issue #111 round trip)', () => {
  for (const ex of EXAMPLES) {
    it(`${ex.id}: every stock's dQ/dt matches the kernel's`, () => {
      const { t_start, t_end } = ex.model.config;
      const random = rng(111);
      const times = [
        t_start,
        t_start + (t_end - t_start) * 0.37,
        t_start + (t_end - t_start) * 0.81,
      ];
      for (const [i, t] of times.entries()) {
        const m = probe(ex.model, t, i === 0 ? null : random);
        const eq = modelEquations(m);
        expect(eq.unsupported, ex.id).toEqual([]);
        const { levels, rates } = kernelRates(m);
        const ours = evaluateRates(eq, levels, t);
        for (const b of eq.balances) {
          const want = rates.get(b.node);
          expect(want, `${ex.id} t=${t}: ${b.node} is a kernel state`).toBeDefined();
          const got = ours.get(b.node)!;
          expect(
            Math.abs(got - want!),
            `${ex.id} t=${t}: d${b.node}/dt ${got} vs kernel ${want}`
          ).toBeLessThan(1e-5 * Math.max(1, Math.abs(want!)));
        }
        // Every state the kernel integrates is a stock with a balance. A held
        // node (a source, a constant, a hidden pattern) follows its forcing.
        const held = new Set(
          toKernelModel(m)
            .nodes.filter((n) => n.type === 'source' || n.type === 'constant')
            .map((n) => String(n.id))
        );
        for (const [id, r] of rates)
          if (!held.has(id) && !eq.balances.some((b) => b.node === id))
            expect(Math.abs(r), `${ex.id} t=${t}: ${id} changes but has no balance`).toBeLessThan(
              1e-9
            );
      }
    });
  }

  /** Round-trip one model at these times, levels as given. */
  function expectSame(m: StudioModel, times: number[]): void {
    for (const t of times) {
      const p = probe(m, t, null);
      const eq = modelEquations(p);
      expect(eq.unsupported).toEqual([]);
      const { levels, rates } = kernelRates(p);
      const ours = evaluateRates(eq, levels, t);
      for (const b of eq.balances)
        expect(ours.get(b.node), `t=${t}: ${b.node}`).toBeCloseTo(rates.get(b.node)!, 5);
    }
  }

  it('cistern: while the flush valve is open, and after', () => {
    const m = EXAMPLES.find((e) => e.id === 'cistern')!.model;
    const eq = modelEquations(probe(m, 11, null));
    const { rates } = kernelRates(probe(m, 11, null));
    expect(rates.get('tank')).toBeLessThan(-1); // draining: the valve is on
    expect(evaluateRates(eq, new Map([['tank', 6]]), 11).get('tank')).toBeCloseTo(
      rates.get('tank')!,
      5
    );
    expectSame(m, [11, 12.5, 180.5, 200]);
  });

  it('every logic, a forced rate, a threshold, a switch with a sensor and a producer', () => {
    const node = (
      id: string,
      type: StudioModel['nodes'][number]['type'],
      value: number,
      extra = {}
    ) => ({
      id,
      type,
      value,
      visual: { x: 0, y: 0, label: id },
      ...extra,
    });
    const m: StudioModel = {
      metadata: { schema_version: 4, name: 'Every logic' },
      config: { t_start: 0, t_end: 10, dt: 0.1, method: 'rk4' },
      nodes: [
        node('src', 'source', 4),
        node('a', 'storage', 3),
        node('b', 'storage', 2),
        node('c', 'storage', 5),
        node('d', 'storage', 0.5),
        node('plant', 'producer', 2),
        node('sw', 'switch', 0, { params: { k: 0.3, threshold: 2.5 } }),
        node('out', 'storage', 0),
        node('heat', 'sink', 0),
      ],
      edges: [
        { id: 'feed', origin: 'src', target: 'a', logic: 'constant', params: { k: 2 } },
        {
          id: 'uptake',
          origin: 'a',
          target: 'b',
          logic: 'limit',
          params: { k: 0.6, threshold: 5 },
        },
        {
          id: 'uptake2',
          origin: 'a',
          target: 'b',
          logic: 'limit',
          params: { k: 0.2, control_node: 'c' },
        },
        {
          id: 'graze',
          origin: 'b',
          target: 'c',
          logic: 'interaction',
          params: { k: 0.02, control_nodes: ['a', 'd'] },
        },
        {
          id: 'topup',
          origin: 'src',
          target: 'c',
          logic: 'subtract',
          params: { k: 0.3, control_node: 'c' },
        },
        { id: 'mix', origin: 'b', target: 'd', logic: 'reversible', params: { k: 0.2 } },
        {
          id: 'share',
          origin: 'd',
          target: 'heat',
          logic: 'ratio',
          params: { k: 0.5, control_node: 'a' },
        },
        {
          id: 'pour',
          origin: 'c',
          target: 'heat',
          logic: 'threshold',
          params: { k: 0.4, threshold: 4 },
        },
        {
          id: 'grow',
          origin: 'src',
          target: 'plant',
          logic: 'linear',
          params: { k: 0.1 },
          forcing: { waveform: 'sine', mean: 0.1, amplitude: 0.05, period: 4 },
        },
        { id: 'draw', origin: 'a', target: 'sw', logic: 'linear', params: { k: 1 } },
        { id: 'sense', origin: 'c', target: 'sw', logic: 'linear', params: { k: 1 } },
        { id: 'pass', origin: 'sw', target: 'out', logic: 'linear', params: { k: 1 } },
      ],
      _diagram: { boundaries: [] },
    };
    expectSame(m, [0, 1.3, 2.9]);
  });
});

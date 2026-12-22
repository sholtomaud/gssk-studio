/**
 * The kernel's quality accounting against the emergy algebra oracle, on the
 * worked corpus (issue #76, K-18). Each corpus graph runs in GSSK with its
 * flows held at the corpus rates (`constant` logic, k = J), so both sides see
 * the same flows. This pins what the pinned kernel does today; when the
 * kernel adopts the algebra (K-18), the differences below disappear and this
 * test fails: then drop KERNEL_TODAY and assert agreement everywhere.
 * Written up in docs/kernel/K-18-emergy-algebra.md.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { emergyByAlgebra, type EmergyGraph } from '../../src/model/emergy/algebra.ts';
import { CORPUS } from '../fixtures/emergy/corpus.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

function kernelModel(id: string, g: EmergyGraph) {
  return {
    metadata: { schema_version: 4, name: id },
    config: { dt: 0.1, t_start: 0, t_end: 1, method: 'rk4' },
    nodes: g.nodes.map((n) =>
      n.kind === 'source'
        ? { id: n.id, type: 'source', value: 1, quality_input: n.transformity }
        : n.kind === 'sink'
          ? { id: n.id, type: 'sink', value: 0 }
          : { id: n.id, type: 'storage', value: 1e6, ...(n.mode ? { output_mode: n.mode } : {}) }
    ),
    edges: g.flows.map((f) => ({
      id: f.id,
      origin: f.from,
      target: f.to,
      logic: 'constant',
      params: { k: f.J },
      ...(f.mode ? { output_mode: f.mode } : {}),
    })),
  };
}

/** Each flow's quality flow from the kernel, after one step. */
function kernelQuality(id: string, g: EmergyGraph): Record<string, number> {
  const inst = kernel.init(JSON.stringify(kernelModel(id, g)));
  try {
    inst.step(0.1);
    const q = inst.edgeQualityFlows();
    const J = inst.flows();
    for (const f of g.flows) expect(J[inst.edgeIndex(f.id)], `${id} ${f.id} J`).toBe(f.J);
    return Object.fromEntries(inst.edgeIds.map((e, i) => [e, q[i]!]));
  } finally {
    inst.free();
  }
}

/**
 * What GSSK 5.3.0's GSSK_GetEdgeQualityFlow gives on each corpus flow where it
 * differs from the algebra; every other flow agrees. The kernel's Tr is a share of its origin's
 * outflow (Tr[to] = Σ Tr[from]·J/ΣJ_out(from)), its quality flow is Tr[from]·J,
 * used energy gets a share, node-level `replicate` is not applied, and a
 * feedback loop is solved as a linear system, so it counts twice.
 */
const KERNEL_TODAY: Record<string, Record<string, number>> = {
  chain: { P_heat: 900, P_C: 100, C_heat: 9, C_T: 1, T_heat: 0.1 },
  split: { A_heat: 500, A_B: 300, A_C: 200 },
  coproduct: { A_heat: 500, A_B: 300, A_C: 200 },
  'coproducts-rejoin': { A_B: 300, A_C: 200, B_D: 60, C_D: 20, D_heat: 150 },
  'splits-rejoin': { A_B: 300, A_C: 200, B_D: 60, C_D: 20, D_heat: 150 },
  feedback: { A_heat: 892.5, A_B: 210, B_A: 10, B_heat: 30 },
  'two-sources': { A_heat: 910_910, A_B: 100_100 },
  'converging-paths': { B_D: 50, B_E: 50, C_D: 50, D_heat: 150 },
};

describe('GSSK quality accounting vs the emergy algebra (issue #76, K-18)', () => {
  for (const ex of CORPUS) {
    it(`“${ex.title}”: agrees and differs flow by flow as documented`, () => {
      const oracle = emergyByAlgebra(ex.graph);
      const k = kernelQuality(ex.id, ex.graph);
      const today = KERNEL_TODAY[ex.id]!;
      for (const f of ex.graph.flows) {
        const want = oracle.flows.get(f.id)!.emergy;
        if (f.id in today) {
          expect(k[f.id], `${ex.id} ${f.id} (kernel today)`).toBeCloseTo(today[f.id]!, 6);
          expect(Math.abs(k[f.id]! - want), `${ex.id} ${f.id} differs`).toBeGreaterThan(1e-6);
        } else {
          expect(k[f.id], `${ex.id} ${f.id} agrees`).toBeCloseTo(want, 6);
        }
      }
    });
  }

  it('agrees on every flow out of a source: transformity × J', () => {
    for (const ex of CORPUS) {
      const sources = new Set(ex.graph.nodes.filter((n) => n.kind === 'source').map((n) => n.id));
      for (const f of ex.graph.flows.filter((x) => sources.has(x.from)))
        expect(KERNEL_TODAY[ex.id]![f.id], `${ex.id} ${f.id}`).toBeUndefined();
    }
  });

  it('applies replicate when it is set on each flow, but not on the node', () => {
    const co = CORPUS.find((e) => e.id === 'coproduct')!;
    const perFlow: EmergyGraph = {
      nodes: co.graph.nodes.map(({ mode: _m, ...n }) => n),
      flows: co.graph.flows.map((f) =>
        f.from === 'A' && f.to !== 'heat' ? { ...f, mode: 'replicate' as const } : f
      ),
    };
    const run = (g: EmergyGraph) => {
      const inst = kernel.init(JSON.stringify(kernelModel('co', g)));
      inst.step(0.1);
      const tr = inst.transformationRatios()!;
      const out = { B: tr[inst.nodeIndex('B')]!, C: tr[inst.nodeIndex('C')]! };
      inst.free();
      return out;
    };
    expect(run(co.graph)).toEqual({ B: expect.closeTo(0.3, 9), C: expect.closeTo(0.2, 9) });
    expect(run(perFlow)).toEqual({ B: expect.closeTo(1, 9), C: expect.closeTo(1, 9) });
  });

  it('reports no quality accounting while no source has a quality_input', () => {
    const chain = CORPUS.find((e) => e.id === 'chain')!;
    const model = kernelModel('off', chain.graph);
    for (const n of model.nodes) delete (n as { quality_input?: number }).quality_input;
    const inst = kernel.init(JSON.stringify(model));
    inst.step(0.1);
    expect(inst.transformationRatios()).toBeNull();
    expect([...inst.edgeQualityFlows()].every((q) => q === 0)).toBe(true);
    inst.free();
  });
});

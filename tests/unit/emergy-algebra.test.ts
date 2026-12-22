import { describe, expect, it } from 'vitest';
import {
  EmergyTooComplexError,
  emergyByAlgebra,
  hierarchyProblems,
  type EmergyGraph,
} from '../../src/model/emergy/algebra.ts';
import { CORPUS } from '../fixtures/emergy/corpus.ts';

const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 6);

describe('emergy algebra oracle (issue #76)', () => {
  for (const ex of CORPUS) {
    it(`reproduces “${ex.title}”`, () => {
      const r = emergyByAlgebra(ex.graph);
      for (const [id, em] of Object.entries(ex.flowEmergy)) close(r.flows.get(id)!.emergy, em);
      for (const [id, em] of Object.entries(ex.nodeEmergy ?? {}))
        close(r.nodes.get(id)!.emergy, em);
      expect(r.missing).toEqual([]);
    });
  }

  it('gives each flow its transformity, emergy per joule', () => {
    const chain = CORPUS.find((e) => e.id === 'chain')!;
    const r = emergyByAlgebra(chain.graph);
    close(r.flows.get('sun_P')!.transformity!, 1);
    close(r.flows.get('P_C')!.transformity!, 10);
    close(r.flows.get('C_T')!.transformity!, 100);
    // A used-energy flow carries no emergy, so it has no transformity.
    expect(r.flows.get('P_heat')!.transformity).toBeUndefined();
    // A unit's transformity is that of its product.
    close(r.nodes.get('P')!.transformity!, 10);
  });

  it('a flow’s own label overrides its origin’s (the kernel’s per-edge output_mode)', () => {
    const g: EmergyGraph = {
      nodes: [
        { id: 'sun', kind: 'source', transformity: 1 },
        { id: 'A', kind: 'unit', mode: 'partition' },
        { id: 'B', kind: 'unit' },
        { id: 'C', kind: 'unit' },
      ],
      flows: [
        { id: 'sun_A', from: 'sun', to: 'A', J: 1000 },
        { id: 'A_B', from: 'A', to: 'B', J: 300, mode: 'replicate' },
        { id: 'A_C', from: 'A', to: 'C', J: 200, mode: 'replicate' },
      ],
    };
    const r = emergyByAlgebra(g);
    close(r.flows.get('A_B')!.emergy, 1000);
    close(r.flows.get('A_C')!.emergy, 1000);
  });

  it('names a source with no transformity, and counts nothing from it', () => {
    const g: EmergyGraph = {
      nodes: [
        { id: 'sun', kind: 'source', transformity: 1 },
        { id: 'fuel', kind: 'source' },
        { id: 'A', kind: 'unit' },
      ],
      flows: [
        { id: 'sun_A', from: 'sun', to: 'A', J: 100 },
        { id: 'fuel_A', from: 'fuel', to: 'A', J: 5 },
      ],
    };
    const r = emergyByAlgebra(g);
    expect(r.missing).toEqual(['fuel']);
    close(r.nodes.get('A')!.emergy, 100);
  });

  it('ignores a flow that runs backwards (Odum: no emergy against the arrow)', () => {
    const g: EmergyGraph = {
      nodes: [
        { id: 'sun', kind: 'source', transformity: 1 },
        { id: 'A', kind: 'unit' },
        { id: 'B', kind: 'unit' },
        { id: 'C', kind: 'unit' },
      ],
      flows: [
        { id: 'sun_A', from: 'sun', to: 'A', J: 100 },
        { id: 'A_B', from: 'A', to: 'B', J: 10 },
        { id: 'A_C', from: 'A', to: 'C', J: -10 },
      ],
    };
    const r = emergyByAlgebra(g);
    close(r.flows.get('A_B')!.emergy, 100);
    close(r.flows.get('A_C')!.emergy, 0);
  });

  it('refuses a network whose paths are too many to follow, rather than hang', () => {
    // A complete graph of 12 units: every path from the source is a permutation.
    const n = 12;
    const nodes: EmergyGraph['nodes'] = [{ id: 's', kind: 'source', transformity: 1 }];
    const flows: EmergyGraph['flows'] = [];
    for (let i = 0; i < n; i++) {
      nodes.push({ id: `u${i}`, kind: 'unit' });
      flows.push({ id: `s_u${i}`, from: 's', to: `u${i}`, J: 1 });
      for (let j = 0; j < n; j++)
        if (i !== j) flows.push({ id: `u${i}_u${j}`, from: `u${i}`, to: `u${j}`, J: 1 });
    }
    expect(() => emergyByAlgebra({ nodes, flows }, { maxSteps: 100_000 })).toThrow(
      EmergyTooComplexError
    );
  });
});

describe('energy hierarchy (issue #76, used by #75)', () => {
  it('passes a chain whose transformity rises', () => {
    const chain = CORPUS.find((e) => e.id === 'chain')!;
    expect(hierarchyProblems(chain.graph, emergyByAlgebra(chain.graph))).toEqual([]);
  });

  it('flags a product whose transformity is lower than its main input’s', () => {
    // A takes 10 J of rain (Tr 1000) and 5 J of sun, and gives 100 J: more energy out
    // than in, so its product's transformity (≈100) is below rain's 1000.
    const g: EmergyGraph = {
      nodes: [
        { id: 'sun', kind: 'source', transformity: 1 },
        { id: 'rain', kind: 'source', transformity: 1000 },
        { id: 'A', kind: 'unit' },
        { id: 'B', kind: 'unit' },
      ],
      flows: [
        { id: 'rain_A', from: 'rain', to: 'A', J: 10 },
        { id: 'sun_A', from: 'sun', to: 'A', J: 5 },
        { id: 'A_B', from: 'A', to: 'B', J: 100 },
      ],
    };
    const probs = hierarchyProblems(g, emergyByAlgebra(g));
    expect(probs).toHaveLength(1);
    expect(probs[0]).toMatchObject({ node: 'A', input: 'rain_A', product: 'A_B' });
  });
});

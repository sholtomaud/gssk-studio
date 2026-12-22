/**
 * Worked emergy examples (issue #76): steady flows, the transformity of each
 * source, and each branching labelled split (partition) or co-product
 * (replicate). Synthetic (NFR-PRIV-002). Each one isolates one of Odum's
 * rules (Environmental Accounting, 1996, ch. 6; Brown and Herendeen 1996), in
 * the shape the textbooks draw it; the expected values are worked by hand
 * from the rules, step by step in each `why`, not copied from a published
 * table. Emergy in sej per unit time, energy in J per unit time.
 */
import type { EmergyGraph } from '../../../src/model/emergy/algebra.ts';

export interface CorpusExample {
  id: string;
  title: string;
  /** Which rule it tests, and the arithmetic of the expected values. */
  why: string;
  graph: EmergyGraph;
  /** Emergy per flow (sej per time unit). */
  flowEmergy: Record<string, number>;
  /** Emergy into each unit (empower, sej per time unit), where the example checks it. */
  nodeEmergy?: Record<string, number>;
}

export const CORPUS: CorpusExample[] = [
  {
    id: 'chain',
    title: 'A production chain: sun → producer → consumer → top consumer',
    why:
      'Rule 1: all the emergy into a unit goes to its product, none to its used energy. ' +
      'Sun 1000 J × 1 sej/J = 1000 sej. P makes 100 J of product (Tr 10), C makes 10 J (Tr 100): ' +
      'transformity rises along the chain while emergy stays 1000.',
    graph: {
      nodes: [
        { id: 'sun', kind: 'source', transformity: 1 },
        { id: 'P', kind: 'unit' },
        { id: 'C', kind: 'unit' },
        { id: 'T', kind: 'unit' },
        { id: 'heat', kind: 'sink' },
      ],
      flows: [
        { id: 'sun_P', from: 'sun', to: 'P', J: 1000 },
        { id: 'P_heat', from: 'P', to: 'heat', J: 900 },
        { id: 'P_C', from: 'P', to: 'C', J: 100 },
        { id: 'C_heat', from: 'C', to: 'heat', J: 90 },
        { id: 'C_T', from: 'C', to: 'T', J: 10 },
        { id: 'T_heat', from: 'T', to: 'heat', J: 10 },
      ],
    },
    flowEmergy: { sun_P: 1000, P_heat: 0, P_C: 1000, C_heat: 0, C_T: 1000, T_heat: 0 },
    nodeEmergy: { P: 1000, C: 1000, T: 1000 },
  },
  {
    id: 'split',
    title: 'A split: one product divided between two users',
    why:
      'Rule 3: a split divides emergy in proportion to energy. A gets 1000 sej and sends ' +
      '300 J to B and 200 J to C (its used energy is not a branch): B 1000 × 300/500 = 600, ' +
      'C 1000 × 200/500 = 400. Both carry A’s transformity, 1000/500 = 2.',
    graph: {
      nodes: [
        { id: 'sun', kind: 'source', transformity: 1 },
        { id: 'A', kind: 'unit', mode: 'partition' },
        { id: 'B', kind: 'unit' },
        { id: 'C', kind: 'unit' },
        { id: 'heat', kind: 'sink' },
      ],
      flows: [
        { id: 'sun_A', from: 'sun', to: 'A', J: 1000 },
        { id: 'A_heat', from: 'A', to: 'heat', J: 500 },
        { id: 'A_B', from: 'A', to: 'B', J: 300 },
        { id: 'A_C', from: 'A', to: 'C', J: 200 },
      ],
    },
    flowEmergy: { sun_A: 1000, A_heat: 0, A_B: 600, A_C: 400 },
    nodeEmergy: { A: 1000, B: 600, C: 400 },
  },
  {
    id: 'coproduct',
    title: 'Co-products: two products that can’t be made apart (wool and mutton)',
    why:
      'Rule 2: each co-product carries the full emergy of the process. B and C each get ' +
      '1000 sej; their transformities differ by their energy, 1000/300 and 1000/200 = 5.',
    graph: {
      nodes: [
        { id: 'sun', kind: 'source', transformity: 1 },
        { id: 'A', kind: 'unit', mode: 'replicate' },
        { id: 'B', kind: 'unit' },
        { id: 'C', kind: 'unit' },
        { id: 'heat', kind: 'sink' },
      ],
      flows: [
        { id: 'sun_A', from: 'sun', to: 'A', J: 1000 },
        { id: 'A_heat', from: 'A', to: 'heat', J: 500 },
        { id: 'A_B', from: 'A', to: 'B', J: 300 },
        { id: 'A_C', from: 'A', to: 'C', J: 200 },
      ],
    },
    flowEmergy: { sun_A: 1000, A_heat: 0, A_B: 1000, A_C: 1000 },
    nodeEmergy: { A: 1000, B: 1000, C: 1000 },
  },
  {
    id: 'coproducts-rejoin',
    title: 'Co-products that meet again downstream',
    why:
      'Rule 4: where co-products of one process are summed, only the largest is counted. ' +
      'B and C each carry 1000 sej from A; D takes all of both, but its emergy is ' +
      'max(1000, 1000) = 1000, not 2000.',
    graph: {
      nodes: [
        { id: 'sun', kind: 'source', transformity: 1 },
        { id: 'A', kind: 'unit', mode: 'replicate' },
        { id: 'B', kind: 'unit' },
        { id: 'C', kind: 'unit' },
        { id: 'D', kind: 'unit' },
        { id: 'heat', kind: 'sink' },
      ],
      flows: [
        { id: 'sun_A', from: 'sun', to: 'A', J: 1000 },
        { id: 'A_B', from: 'A', to: 'B', J: 300 },
        { id: 'A_C', from: 'A', to: 'C', J: 200 },
        { id: 'B_D', from: 'B', to: 'D', J: 100 },
        { id: 'C_D', from: 'C', to: 'D', J: 50 },
        { id: 'D_heat', from: 'D', to: 'heat', J: 150 },
      ],
    },
    flowEmergy: { sun_A: 1000, A_B: 1000, A_C: 1000, B_D: 1000, C_D: 1000, D_heat: 0 },
    nodeEmergy: { D: 1000 },
  },
  {
    id: 'splits-rejoin',
    title: 'Two branches of a split that meet again downstream',
    why:
      'Rule 3 with rule 4: split branches add back up. B gets 600 and C 400 of A’s 1000 sej; ' +
      'D takes both, 600 + 400 = 1000.',
    graph: {
      nodes: [
        { id: 'sun', kind: 'source', transformity: 1 },
        { id: 'A', kind: 'unit', mode: 'partition' },
        { id: 'B', kind: 'unit' },
        { id: 'C', kind: 'unit' },
        { id: 'D', kind: 'unit' },
        { id: 'heat', kind: 'sink' },
      ],
      flows: [
        { id: 'sun_A', from: 'sun', to: 'A', J: 1000 },
        { id: 'A_B', from: 'A', to: 'B', J: 300 },
        { id: 'A_C', from: 'A', to: 'C', J: 200 },
        { id: 'B_D', from: 'B', to: 'D', J: 100 },
        { id: 'C_D', from: 'C', to: 'D', J: 50 },
        { id: 'D_heat', from: 'D', to: 'heat', J: 150 },
      ],
    },
    flowEmergy: { sun_A: 1000, A_B: 600, A_C: 400, B_D: 600, C_D: 400, D_heat: 0 },
    nodeEmergy: { D: 1000 },
  },
  {
    id: 'feedback',
    title: 'A feedback loop: a consumer serves the producer that feeds it',
    why:
      'Rule 4: emergy is not counted twice around a loop. A gets 1000 sej from the sun; B ' +
      'gets all of it; B’s feedback to A carries 1000 sej (Tr 1000/50 = 20) but adds nothing ' +
      'to A, which is where that emergy came from. A stays at 1000, not 2000 or more.',
    graph: {
      nodes: [
        { id: 'sun', kind: 'source', transformity: 1 },
        { id: 'A', kind: 'unit' },
        { id: 'B', kind: 'unit' },
        { id: 'heat', kind: 'sink' },
      ],
      flows: [
        { id: 'sun_A', from: 'sun', to: 'A', J: 1000 },
        { id: 'A_heat', from: 'A', to: 'heat', J: 850 },
        { id: 'A_B', from: 'A', to: 'B', J: 200 },
        { id: 'B_A', from: 'B', to: 'A', J: 50 },
        { id: 'B_heat', from: 'B', to: 'heat', J: 150 },
      ],
    },
    flowEmergy: { sun_A: 1000, A_heat: 0, A_B: 1000, B_A: 1000, B_heat: 0 },
    nodeEmergy: { A: 1000, B: 1000 },
  },
  {
    id: 'two-sources',
    title: 'Two independent sources into one process (sun and rain)',
    why:
      'Rule 1: emergy from different sources adds. Sun 1000 J × 1 = 1000 sej; rain 10 J × ' +
      '1000 sej/J = 10 000 sej; A gets 11 000 sej and its 100 J product has Tr 110.',
    graph: {
      nodes: [
        { id: 'sun', kind: 'source', transformity: 1 },
        { id: 'rain', kind: 'source', transformity: 1000 },
        { id: 'A', kind: 'unit' },
        { id: 'B', kind: 'unit' },
        { id: 'heat', kind: 'sink' },
      ],
      flows: [
        { id: 'sun_A', from: 'sun', to: 'A', J: 1000 },
        { id: 'rain_A', from: 'rain', to: 'A', J: 10 },
        { id: 'A_heat', from: 'A', to: 'heat', J: 910 },
        { id: 'A_B', from: 'A', to: 'B', J: 100 },
      ],
    },
    flowEmergy: { sun_A: 1000, rain_A: 10000, A_heat: 0, A_B: 11000 },
    nodeEmergy: { A: 11000, B: 11000 },
  },
  {
    id: 'converging-paths',
    title: 'One source reaching a unit by two paths, one through a co-product',
    why:
      'Rule 4: the same source is counted once where its paths converge. A splits 1000 sej ' +
      'to B (500 J → 500 sej) and C (500 J → 500 sej). B is a co-product process: E and D each ' +
      'get B’s full 500. D also takes C’s 500. At D the two paths are different split ' +
      'branches of A, so they add: 500 + 500 = 1000.',
    graph: {
      nodes: [
        { id: 'sun', kind: 'source', transformity: 1 },
        { id: 'A', kind: 'unit', mode: 'partition' },
        { id: 'B', kind: 'unit', mode: 'replicate' },
        { id: 'C', kind: 'unit' },
        { id: 'D', kind: 'unit' },
        { id: 'E', kind: 'unit' },
        { id: 'heat', kind: 'sink' },
      ],
      flows: [
        { id: 'sun_A', from: 'sun', to: 'A', J: 1000 },
        { id: 'A_B', from: 'A', to: 'B', J: 500 },
        { id: 'A_C', from: 'A', to: 'C', J: 500 },
        { id: 'B_D', from: 'B', to: 'D', J: 100 },
        { id: 'B_E', from: 'B', to: 'E', J: 100 },
        { id: 'C_D', from: 'C', to: 'D', J: 100 },
        { id: 'D_heat', from: 'D', to: 'heat', J: 200 },
      ],
    },
    flowEmergy: { sun_A: 1000, A_B: 500, A_C: 500, B_D: 500, B_E: 500, C_D: 500 },
    nodeEmergy: { D: 1000, E: 500 },
  },
];

import { beforeAll, describe, expect, it } from 'vitest';
import { exampleById } from '../../src/model/examples/index.ts';
import { convertFlowForcing } from '../../src/model/flow-forcing.ts';
import {
  cloneModel,
  type Forcing,
  type ModelEdge,
  type StudioModel,
} from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const V = { x: 0, y: 0 };

/** A tank fed by a steady source and drained by one forced flow, read by a sensor-free sink. */
function model(e: Pick<ModelEdge, 'logic' | 'params' | 'forcing'>): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Flow forcing' },
    config: { t_start: 0, t_end: 30, dt: 0.05, method: 'rk4' },
    nodes: [
      { id: 'in', type: 'source', value: 4, visual: V },
      { id: 'tank', type: 'storage', value: 100, visual: V },
      { id: 'out', type: 'sink', value: 0, visual: V },
      { id: 'c', type: 'constant', value: 1.5, visual: V },
    ],
    edges: [
      { id: 'fill', origin: 'in', target: 'tank', logic: 'constant', params: { k: 4 } },
      { id: 'drain', origin: 'tank', target: 'out', ...e },
    ],
    _diagram: { boundaries: [] },
  };
}

/** The two runs' every node, at every sample, within a relative tolerance. */
async function expectSameRun(a: StudioModel, b: StudioModel): Promise<void> {
  const ra = await runModel(kernel, a);
  const rb = await runModel(kernel, b);
  expect(Array.from(rb.times)).toEqual(Array.from(ra.times));
  for (const s of ra.nodes) {
    const other = rb.nodes.find((n) => n.id === s.id)!.values;
    for (let i = 0; i < s.values.length; i++)
      expect(other[i]!, `${s.id} at t ${ra.times[i]}`).toBeCloseTo(s.values[i]!, 9);
  }
}

/** A waveform with its levels (not its times) multiplied by `by`. */
function scaled(f: Forcing, by: number): Forcing {
  const out: Forcing = { ...f };
  for (const k of ['v0', 'v1', 'slope', 'mean', 'amplitude'] as const)
    if (out[k] !== undefined) out[k] = out[k]! * by;
  if (out.values) out.values = out.values.map((v) => v * by);
  return out;
}

// Jitter is left out: a node's and an edge's draws come from different streams.
const waveforms: Forcing[] = [
  { waveform: 'step', t_on: 10, v0: 0.02, v1: 0.08 },
  { waveform: 'ramp', t_on: 5, v0: 0.01, slope: 0.002 },
  { waveform: 'sine', mean: 0.05, amplitude: 0.03, period: 7, phase: 1 },
  { waveform: 'square', mean: 0.03, amplitude: 0.02, period: 12, phase: 3 },
  { waveform: 'sawtooth', mean: 0.05, amplitude: 0.02, period: 5 },
  {
    waveform: 'table',
    times: [0, 1, 6],
    values: [0.1, 0, 0],
    interpolation: 'step',
    extrapolation: 'cycle',
  },
];

describe('converting a flow’s forcing keeps the run (issue #74, ADR 0024)', () => {
  for (const forcing of waveforms) {
    for (const [logic, params] of [
      ['linear', { k: 0.01 }],
      ['interaction', { k: 0.01, control_node: 'c' }],
      ['constant', { k: 3 }],
    ] as const) {
      it(`${logic} under ${forcing.waveform}`, async () => {
        // A constant flow's rate is an amount per time, so scale the wave's levels up.
        const f: Forcing = logic === 'constant' ? scaled(forcing, 50) : forcing;
        const m = model({ logic, params: { ...params }, forcing: f });
        const converted = convertFlowForcing(m, 'drain')!;
        expect(converted, logic).toBeDefined();
        await expectSameRun(m, converted.model);
      });
    }
  }

  it('the Household budget’s renewals bill as they did when they were forced flows', async () => {
    const now = exampleById('budget')!.model;
    const legacy = cloneModel(now);
    const sellers = new Set(
      now.edges.flatMap((e) => (e.logic === 'ratio' ? [e.params.numerator_node!] : []))
    );
    legacy.nodes = legacy.nodes.filter((n) => !sellers.has(n.id) && n.id !== 'month');
    const bill = (id: string) => now.nodes.find((n) => n.id === id)!.forcing!;
    legacy.edges = legacy.edges.map((e) =>
      e.logic === 'ratio'
        ? { ...e, logic: 'constant', params: { k: 0 }, forcing: bill(e.params.numerator_node!) }
        : e
    );
    const a = await runModel(kernel, legacy);
    const b = await runModel(kernel, now);
    for (const [id, v] of Object.entries(a.final)) expect(b.final[id], id).toBeCloseTo(v, 6);
    expect(a.final.car_insurance).toBeCloseTo(3600, 6);
  });
});

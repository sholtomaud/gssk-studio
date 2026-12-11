import { describe, expect, it } from 'vitest';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import {
  TIME_UNIT_ID,
  convertAllFlowForcing,
  convertBlocker,
  convertFlowForcing,
} from '../../src/model/flow-forcing.ts';
import type { Forcing, ModelEdge, StudioModel } from '../../src/model/types.ts';
import { validate } from '../../src/model/validate.ts';

const V = { x: 0, y: 0 };
const square: Forcing = { waveform: 'square', mean: 0.03, amplitude: 0.02, period: 12 };

/** A tank drained by one forced flow `e`, with a spare control `c`. */
function model(e: Partial<ModelEdge>): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Flow forcing' },
    config: { t_start: 0, t_end: 24, dt: 0.05, method: 'rk4' },
    nodes: [
      { id: 'tank', type: 'storage', value: 100, visual: { x: 100, y: 100 } },
      { id: 'out', type: 'sink', value: 0, visual: { x: 300, y: 100 } },
      { id: 'c', type: 'constant', value: 2, visual: V },
    ],
    edges: [
      {
        id: 'drain',
        origin: 'tank',
        target: 'out',
        logic: 'linear',
        params: { k: 0.01 },
        forcing: square,
        ...e,
      } as ModelEdge,
    ],
    _diagram: { boundaries: [] },
  };
}

describe('forcing on a flow is deprecated (issue #74, ADR 0024)', () => {
  it('warns in Checks, naming the flow, and says whether Convert can redraw it', () => {
    const w = validate(model({})).filter((i) => i.code === 'flow-forcing');
    expect(w).toHaveLength(1);
    expect(w[0]).toMatchObject({ severity: 'warning', ref: { kind: 'edge', id: 'drain' } });
    expect(w[0]!.message).toMatch(/deprecated: Convert/);
    const limit = model({ logic: 'limit', params: { k: 0.01, threshold: 5 } });
    expect(validate(limit).find((i) => i.code === 'flow-forcing')!.message).toMatch(
      /can't be converted automatically: its rate k doesn't factor out of limit logic/
    );
  });

  it('a linear flow reads a new forced source as an interaction control', () => {
    const r = convertFlowForcing(model({}), 'drain')!;
    const d = r.model.nodes.find((n) => n.id === r.driver)!;
    expect(r.driver).toBe('drain_driver');
    expect(d).toMatchObject({ type: 'source', value: 0.01, forcing: square });
    expect(d.visual.label).toBe('What drives drain');
    const e = r.model.edges[0]!;
    expect(e).toMatchObject({
      logic: 'interaction',
      params: { k: 1, control_node: 'drain_driver' },
    });
    expect(e.forcing).toBeUndefined();
    expect(validate(r.model).filter((i) => i.ref?.id !== 'c')).toEqual([]);
  });

  it('an interaction flow gains the driver as one more control', () => {
    const m = model({ logic: 'interaction', params: { k: 0.01, control_node: 'c' } });
    const e = convertFlowForcing(m, 'drain')!.model.edges[0]!;
    expect(e.params).toEqual({ k: 1, control_nodes: ['c', 'drain_driver'] });
  });

  it('a constant flow becomes the driver over one per time unit, shared between flows', () => {
    const m = model({ logic: 'constant', params: { k: 5 } });
    m.edges.push({ ...structuredClone(m.edges[0]!), id: 'drain2' });
    const once = convertFlowForcing(m, 'drain')!.model;
    expect(once.edges[0]!).toMatchObject({
      logic: 'ratio',
      params: { k: 1, numerator_node: 'drain_driver', control_node: TIME_UNIT_ID },
    });
    expect(once.nodes.find((n) => n.id === TIME_UNIT_ID)).toMatchObject({
      type: 'constant',
      value: 1,
    });
    const both = convertAllFlowForcing(m);
    expect(both.nodes.filter((n) => n.id.startsWith(TIME_UNIT_ID))).toHaveLength(1);
    expect(both.edges.every((e) => !e.forcing)).toBe(true);
    expect(validate(both).filter((i) => i.ref?.id !== 'c')).toEqual([]);
  });

  it('moves the forcing’s provenance to the driver, and never mutates its input', () => {
    const m = model({});
    const mark = { by: 'user' as const, at: '2026-12-11T00:00:00.000Z' };
    m._provenance = { 'edge:drain:forcing': mark };
    const before = structuredClone(m);
    const r = convertFlowForcing(m, 'drain')!;
    expect(r.model._provenance).toEqual({ 'node:drain_driver:forcing': mark });
    expect(m).toEqual(before);
  });

  it('leaves flows it can’t factor, and process pathways, for a person to redraw', () => {
    for (const logic of ['limit', 'threshold', 'ratio', 'reversible', 'subtract'] as const)
      expect(convertFlowForcing(model({ logic }), 'drain'), logic).toBeUndefined();
    const pathway = model({ visual: { process: { id: 'p', role: 'product' } } });
    expect(convertBlocker(pathway.edges[0]!)).toMatch(/pathway of an interaction process/);
    expect(convertFlowForcing(model({ forcing: undefined }), 'drain')).toBeUndefined();
  });

  it('no built-in example forces a flow', () => {
    for (const ex of EXAMPLES)
      expect(
        ex.model.edges.filter((e) => e.forcing).map((e) => e.id),
        ex.id
      ).toEqual([]);
  });
});

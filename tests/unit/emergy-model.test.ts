import { describe, expect, it } from 'vitest';
import { emergyIssues, emergyOfRun, toEmergyGraph } from '../../src/model/emergy/model.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { kernelHash, toKernelModel } from '../../src/model/kernel-json.ts';
import { emptyModel, type StudioModel } from '../../src/model/types.ts';
import { validate } from '../../src/model/validate.ts';

const at = { x: 0, y: 0 };

/** Sun into a producer that feeds two consumers and loses heat; fuel into the producer. */
function model(): StudioModel {
  const m = emptyModel('Emergy');
  m.nodes.push(
    { id: 'sun', type: 'source', value: 1000, quality_input: 1, visual: { ...at, label: 'Sun' } },
    { id: 'fuel', type: 'source', value: 5, visual: { ...at, label: 'Fuel' } },
    { id: 'P', type: 'storage', value: 1, visual: { ...at, label: 'Producer' } },
    { id: 'B', type: 'storage', value: 0, visual: at },
    { id: 'C', type: 'storage', value: 0, visual: at },
    { id: 'heat', type: 'sink', value: 0, visual: at }
  );
  m.edges.push(
    { id: 'sun_P', origin: 'sun', target: 'P', logic: 'linear', params: { k: 1 } },
    { id: 'fuel_P', origin: 'fuel', target: 'P', logic: 'linear', params: { k: 1 } },
    { id: 'P_heat', origin: 'P', target: 'heat', logic: 'linear', params: { k: 1 } },
    { id: 'P_B', origin: 'P', target: 'B', logic: 'linear', params: { k: 1 } },
    { id: 'P_C', origin: 'P', target: 'C', logic: 'linear', params: { k: 1 } }
  );
  return m;
}

const codes = (m: StudioModel) => validate(m).map((i) => i.code);

describe('emergy on the model (issue #76)', () => {
  it('raises no emergy checks while no source has a transformity', () => {
    const m = model();
    delete m.nodes[0]!.quality_input;
    expect(emergyIssues(m)).toEqual([]);
  });

  it('warns about an unlabelled branching: split or co-products?', () => {
    const issues = emergyIssues(model()).filter((i) => i.code === 'emergy-branch');
    expect(issues).toHaveLength(1);
    expect(issues[0]!.ref).toEqual({ kind: 'node', id: 'P' });
    expect(issues[0]!.message).toMatch(/split.*co-products/);
    expect(codes(model())).toContain('emergy-branch');
  });

  it('a label on the unit, or on every branch, settles it', () => {
    const m = model();
    m.nodes.find((n) => n.id === 'P')!.output_mode = 'replicate';
    expect(emergyIssues(m).filter((i) => i.code === 'emergy-branch')).toEqual([]);
    const e = model();
    for (const id of ['P_B', 'P_C']) e.edges.find((x) => x.id === id)!.output_mode = 'partition';
    expect(emergyIssues(e).filter((i) => i.code === 'emergy-branch')).toEqual([]);
  });

  it('a used-energy flow to a heat sink is not a branch', () => {
    const m = model();
    m.edges = m.edges.filter((e) => e.id !== 'P_C');
    expect(emergyIssues(m).filter((i) => i.code === 'emergy-branch')).toEqual([]);
  });

  it('names a source that feeds the model with no transformity', () => {
    const issues = emergyIssues(model()).filter((i) => i.code === 'emergy-source');
    expect(issues).toHaveLength(1);
    expect(issues[0]!.ref).toEqual({ kind: 'node', id: 'fuel' });
    expect(issues[0]!.message).toMatch(/Fuel.*transformity/);
  });

  it('builds the algebra’s graph from a run’s flows, leaving money out', () => {
    const m = model();
    m.carriers = [{ id: 'aud', _currency: 'AUD' }];
    m.nodes.push({ id: 'bank', type: 'storage', value: 1, visual: at });
    m.edges.push({
      id: 'pay',
      origin: 'P',
      target: 'bank',
      logic: 'linear',
      carrier: 'aud',
      params: { k: 1 },
    });
    m.nodes.find((n) => n.id === 'P')!.output_mode = 'partition';
    const g = toEmergyGraph(
      m,
      new Map([
        ['sun_P', 1000],
        ['P_B', 30],
        ['pay', 4],
      ])
    );
    expect(g.nodes.find((n) => n.id === 'sun')).toMatchObject({ kind: 'source', transformity: 1 });
    expect(g.nodes.find((n) => n.id === 'heat')).toMatchObject({ kind: 'sink' });
    expect(g.nodes.find((n) => n.id === 'P')).toMatchObject({ kind: 'unit', mode: 'partition' });
    expect(g.flows.map((f) => f.id)).not.toContain('pay');
    expect(g.flows.find((f) => f.id === 'P_B')!.J).toBe(30);
    expect(g.flows.find((f) => f.id === 'P_C')!.J).toBe(0);
  });

  it('computes emergy and the hierarchy from a run’s flows', () => {
    const m = model();
    m.nodes.find((n) => n.id === 'fuel')!.quality_input = 1000;
    m.nodes.find((n) => n.id === 'P')!.output_mode = 'partition';
    const r = emergyOfRun(
      m,
      new Map([
        ['sun_P', 1000],
        ['fuel_P', 5],
        ['P_heat', 900],
        ['P_B', 60],
        ['P_C', 40],
      ])
    );
    expect(r.result.nodes.get('P')!.emergy).toBeCloseTo(6000);
    expect(r.result.flows.get('P_B')!.emergy).toBeCloseTo(3600);
    expect(r.hierarchy).toEqual([]);
  });
});

describe('transformity and branch labels reach the kernel (#35, #76)', () => {
  it('sends quality_input and output_mode, and keeps them through a file', () => {
    const m = model();
    m.nodes.find((n) => n.id === 'P')!.output_mode = 'replicate';
    m.edges.find((e) => e.id === 'P_B')!.output_mode = 'partition';
    const k = toKernelModel(m);
    expect(k.nodes.find((n) => n.id === 'sun')).toMatchObject({ quality_input: 1 });
    expect(k.nodes.find((n) => n.id === 'P')).toMatchObject({ output_mode: 'replicate' });
    expect(k.edges.find((e) => e.id === 'P_B')).toMatchObject({ output_mode: 'partition' });
    const back = parseModel(serialiseModel(m)).model;
    expect(back.nodes.find((n) => n.id === 'sun')!.quality_input).toBe(1);
    expect(back.nodes.find((n) => n.id === 'P')!.output_mode).toBe('replicate');
    expect(back.edges.find((e) => e.id === 'P_B')!.output_mode).toBe('partition');
  });

  it('changes the model hash only when set', async () => {
    const m = model();
    delete m.nodes[0]!.quality_input;
    const plain = toKernelModel(m);
    expect(JSON.stringify(plain)).not.toMatch(/quality_input|output_mode/);
    const before = await kernelHash(m);
    const set = model();
    expect(await kernelHash(set)).not.toBe(before);
  });

  it('drops a transformity that is not a positive number when loading', () => {
    const m = model();
    const raw = JSON.parse(serialiseModel(m));
    raw.nodes[0].quality_input = -3;
    raw.nodes[2].output_mode = 'sideways';
    const back = parseModel(JSON.stringify(raw)).model;
    expect(back.nodes[0]!.quality_input).toBeUndefined();
    expect(back.nodes[2]!.output_mode).toBeUndefined();
  });
});

import { describe, expect, it } from 'vitest';
import { emergyReport, INDEX_DEFINITIONS } from '../../src/model/emergy/indices.ts';
import { presetSource, TRANSFORMITY_PRESETS } from '../../src/model/emergy/transformities.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { kernelHash } from '../../src/model/kernel-json.ts';
import { emptyModel, type StudioModel } from '../../src/model/types.ts';

const at = { x: 0, y: 0 };

/** A farm: rain (R), soil loss (N) and fuel bought (F) into crops. */
function farm(): StudioModel {
  const m = emptyModel('Farm');
  m.nodes.push(
    {
      id: 'rain',
      type: 'source',
      value: 1,
      quality_input: 10,
      _emergy_class: 'R',
      visual: { ...at, label: 'Rain' },
    },
    {
      id: 'soil',
      type: 'source',
      value: 1,
      quality_input: 100,
      _emergy_class: 'N',
      visual: { ...at, label: 'Soil loss' },
    },
    {
      id: 'fuel',
      type: 'source',
      value: 1,
      quality_input: 1000,
      _emergy_class: 'F',
      visual: { ...at, label: 'Fuel' },
    },
    { id: 'crop', type: 'storage', value: 0, visual: { ...at, label: 'Crop' } },
    { id: 'market', type: 'storage', value: 0, visual: { ...at, label: 'Market' } },
    { id: 'heat', type: 'sink', value: 0, visual: at }
  );
  for (const [id, o, t] of [
    ['r', 'rain', 'crop'],
    ['s', 'soil', 'crop'],
    ['f', 'fuel', 'crop'],
    ['h', 'crop', 'heat'],
    ['y', 'crop', 'market'],
  ] as const)
    m.edges.push({ id, origin: o, target: t, logic: 'linear', params: { k: 1 } });
  return m;
}

/** A run with one sample: rain 600 J, soil 2 J, fuel 0.2 J, yield 10 J. */
const run = {
  times: [0, 10],
  flows: [
    { id: 'r', values: [0, 600] },
    { id: 's', values: [0, 2] },
    { id: 'f', values: [0, 0.2] },
    { id: 'h', values: [0, 592] },
    { id: 'y', values: [0, 10] },
  ],
};

describe('emergy indices (issue #35, Brown and Ulgiati 1997)', () => {
  it('computes R, N, F and the ratios from a run’s last sample', () => {
    const rep = emergyReport(farm(), run)!;
    // R = 600 × 10, N = 2 × 100, F = 0.2 × 1000.
    expect(rep.indices).toMatchObject({ R: 6000, N: 200, F: 200, Y: 6400 });
    expect(rep.indices.renewableFraction).toBeCloseTo(6000 / 6400);
    expect(rep.indices.EYR).toBeCloseTo(32);
    expect(rep.indices.ELR).toBeCloseTo(400 / 6000);
    expect(rep.indices.ESI).toBeCloseTo(32 / (400 / 6000));
    expect(rep.indices.EIR).toBeCloseTo(200 / 6200);
    expect(rep.t).toBe(10);
    const y = rep.flows.find((f) => f.id === 'y')!;
    expect(y.emergy).toBeCloseTo(6400);
    expect(y.transformity).toBeCloseTo(640);
    expect(rep.nodes.find((n) => n.id === 'crop')!.transformity).toBeCloseTo(640);
  });

  it('leaves a ratio undefined when its denominator is zero, never infinite', () => {
    const m = farm();
    m.nodes.find((n) => n.id === 'fuel')!._emergy_class = 'R';
    const rep = emergyReport(m, run)!;
    expect(rep.indices.F).toBe(0);
    expect(rep.indices.EYR).toBeUndefined();
    expect(rep.indices.ESI).toBeUndefined();
  });

  it('lists sources with no class, and leaves them out of the indices', () => {
    const m = farm();
    delete m.nodes.find((n) => n.id === 'soil')!._emergy_class;
    const rep = emergyReport(m, run)!;
    expect(rep.unclassified).toEqual(['soil']);
    expect(rep.indices.N).toBe(0);
  });

  it('is null while no source has a transformity', () => {
    const m = farm();
    for (const n of m.nodes) delete n.quality_input;
    expect(emergyReport(m, run)).toBeNull();
  });

  it('defines every ratio it shows', () => {
    for (const d of Object.values(INDEX_DEFINITIONS)) expect(d).toMatch(/:/);
  });

  it('keeps a source’s class and transformity source through a file, out of the kernel hash', async () => {
    const m = farm();
    m.nodes[0]!._quality_source = presetSource(TRANSFORMITY_PRESETS[1]!);
    const back = parseModel(serialiseModel(m)).model;
    expect(back.nodes[0]!._emergy_class).toBe('R');
    expect(back.nodes[0]!._quality_source).toMatch(/Wind/);
    const plain = farm();
    expect(await kernelHash(m)).toBe(await kernelHash(plain));
  });
});

describe('transformity presets (issue #35)', () => {
  it('give each value its unit, baseline and citation', () => {
    for (const p of TRANSFORMITY_PRESETS) {
      expect(p.value, p.id).toBeGreaterThan(0);
      expect(p.unit).toMatch(/^sej\//);
      expect(p.baseline).not.toBe('');
      expect(p.citation).toMatch(/\d{4}/);
    }
    expect(TRANSFORMITY_PRESETS.find((p) => p.id === 'sunlight')).toMatchObject({
      value: 1,
      checked: true,
    });
  });

  it('say when a value has not been checked against its table', () => {
    const wind = TRANSFORMITY_PRESETS.find((p) => p.id === 'wind')!;
    expect(presetSource(wind)).toMatch(/not yet checked/);
    expect(presetSource(TRANSFORMITY_PRESETS[0]!)).not.toMatch(/not yet checked/);
  });
});

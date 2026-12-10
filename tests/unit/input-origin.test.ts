import { describe, expect, it } from 'vitest';
import { INPUT_MARK_SVG, inputMarkSvg } from '../../src/diagram/input-marks.ts';
import { OUTLINES, SYMBOL_DEFS } from '../../src/diagram/symbols.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { setNodeFill } from '../../src/model/fill.ts';
import { describeOrigin, inputOrigin } from '../../src/model/input-origin.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { canonicalJson, toKernelModel } from '../../src/model/kernel-json.ts';
import { updateNode } from '../../src/model/ops.ts';
import { inputKey, inputValue, markInputs, reconcileMarks } from '../../src/model/provenance.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';

const AT = '2026-12-10T00:00:00.000Z';
const household = (): StudioModel => cloneModel(exampleById('household')!.model);
const income = (m: StudioModel) => m.nodes.find((n) => n.id === 'income')!;
const sine = { waveform: 'sine' as const, mean: 10, amplitude: 2, period: 12 };
const forced = () => updateNode(household(), 'income', (n) => (n.forcing = { ...sine }));

describe('a source’s background colour (#73, FR-RES-003)', () => {
  it('has a closed outline to fill, and the source is still drawn as a line', () => {
    expect(OUTLINES['odum-source']).toMatch(/Z$/);
    const src = /<symbol id="odum-source"[\s\S]*?<\/symbol>/.exec(SYMBOL_DEFS)![0];
    expect(src).toContain(OUTLINES['odum-source']);
    expect(src).toMatch(/fill="none"/);
  });

  it('is stored like a storage’s fill, round-trips, and never reaches the kernel', () => {
    const m = setNodeFill(household(), 'income', '#E3C35A');
    expect(income(m).visual.fill).toBe('#e3c35a');
    expect(income(parseModel(serialiseModel(m)).model).visual.fill).toBe('#e3c35a');
    expect(canonicalJson(toKernelModel(m))).toBe(canonicalJson(toKernelModel(household())));
  });
});

describe('where an input comes from (#73, FR-PROV-001)', () => {
  it('a source with no forcing and no marks is a fixed value', () => {
    const o = inputOrigin(household(), income(household()))!;
    expect(o.kind).toBe('fixed');
    expect(describeOrigin(o)).toBe('Fixed value: held at 100');
  });

  it('a forced source names its waveform', () => {
    const m = forced();
    const o = inputOrigin(m, income(m))!;
    expect(o.kind).toBe('forcing');
    expect(describeOrigin(o)).toBe('Forcing function: Sine 10 ± 2, period 12');
  });

  it('real data names the source, the series and when it was retrieved, and wins over a forcing', () => {
    const m = forced();
    markInputs(m, [inputKey('node', 'income', 'forcing')], {
      by: 'data',
      at: AT,
      source: 'Synthetic gauge service',
      series: 'site 001 discharge',
      retrieved: AT,
      hash: 'sha256:abc',
    });
    const o = inputOrigin(m, income(m))!;
    expect(o.kind).toBe('data');
    expect(o.detail).toBe(
      `forcing: site 001 discharge from Synthetic gauge service, retrieved 2026-12-10 00:00 UTC`
    );
  });

  it('marks a calibration and an example, and says an example is not a measurement', () => {
    const fitted = forced();
    markInputs(fitted, [inputKey('node', 'income', 'forcing')], {
      by: 'calibration',
      at: AT,
      why: 'Fitted to flow',
    });
    expect(inputOrigin(fitted, income(fitted))).toMatchObject({
      kind: 'calibrated',
      detail: 'forcing fitted: Fitted to flow',
    });
    const example = forced();
    markInputs(example, [inputKey('node', 'income', 'forcing')], {
      by: 'example',
      at: AT,
      source: 'a typical weekly pay cycle',
    });
    const o = inputOrigin(example, income(example))!;
    expect(o.kind).toBe('example');
    expect(o.label).toBe('Example data');
    expect(o.detail).toMatch(/after a typical weekly pay cycle.*not a measurement/);
  });

  it('only sources and constants are inputs, but anything bound to data shows the data mark (#52)', () => {
    const m = household();
    const bank = m.nodes.find((n) => n.id === 'bank')!;
    expect(inputOrigin(m, bank)).toBeUndefined();
    markInputs(m, [inputKey('node', 'bank', 'value')], { by: 'data', at: AT, source: 'A bank' });
    expect(inputOrigin(m, bank)?.kind).toBe('data');
  });

  it('a data or example mark travels in the model file with where it came from', () => {
    const m = forced();
    const mark = {
      by: 'data' as const,
      at: AT,
      source: 'Synthetic gauge service',
      series: 'site 001',
      retrieved: AT,
      hash: 'sha256:abc',
    };
    markInputs(m, [inputKey('node', 'income', 'forcing')], mark);
    const back = parseModel(serialiseModel(m)).model;
    expect(back._provenance?.['node:income:forcing']).toEqual(mark);
    const raw = JSON.parse(serialiseModel(m));
    raw._provenance['node:income:forcing'].by = 'oracle';
    expect(parseModel(JSON.stringify(raw)).model._provenance).toBeUndefined();
  });

  it('a hand edit of a data-driven forcing makes it the person’s, and dropping the forcing drops the mark', () => {
    const m = forced();
    markInputs(m, [inputKey('node', 'income', 'forcing')], { by: 'data', at: AT, source: 'x' });
    expect(inputValue(m, 'node:income:forcing')).toEqual(sine);
    const edited = updateNode(m, 'income', (n) => (n.forcing!.mean = 20));
    const after = reconcileMarks(m, edited, 'user', AT);
    expect(after._provenance?.['node:income:forcing']).toEqual({ by: 'user', at: AT });
    expect(inputOrigin(after, income(after))?.kind).toBe('forcing');
    const gone = updateNode(m, 'income', (n) => delete n.forcing);
    expect(reconcileMarks(m, gone, 'user', AT)._provenance).toBeUndefined();
  });
});

describe('the input marks (#73, NFR-A11Y-001)', () => {
  it('each kind but fixed has its own shape, drawn as lines in currentColor', () => {
    const kinds = Object.keys(INPUT_MARK_SVG);
    expect(kinds.sort()).toEqual(['calibrated', 'data', 'example', 'forcing']);
    expect(new Set(Object.values(INPUT_MARK_SVG)).size).toBe(kinds.length);
    for (const markup of Object.values(INPUT_MARK_SVG)) {
      expect(markup).toContain('currentColor');
      expect(markup).not.toMatch(/<script|on\w+=|href/i);
    }
    expect(inputMarkSvg('fixed')).toBe('');
    expect(inputMarkSvg('data')).toMatch(/^<svg viewBox="0 0 16 16"/);
  });
});

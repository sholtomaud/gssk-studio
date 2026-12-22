/**
 * Values streamed from a device (issue #103) read as measurements everywhere
 * provenance is shown: the model card, the equations' symbol table, a block's
 * sources and the archive's privacy list.
 */
import { describe, expect, it } from 'vitest';
import { publicationList } from '../../src/archive/privacy.ts';
import { describeProvenance } from '../../src/card/card.ts';
import { sourceClass } from '../../src/model/blocks.ts';
import { modelEquations } from '../../src/model/equations.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { inputsOf } from '../../src/model/provenance.ts';
import { cloneModel, type Provenance } from '../../src/model/types.ts';

const mark: Provenance = {
  by: 'device',
  at: '2026-12-20T00:00:00Z',
  device: {
    id: 'd1',
    name: 'Tank gauge',
    firmware: '1.0.0',
    sensor: 'HC-SR04',
    quantity: 'depth',
    unit: 'mm',
    method: 'ultrasonic',
    gain: 1,
    offset: 0,
  },
};

describe('device provenance', () => {
  it('names the device and its sensor on the model card', () => {
    expect(describeProvenance(mark).text).toBe(
      'Measured by a device (Tank gauge, HC-SR04) on 2026-12-20.'
    );
  });

  it('counts as a sourced value, not an assumption', () => {
    expect(sourceClass(mark)).toBe('cited');
    const m = cloneModel(EXAMPLES.find((e) => e.id === 'reservoir')!.model);
    for (const key of inputsOf(m).keys()) (m._provenance ??= {})[key] = mark;
    const by = new Set(modelEquations(m).parameters.map((s) => s.setBy));
    expect(by).toContain('from data');
    expect(by).not.toContain('assumption');
  });

  it('is on the list of data an archive would publish', () => {
    const m = cloneModel(EXAMPLES.find((e) => e.id === 'reservoir')!.model);
    const key = [...inputsOf(m).keys()][0]!;
    m._provenance = { [key]: mark };
    expect(publicationList(m, [{ name: 'model.gssk.json', bytes: 1 }])).toContainEqual({
      file: 'model.gssk.json',
      what: `Input ${key} measured by the device “Tank gauge”`,
      data: true,
    });
  });
});

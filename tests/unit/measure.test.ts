/**
 * Measurement methods (issue #100): each method's transform from raw readings
 * to a model quantity, its units and its uncertainty, and the provenance an
 * import records.
 */
import { describe, expect, it } from 'vitest';
import {
  METHODS,
  MethodError,
  applyMethod,
  methodById,
  observationFromReadings,
  readingsFromCsv,
} from '../../src/measure/methods.ts';
import type { StudioModel, TankGeometry } from '../../src/model/types.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { parseUnit } from '../../src/model/units.ts';

const V = { x: 0, y: 0 };
const cistern = (timeUnit?: string): StudioModel => ({
  metadata: { schema_version: 4, name: 'Cistern', ...(timeUnit ? { _time_unit: timeUnit } : {}) },
  config: { t_start: 0, t_end: 300, dt: 0.1, method: 'rk4' },
  nodes: [{ id: 'tank', type: 'storage', value: 6, carrier: 'water', visual: V }],
  edges: [],
  carriers: [{ id: 'water', unit: 'L' }],
  _diagram: { boundaries: [] },
});

/** A 40 × 15 cm cistern: 600 cm², so 1 mm of depth is 0.06 L. */
const PRISM = { kind: 'prism', area: { value: 600, unit: 'cm2' } } as const;

describe('the catalogue (issue #100)', () => {
  it('has the five methods, each with a version, and every unit is one the studio reads', () => {
    expect(METHODS.map((m) => m.id)).toEqual([
      'ruler-clock',
      'stopwatch',
      'jug',
      'ultrasonic',
      'flow-meter',
    ]);
    for (const m of METHODS) {
      expect(m.version).toBeGreaterThanOrEqual(1);
      for (const f of [m.time, ...m.readings, ...m.constants]) {
        expect(parseUnit(f.unit).ok, `${m.id}: ${f.id} [${f.unit}]`).toBe(true);
      }
      expect(parseUnit(m.output.unit).ok).toBe(true);
    }
  });

  it('keeps sensor calibration apart from site constants and reading uncertainty', () => {
    const groups = (id: string) =>
      Object.fromEntries(methodById(id).constants.map((c) => [c.id, c.group]));
    expect(groups('ultrasonic')).toMatchObject({
      mount: 'site',
      offset: 'sensor',
      gain: 'sensor',
      accuracy: 'uncertainty',
    });
    expect(groups('flow-meter')).toMatchObject({ litresPerPulse: 'sensor' });
    expect(methodById('ruler-clock').constants.some((c) => c.group === 'sensor')).toBe(false);
  });

  it('refuses an unknown method by name', () => {
    expect(() => methodById('dipstick')).toThrow(/dipstick/);
  });
});

describe('ruler and clock', () => {
  const ruler = methodById('ruler-clock');

  it('turns depth into volume through the cross-section', () => {
    const out = applyMethod(ruler, {
      geometry: PRISM,
      constants: {},
      rows: [
        { t: 0, depth: 100 },
        { t: 10, depth: 50 },
      ],
    });
    expect(out.unit).toBe('L');
    expect(out.times).toEqual([0, 10]);
    expect(out.values[0]).toBeCloseTo(6, 12);
    expect(out.values[1]).toBeCloseTo(3, 12);
  });

  it('reads depths in another length unit, and writes volume in the unit asked for', () => {
    const out = applyMethod(ruler, {
      geometry: PRISM,
      constants: {},
      units: { depth: 'cm' },
      outputUnit: 'm3',
      rows: [{ t: 0, depth: 10 }],
    });
    expect(out.unit).toBe('m3');
    expect(out.values[0]).toBeCloseTo(0.006, 12);
  });

  it('refuses a reading unit of the wrong kind', () => {
    expect(() =>
      applyMethod(ruler, { geometry: PRISM, constants: {}, units: { depth: 's' }, rows: [] })
    ).toThrow(MethodError);
    expect(() =>
      applyMethod(ruler, { geometry: PRISM, constants: {}, outputUnit: 'L/s', rows: [] })
    ).toThrow(/L\/s/);
  });

  it('carries the ruler’s resolution, and the reading lag where the level moves', () => {
    const out = applyMethod(ruler, {
      geometry: PRISM,
      constants: { resolution: { value: 5, unit: 'mm' }, lag: { value: 1, unit: 's' } },
      rows: [
        { t: 0, depth: 100 },
        { t: 10, depth: 100 },
        { t: 20, depth: 50 },
      ],
    });
    // Still water: a uniform reading error of ±2.5 mm, u = 5/√12 mm, × 0.06 L/mm.
    expect(out.sigma[0]).toBeCloseTo((5 / Math.sqrt(12)) * 0.06, 12);
    // Falling 5 mm/s at the last reading: 1 s of lag is 5 mm more, in quadrature.
    expect(out.sigma[2]).toBeCloseTo(Math.hypot(5 / Math.sqrt(12), 5) * 0.06, 12);
    expect(out.sigma[2]!).toBeGreaterThan(out.sigma[0]!);
  });

  it('reads an odd-shaped tank through a depth-to-volume table', () => {
    const out = applyMethod(ruler, {
      geometry: {
        kind: 'table',
        depthUnit: 'cm',
        volumeUnit: 'L',
        depths: [0, 5, 10],
        volumes: [0, 2, 6],
      },
      constants: { resolution: { value: 1, unit: 'mm' }, lag: { value: 0, unit: 's' } },
      rows: [
        { t: 0, depth: 25 },
        { t: 1, depth: 75 },
      ],
    });
    expect(out.values[0]).toBeCloseTo(1, 12);
    expect(out.values[1]).toBeCloseTo(4, 12);
    // Wider at the top: the same ruler error is more litres there.
    expect(out.sigma[1]! / out.sigma[0]!).toBeCloseTo(2, 9);
  });

  it('refuses a table whose depths do not rise, or a depth outside it', () => {
    const bad: TankGeometry = {
      kind: 'table',
      depthUnit: 'cm',
      volumeUnit: 'L',
      depths: [0, 5, 5],
      volumes: [0, 1, 2],
    } satisfies TankGeometry;
    expect(() => applyMethod(ruler, { geometry: bad, constants: {}, rows: [] })).toThrow(/rise/);
    const ok: TankGeometry = { ...bad, depths: [0, 5, 10] };
    expect(() =>
      applyMethod(ruler, { geometry: ok, constants: {}, rows: [{ t: 0, depth: 120 }] })
    ).toThrow(/outside/);
  });

  it('needs a geometry', () => {
    expect(() => applyMethod(ruler, { constants: {}, rows: [] })).toThrow(/cross-section/);
  });
});

describe('stopwatch', () => {
  it('places the full volume at the moment the float valve shut, with the reaction time on the clock', () => {
    const out = applyMethod(methodById('stopwatch'), {
      constants: {
        full: { value: 6, unit: 'L' },
        reaction: { value: 0.2, unit: 's' },
      },
      rows: [{ t: 10, refill: 95 }],
    });
    expect(out.times).toEqual([105]);
    expect(out.values).toEqual([6]);
    expect(out.sigma).toEqual([0]);
    // Started and stopped by hand: two reaction times, in quadrature.
    expect(out.timeSigma?.[0]).toBeCloseTo(0.2 * Math.SQRT2, 12);
  });
});

describe('jug or bucket', () => {
  it('gives the mean inflow over the interval, at its middle', () => {
    const out = applyMethod(methodById('jug'), {
      constants: { graduation: { value: 0.1, unit: 'L' }, timing: { value: 0.3, unit: 's' } },
      rows: [{ t: 30, interval: 20, collected: 2 }],
    });
    expect(out.unit).toBe('L/s');
    expect(out.times).toEqual([40]);
    expect(out.values[0]).toBeCloseTo(0.1, 12);
    const rel = Math.hypot(0.1 / Math.sqrt(12) / 2, 0.3 / 20);
    expect(out.sigma[0]).toBeCloseTo(0.1 * rel, 12);
  });

  it('reads millilitres and minutes, and writes L/min when asked', () => {
    const out = applyMethod(methodById('jug'), {
      constants: {},
      units: { collected: 'mL', interval: 'min', t: 'min' },
      outputUnit: 'L/min',
      rows: [{ t: 1, interval: 2, collected: 3000 }],
    });
    expect(out.times[0]).toBeCloseTo(120, 12); // model time in seconds by default
    expect(out.values[0]).toBeCloseTo(1.5, 12);
  });

  it('refuses an interval that is not positive', () => {
    expect(() =>
      applyMethod(methodById('jug'), { constants: {}, rows: [{ t: 0, interval: 0, collected: 1 }] })
    ).toThrow(/Row 1/);
  });
});

describe('ultrasonic level', () => {
  const sonic = methodById('ultrasonic');

  it('takes the distance from the mount height, through the sensor’s own calibration', () => {
    const out = applyMethod(sonic, {
      geometry: PRISM,
      constants: {
        mount: { value: 300, unit: 'mm' },
        offset: { value: 10, unit: 'mm' },
        gain: { value: 0.95, unit: '1' },
        accuracy: { value: 3, unit: 'mm' },
      },
      rows: [{ t: 0, distance: 200 }],
    });
    // True distance 10 + 0.95 × 200 = 200 mm; depth 100 mm; 6 L.
    expect(out.values[0]).toBeCloseTo(6, 12);
    expect(out.sigma[0]).toBeCloseTo(3 * 0.95 * 0.06, 12);
  });

  it('defaults to an uncalibrated sensor', () => {
    const out = applyMethod(sonic, {
      geometry: PRISM,
      constants: { mount: { value: 30, unit: 'cm' } },
      rows: [{ t: 0, distance: 250 }],
    });
    expect(out.values[0]).toBeCloseTo(3, 12);
  });

  it('needs the mount height', () => {
    expect(() =>
      applyMethod(sonic, { geometry: PRISM, constants: {}, rows: [{ t: 0, distance: 1 }] })
    ).toThrow(/mount/i);
  });
});

describe('flow meter', () => {
  it('turns pulses per interval into a rate through the meter constant', () => {
    const out = applyMethod(methodById('flow-meter'), {
      constants: {
        litresPerPulse: { value: 2.25, unit: 'mL/{pulse}' },
        constantError: { value: 3, unit: '%' },
      },
      rows: [{ t: 0, interval: 10, pulses: 400 }],
    });
    expect(out.times).toEqual([5]);
    expect(out.values[0]).toBeCloseTo(0.09, 12);
    const rel = Math.hypot(0.03, 1 / Math.sqrt(12) / 400);
    expect(out.sigma[0]).toBeCloseTo(0.09 * rel, 12);
  });

  it('refuses a meter constant that is not per pulse', () => {
    expect(() =>
      applyMethod(methodById('flow-meter'), {
        constants: { litresPerPulse: { value: 2.25, unit: 'mL' } },
        rows: [],
      })
    ).toThrow(/litresPerPulse/);
  });
});

describe('importing readings (issue #100)', () => {
  it('records the method, its version and every constant as provenance', () => {
    const m = cistern();
    const s = observationFromReadings(m, methodById('ruler-clock'), {
      geometry: PRISM,
      constants: { resolution: { value: 1, unit: 'mm' } },
      rows: [
        { t: 0, depth: 100 },
        { t: 5, depth: 90 },
      ],
      target: 'tank',
      source: 'worksheet',
    });
    expect(s).toMatchObject({
      id: 'ruler_and_clock',
      target: 'tank',
      unit: 'L',
      times: [0, 5],
      source: 'worksheet',
      method: {
        id: 'ruler-clock',
        version: methodById('ruler-clock').version,
        geometry: PRISM,
        constants: { resolution: { value: 1, unit: 'mm' }, lag: { value: 1, unit: 's' } },
      },
    });
    expect(s.values[1]).toBeCloseTo(5.4, 12);
    expect(s.sigma).toHaveLength(2);
  });

  it('writes the target’s unit, and model time in the run’s time unit', () => {
    const m = cistern('min');
    m.carriers = [{ id: 'water', unit: 'kL' }];
    const s = observationFromReadings(m, methodById('ruler-clock'), {
      geometry: PRISM,
      constants: {},
      rows: [{ t: 120, depth: 100 }],
      target: 'tank',
    });
    expect(s.unit).toBe('kL');
    expect(s.values[0]).toBeCloseTo(0.006, 12);
    expect(s.times[0]).toBeCloseTo(2, 12);
  });

  it('keeps the method’s own unit when the target’s is of another kind', () => {
    const m = cistern();
    const s = observationFromReadings(m, methodById('jug'), {
      constants: {},
      rows: [{ t: 0, interval: 10, collected: 1 }],
      target: 'tank',
    });
    expect(s.unit).toBe('L/s');
  });

  it('reads a CSV of raw readings by the method’s column names, with units in the headings', () => {
    const csv = 'Clock time (s),Depth (cm)\n0,10\n5,9.5\n';
    const rows = readingsFromCsv(methodById('ruler-clock'), csv);
    expect(rows.units).toEqual({ t: 's', depth: 'cm' });
    expect(rows.rows).toEqual([
      { t: 0, depth: 10 },
      { t: 5, depth: 9.5 },
    ]);
  });

  it('names a column the method does not know, and a cell that is not a number', () => {
    expect(() => readingsFromCsv(methodById('ruler-clock'), 'time,height\n0,1\n')).toThrow(
      /height/
    );
    expect(() => readingsFromCsv(methodById('ruler-clock'), 'time,depth\n0,x\n')).toThrow(/Row 2/);
  });
});

describe('a model file keeps the method (issue #100)', () => {
  it('round-trips uncertainty, timing uncertainty and method provenance', () => {
    const m = cistern();
    const ruler = observationFromReadings(m, methodById('ruler-clock'), {
      geometry: PRISM,
      constants: {},
      units: { depth: 'cm' },
      rows: [{ t: 0, depth: 10 }],
      target: 'tank',
    });
    const watch = observationFromReadings(m, methodById('stopwatch'), {
      constants: { full: { value: 6, unit: 'L' } },
      rows: [{ t: 10, refill: 90 }],
      target: 'tank',
    });
    m._observations = [ruler, watch];
    const back = parseModel(serialiseModel(m)).model._observations!;
    expect(back[0]).toEqual(ruler);
    expect(back[1]).toEqual(watch);
  });

  it('drops an uncertainty list that does not match the values, and a malformed method', () => {
    const m = cistern();
    const raw = JSON.parse(serialiseModel(m));
    raw._observations = [
      {
        id: 'x',
        name: 'x',
        target: 'tank',
        times: [0, 1],
        values: [1, 2],
        sigma: [0.1],
        method: { id: 7 },
      },
    ];
    const { model, notes } = parseModel(JSON.stringify(raw));
    expect(model._observations![0]!.sigma).toBeUndefined();
    expect(model._observations![0]!.method).toBeUndefined();
    expect(notes.join(' ')).toMatch(/uncertaint/);
  });
});

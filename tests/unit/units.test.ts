import { describe, expect, it } from 'vitest';
import {
  carrierUnit,
  conversionFactor,
  formatCodes,
  parseUnit,
  timeUnitOf,
  type Unit,
} from '../../src/model/units.ts';
import {
  observationFactor,
  observationsInModelUnits,
  rateUnit,
  unitIssues,
} from '../../src/model/unit-checks.ts';
import { fitErrors, hasErrors, validate } from '../../src/model/validate.ts';
import { EXAMPLES, exampleById } from '../../src/model/examples/index.ts';
import { cloneModel, emptyModel, type Carrier, type StudioModel } from '../../src/model/types.ts';
import { toKernelModel } from '../../src/model/kernel-json.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { observationsFromCsv, splitHeading } from '../../src/fit/observations.ts';
import { CalibrationError, CalibrationSession } from '../../src/fit/calibrate.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';

const unit = (code: string): Unit => {
  const r = parseUnit(code);
  if (!r.ok) throw new Error(r.error);
  return r.unit;
};
const factor = (from: string, to: string) => conversionFactor(unit(from), unit(to));

describe('UCUM dimensions (issue #62, FR-TYP-002)', () => {
  it('reads prefixed atoms, exponents, products and quotients', () => {
    expect(unit('kg')).toEqual({ factor: 1000, dim: { g: 1 } });
    expect(unit('m3')).toEqual({ factor: 1, dim: { m: 3 } });
    expect(unit('kW.h').dim).toEqual({ g: 1, m: 2, s: -2 });
    expect(unit('m3/s').dim).toEqual({ m: 3, s: -1 });
    expect(unit('/d')).toEqual({ factor: 1 / 86_400, dim: { s: -1 } });
    expect(unit('s-1').dim).toEqual({ s: -1 });
    expect(unit('10*3.L').factor).toBeCloseTo(1);
    expect(unit('GBy')).toEqual({ factor: 8e9, dim: { bit: 1 } });
    expect(unit('KiBy').factor).toBe(8192);
  });

  it('tells atoms from prefixes: mo is a month, min a minute, h an hour, Pa a pascal', () => {
    expect(unit('mo').dim).toEqual({ s: 1 });
    expect(unit('min').factor).toBe(60);
    expect(unit('h').factor).toBe(3600);
    expect(unit('Pa').dim).toEqual({ g: 1, m: -1, s: -2 });
    expect(unit('dam').factor).toBe(10);
    // A year takes no metric prefix, so ha is not hecto-years.
    expect(parseUnit('ha').ok).toBe(false);
  });

  it('converts compatible units (ML and m³, kWh and MJ) and refuses others', () => {
    expect(factor('ML', 'm3')).toBeCloseTo(1000);
    expect(factor('kW.h', 'MJ')).toBeCloseTo(3.6);
    expect(factor('kWh', 'kW.h')).toBe(1);
    expect(factor('L', 'dm3')).toBe(1);
    expect(factor('[gal_us]', 'L')).toBeCloseTo(3.785411784);
    expect(factor('kL', 'kW.h')).toBeUndefined();
    expect(factor('kW', 'kW.h')).toBeUndefined();
  });

  it('keeps annotated counts and currencies apart', () => {
    expect(factor('{subscription}', '{person}')).toBeUndefined();
    expect(factor('{Subscription}', '{subscription}')).toBe(1);
    expect(factor('kg{dry}', 'kg')).toBeUndefined();
    const aud = carrierUnit({ id: 'aud', _currency: 'AUD' })!;
    const usd = carrierUnit({ id: 'usd', _currency: 'USD' })!;
    expect(conversionFactor(aud, usd)).toBeUndefined();
    expect(conversionFactor(aud, aud)).toBe(1);
  });

  it('refuses what it cannot read, saying why', () => {
    for (const bad of ['', 'kg/(m.s)', 'Cel', 'furlong', 'kg..m']) {
      const r = parseUnit(bad);
      expect(r.ok, bad).toBe(false);
    }
    const r = parseUnit('Cel');
    expect(r.ok ? '' : r.error).toContain('special unit');
  });

  it('formats a multiset of codes, cancelling what cancels', () => {
    expect(formatCodes({ d: -1 })).toBe('1/d');
    expect(formatCodes({ kL: 1, d: -1 })).toBe('kL/d');
    expect(formatCodes({ d: -1, MJ: -1 })).toBe('1/(d.MJ)');
  });
});

// ---- model fixtures ----------------------------------------------------------

const WATER: Carrier = { id: 'water', unit: 'kL', _label: 'Water' };
const WATER_ML: Carrier = { id: 'water_ml', unit: 'ML', _label: 'Water (ML)' };
const POWER: Carrier = { id: 'power', unit: 'kW.h', _label: 'Electricity' };
const WATT: Carrier = { id: 'watt', unit: 'kW', _label: 'Power' };

/** A source feeding a storage, which drains to a sink, with the given carriers. */
function chain(
  carriers: Carrier[],
  on: { source?: string; storage?: string; inflow?: string; outflow?: string }
): StudioModel {
  const m = emptyModel('Units');
  m.carriers = carriers;
  const node = (id: string, type: 'source' | 'storage' | 'sink', x: number, carrier?: string) => ({
    id,
    type,
    value: type === 'source' ? 10 : 0,
    ...(carrier ? { carrier } : {}),
    visual: { x, y: 100 },
  });
  m.nodes = [
    node('src', 'source', 0, on.source),
    node('tank', 'storage', 200, on.storage),
    node('out', 'sink', 400),
  ];
  m.edges = [
    {
      id: 'inflow',
      origin: 'src',
      target: 'tank',
      logic: 'linear',
      params: { k: 0.5 },
      ...(on.inflow ? { carrier: on.inflow } : {}),
    },
    {
      id: 'outflow',
      origin: 'tank',
      target: 'out',
      logic: 'linear',
      params: { k: 0.1 },
      ...(on.outflow ? { carrier: on.outflow } : {}),
    },
  ];
  return m;
}

const codes = (m: StudioModel) => unitIssues(m).map((i) => i.code);

describe('unit checks (issue #62, FR-VAL-001)', () => {
  it('passes every built-in example', () => {
    for (const ex of EXAMPLES) {
      const errors = unitIssues(ex.model).filter((i) => i.severity !== 'info');
      expect(errors, ex.id).toEqual([]);
    }
  });

  it('passes one carrier throughout, and a flow with no carrier between matching ends', () => {
    expect(codes(chain([WATER], { source: 'water', storage: 'water', inflow: 'water' }))).toEqual(
      []
    );
    expect(codes(chain([WATER], { source: 'water', storage: 'water' }))).toEqual([]);
  });

  it('names a flow whose carrier measures something else than its end', () => {
    const m = chain([WATER, POWER], { storage: 'water', inflow: 'power' });
    const [issue] = unitIssues(m);
    expect(issue).toMatchObject({
      severity: 'error',
      code: 'unit-carrier',
      blocks: 'fit',
      ref: { kind: 'edge', id: 'inflow' },
    });
    expect(issue!.message).toContain('“power” (kW.h) into “tank”');
    expect(issue!.message).toContain('measure different things');
  });

  it('catches ends that disagree when the flow has no carrier of its own', () => {
    const m = chain([WATER, POWER], { source: 'power', storage: 'water' });
    expect(codes(m)).toEqual(['unit-carrier']);
  });

  it('refuses units that differ only by scale across a flow: the kernel does not convert', () => {
    const m = chain([WATER, WATER_ML], { storage: 'water_ml', inflow: 'water' });
    const [issue] = unitIssues(m);
    expect(issue?.code).toBe('unit-scale');
    expect(issue?.message).toContain('1 kL is 0.001 ML');
  });

  it('lets a transformation or a price change the carrier', () => {
    const m = chain([WATER, POWER], { storage: 'water', inflow: 'power' });
    m.edges[0]!.logic = 'interaction';
    m.edges[0]!.params.control_node = 'tank';
    expect(codes(m)).toEqual([]);

    const priced = chain([WATER, POWER], { storage: 'water', inflow: 'power' });
    priced.nodes[1]!.params = { price: 2 };
    expect(codes(priced)).toEqual([]);

    const produced = chain([WATER, POWER], { storage: 'water', inflow: 'power' });
    produced.nodes[1]!.type = 'producer';
    expect(codes(produced)).toEqual([]);
  });

  it('checks the terms summed into a storage with no carrier', () => {
    const m = chain([WATER, POWER], { inflow: 'water', outflow: 'power' });
    const issue = unitIssues(m).find((i) => i.code === 'unit-sum');
    expect(issue).toMatchObject({ severity: 'error', ref: { kind: 'node', id: 'tank' } });
    expect(issue!.message).toContain('“water” (kL) on “inflow”');
    expect(issue!.message).toContain('“power” (kW.h) on “outflow”');
    expect(codes(chain([WATER], { inflow: 'water', outflow: 'water' }))).toEqual([]);
  });

  it('checks a rate carrier against the run’s time unit', () => {
    const m = chain([WATT, POWER], { storage: 'power', inflow: 'watt' });
    expect(codes(m)).toEqual(['unit-time-unset']);

    m.metadata._time_unit = 'h';
    expect(codes(m)).toEqual([]);

    m.metadata._time_unit = 'd';
    const [issue] = unitIssues(m);
    expect(issue?.code).toBe('unit-time');
    expect(issue?.message).toContain('is 24 kW.h, not 1');
    expect(issue?.message).toContain("Make the run's time unit h");

    m.metadata._time_unit = 'kg';
    expect(codes(m)).toContain('unit-time-unit');
  });

  it('matches an observation’s unit to its target’s, converting compatible units', () => {
    const m = chain([WATER], { source: 'water', storage: 'water', inflow: 'water' });
    m._observations = [
      { id: 'o', name: 'Tank', target: 'tank', times: [0, 1], values: [1000, 2000], unit: 'L' },
    ];
    const [note] = unitIssues(m);
    expect(note).toMatchObject({ severity: 'info', code: 'unit-obs-convert' });
    expect(note!.message).toContain('(×0.001)');
    expect(observationFactor(m, m._observations[0]!)).toBeCloseTo(0.001);
    expect(observationsInModelUnits(m)[0]!.values).toEqual([1, 2]);

    m._observations[0]!.unit = 'kg';
    const [bad] = unitIssues(m);
    expect(bad).toMatchObject({ severity: 'error', code: 'unit-obs', blocks: 'fit' });
    expect(bad!.message).toContain('are in kg, which cannot convert to “tank”');
    // Incompatible values are compared as they are, and the check blocks the fit.
    expect(observationFactor(m, m._observations[0]!)).toBe(1);
  });

  it('compares an observed flow as its carrier per run time unit', () => {
    const m = chain([WATER], { source: 'water', storage: 'water', inflow: 'water' });
    m.edges[0]!.visual = { sensor: true };
    m._observations = [
      { id: 'o', name: 'Inflow', target: 'flow:inflow', times: [0], values: [24], unit: 'kL/d' },
    ];
    expect(codes(m)).toEqual(['unit-time-unset']);
    m.metadata._time_unit = 'h';
    expect(observationFactor(m, m._observations[0]!)).toBeCloseTo(1 / 24);
    m.metadata._time_unit = 'd';
    expect(codes(m)).toEqual([]);
  });

  it('warns about a unit it cannot read, without blocking', () => {
    const m = chain([{ id: 'odd', unit: 'furlong', _kind: 'material' }], { storage: 'odd' });
    expect(unitIssues(m)).toMatchObject([{ severity: 'warning', code: 'unit-unknown' }]);
  });
});

describe('unit errors block fitting, not a run (issue #62)', () => {
  it('are errors the checks list, yet the model still runs', () => {
    const m = chain([WATER, POWER], { storage: 'water', inflow: 'power' });
    const issues = validate(m);
    expect(issues.some((i) => i.code === 'unit-carrier')).toBe(true);
    expect(hasErrors(issues)).toBe(false);
    expect(fitErrors(issues).map((i) => i.code)).toEqual(['unit-carrier']);
  });

  it('calibration refuses a model with a unit error and names it', () => {
    const m = cloneModel(exampleById('reservoir')!.model);
    m.carriers = [WATER];
    m.nodes.find((n) => n.id === 'reservoir')!.carrier = 'water';
    m._observations![0]!.unit = 'kg';
    // The refusal comes before any kernel run.
    const kernel = {} as GsskKernel;
    expect(() => new CalibrationSession(kernel, m, ['runoff'])).toThrow(CalibrationError);
    expect(() => new CalibrationSession(kernel, m, ['runoff'])).toThrow(/Fix the units/);
    expect(() => new CalibrationSession(kernel, m, ['runoff'])).toThrow(/cannot convert/);
  });
});

describe('the rate’s implied unit (issue #62)', () => {
  it('is 1/time for a linear outflow, carrier per time for a constant one', () => {
    const m = chain([WATER], { source: 'water', storage: 'water', inflow: 'water' });
    m.metadata._time_unit = 'd';
    expect(rateUnit(m, m.edges[0]!)).toBe('1/d');
    m.edges[0]!.logic = 'constant';
    expect(rateUnit(m, m.edges[0]!)).toBe('kL/d');
  });

  it('makes an interaction’s term a flow', () => {
    const m = chain([WATER, POWER], { source: 'water', storage: 'water', inflow: 'water' });
    m.nodes.push({ id: 'sun', type: 'source', value: 1, carrier: 'power', visual: { x: 0, y: 0 } });
    m.edges[0]!.logic = 'interaction';
    m.edges[0]!.params.control_node = 'sun';
    m.metadata._time_unit = 'd';
    expect(rateUnit(m, m.edges[0]!)).toBe('1/(d.kW.h)');
  });

  it('is unknown without the units it needs', () => {
    const m = chain([], {});
    expect(rateUnit(m, m.edges[0]!)).toBeUndefined();
  });
});

describe('time unit and observation units are kept, never sent to the kernel', () => {
  it('round-trips through a file and leaves the kernel model unchanged', () => {
    const m = chain([WATER], { source: 'water', storage: 'water' });
    const before = JSON.stringify(toKernelModel(m));
    m.metadata._time_unit = 'd';
    m._observations = [
      { id: 'o', name: 'Tank', target: 'tank', times: [0], values: [1], unit: 'L' },
    ];
    expect(JSON.stringify(toKernelModel(m))).toBe(before);
    const back = parseModel(serialiseModel(m)).model;
    expect(back.metadata._time_unit).toBe('d');
    expect(back._observations?.[0]?.unit).toBe('L');
    expect(timeUnitOf(back)?.factor).toBe(86_400);
  });

  it('reads a unit from a CSV heading', () => {
    expect(splitHeading('Tank (kL)')).toEqual({ name: 'Tank', unit: 'kL' });
    expect(splitHeading('tank [ML]')).toEqual({ name: 'tank', unit: 'ML' });
    expect(splitHeading('Tank')).toEqual({ name: 'Tank' });
    const m = chain([WATER], { storage: 'water' });
    const [o] = observationsFromCsv('time,Tank (L)\n0,1\n1,2\n', m, 'x.csv');
    expect(o).toMatchObject({ name: 'Tank', target: 'tank', unit: 'L' });
  });
});

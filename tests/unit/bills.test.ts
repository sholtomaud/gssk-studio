/**
 * Bill forecasts against actual bills (issue #80): synthetic usage and a
 * tariff give the expected amount per period; an actual bill outside the
 * band is flagged; meter readings become an observation of the goods flow.
 */
import { describe, expect, it } from 'vitest';
import {
  addBills,
  billObsId,
  chargePeriod,
  forecastBills,
  parseBillsCsv,
  removeBill,
} from '../../src/model/bills.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { canonicalJson, toKernelModel } from '../../src/model/kernel-json.ts';
import type { StudioModel, Tariff } from '../../src/model/types.ts';

/** 15 kL a month, constant: what supply has moved by month t is 15·t. */
const times = Array.from({ length: 241 }, (_, i) => i / 10);
const run = {
  times,
  flows: [{ id: 'supply', total: times.map((t) => 15 * t) }],
  manifest: { modelHash: 'abcdef0123456789', kernelVersion: '5.3.0', method: 'rk4' },
};
const model = (): StudioModel => structuredClone(exampleById('water-bill')!.model);

describe('forecast bills (issue #80)', () => {
  it('prices each quarter’s usage at the tariff, with the fixed charge, per company', () => {
    const m = model();
    delete m._bills;
    const f = forecastBills(m, run);
    expect(f.map((x) => x.end)).toEqual([3, 6, 9, 12, 15, 18, 21, 24]);
    const q1 = f[0]!;
    expect(q1.company).toBe('Water utility');
    expect(q1.usage).toBeCloseTo(45, 9);
    // 45 kL at 2.80 + 3 months × 30.4375 days at 0.40.
    expect(q1.amount).toBeCloseTo(45 * 2.8 + 3 * 30.4375 * 0.4, 9);
    expect(q1.lines.map((l) => l.label)).toEqual([
      'Usage 45 kL at 2.8',
      'Fixed charge 91.31 d at 0.4',
    ]);
    expect(q1.band.lo).toBeCloseTo(45 * 0.9 * 2.8 + 3 * 30.4375 * 0.4, 9);
    expect(q1.provenance.join(' ')).toMatch(/abcdef012345.*synthetic example prices.*±10 %/s);
    // After the price change at 12: 3.00 a kL and 0.42 a day.
    expect(f[4]!.amount).toBeCloseTo(45 * 3 + 3 * 30.4375 * 0.42, 9);
  });

  it('splits a period at a price change, and prices blocks pro rata', () => {
    const m = model();
    const t: Tariff = {
      id: 't',
      label: 'Blocks',
      usage: [{ up_to: 30, price: 2 }, { price: 4 }],
      changes: [{ from: 1.5, usage: [{ up_to: 30, price: 3 }, { price: 5 }] }],
    };
    // 45 kL over 0–3, half each side of 1.5: each half's first block is 15 kL.
    const c = chargePeriod(m, t, 0, 3, (a, b) => 15 * (b - a), 'kL');
    expect(c.amount).toBeCloseTo(15 * 2 + 7.5 * 4 + 15 * 3 + 7.5 * 5, 9);
    expect(c.lines).toHaveLength(4);
  });

  it('flags an actual bill outside the band and keeps one inside', () => {
    const f = forecastBills(model(), run);
    const flagged = f.filter((x) => x.actual && !x.inBand);
    // The example's synthetic bills include one leak quarter.
    expect(flagged.map((x) => x.end)).toEqual([15]);
    expect(flagged[0]!.diff!).toBeGreaterThan(0);
    expect(f.filter((x) => x.actual && x.inBand).length).toBeGreaterThan(3);
  });
});

describe('actual bills (issue #80)', () => {
  it('become an observation of the goods flow’s rate, with a sensor as the meter', () => {
    let m = model();
    delete m._bills;
    delete m._observations;
    m = addBills(m, [
      { flow: 'water_bill', at: 3, amount: 162, usage: 45, source: 'typed' },
      { flow: 'water_bill', at: 6, amount: 170 },
    ]);
    const obs = m._observations!.find((o) => o.id === billObsId('water_bill'))!;
    expect(obs).toMatchObject({ target: 'flow:supply', times: [1.5], values: [15], unit: 'kL/mo' });
    expect(m.edges.find((e) => e.id === 'supply')!.visual!.sensor).toBe(true);
    // Bills are data: the kernel never sees them.
    expect(canonicalJson(toKernelModel(m))).not.toContain('162');
    const back = parseModel(serialiseModel(m)).model;
    expect(back._bills).toEqual(m._bills);
    const gone = removeBill(removeBill(m, m._bills![0]!.id), m._bills![1]!.id);
    expect(gone._bills).toBeUndefined();
    expect(gone._observations).toBeUndefined();
  });

  it('reads bills from a CSV file and says which rows it could not read', () => {
    const r = parseBillsCsv('at,amount,usage (kL)\n3,"$162.10",45\n6,170,\nsoon,1,1\n');
    expect(r.rows).toEqual([
      { at: 3, amount: 162.1, usage: 45 },
      { at: 6, amount: 170 },
    ]);
    expect(r.problems).toEqual(['Row 4 does not read as a time and an amount.']);
    expect(parseBillsCsv('when,cost\n1,2').problems[0]).toMatch(/needs a time column/);
  });
});

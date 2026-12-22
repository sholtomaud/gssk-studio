/**
 * Periodic billing on the pinned kernel (issue #79, ADR 0032): with constant
 * usage, the bank account falls only on payment dates, each payment is the
 * period's usage × tariff plus the fixed charge (within the documented
 * tolerance), and money is conserved.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { paymentDates, WINDOW_STEPS } from '../../src/model/billing.ts';
import type { StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel, sampleAt } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const V = { x: 0, y: 0 };
/** Days in a UCUM month (mo: a mean Julian month). */
const DAYS_PER_MONTH = 30.4375;

/** 15 kL a month at A$3/kL plus A$0.50 a day, billed quarterly, paid half a month later. */
function model(): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Quarterly water', _time_unit: 'mo' },
    config: { t_start: 0, t_end: 12, dt: 0.01, method: 'rk4' },
    nodes: [
      { id: 'dam', type: 'source', value: 1, carrier: 'water', visual: V },
      { id: 'tank', type: 'storage', value: 0, carrier: 'water', visual: V },
      { id: 'bank', type: 'storage', value: 2000, carrier: 'aud', visual: V },
      { id: 'retailer', type: 'storage', value: 0, carrier: 'aud', visual: V },
    ],
    edges: [
      {
        id: 'supply',
        origin: 'dam',
        target: 'tank',
        logic: 'constant',
        params: { k: 15 },
        carrier: 'water',
        coupled_edge: 'water_bill',
        visual: { transaction: { purpose: '04', billing: { period: 3, first: 3, terms: 0.5 } } },
      },
      {
        id: 'water_bill',
        origin: 'bank',
        target: 'retailer',
        logic: 'constant',
        params: { k: 45 },
        carrier: 'aud',
        coupled_edge: 'supply',
      },
    ],
    carriers: [
      { id: 'water', unit: 'kL' },
      { id: 'aud', _currency: 'AUD' },
    ],
    _tariffs: [
      {
        id: 'water_tariff',
        label: 'Water tariff (example)',
        seller: 'retailer',
        currency: 'AUD',
        usage: [{ price: 3 }],
        fixed: 0.5,
        fixed_per: 'd',
        example: true,
      },
    ],
    _diagram: { boundaries: [] },
  };
}

describe('a quarterly water bill (issue #79)', () => {
  it('draws the bank down only on payment dates, by usage × price + fixed charge, conserving money', async () => {
    const m = model();
    const r = await runModel(kernel, m);
    const bank = r.nodes.find((n) => n.id === 'bank')!.values;
    const retailer = r.nodes.find((n) => n.id === 'retailer')!.values;
    const at = (v: Float64Array, t: number) => v[sampleAt(r.times, t)]!;
    const pays = paymentDates(m.edges[0]!.visual!.transaction!.billing!, m.config);
    expect(pays).toEqual([3.5, 6.5, 9.5]);
    const w = WINDOW_STEPS * m.config.dt;
    const perQuarter = 3 * (15 * 3 + 0.5 * DAYS_PER_MONTH);
    let before = 0;
    for (const p of pays) {
      // Flat between payments…
      expect(at(bank, p - 0.05)).toBeCloseTo(at(bank, before + w + 0.05), 6);
      // …and down by one quarter's bill across the payment window (0.5 % tolerance, ADR 0032).
      const paid = at(bank, p - 0.01) - at(bank, p + w + 0.01);
      expect(Math.abs(paid / perQuarter - 1)).toBeLessThan(0.005);
      before = p;
    }
    // Money is conserved: what left the bank reached the retailer.
    expect(at(bank, 12) + at(retailer, 12)).toBeCloseTo(2000, 6);
    expect(2000 - at(bank, 12)).toBeGreaterThan(3 * perQuarter * 0.995);
  });

  it('leaves a pay-as-you-go transaction as it was', async () => {
    const m = model();
    delete m.edges[0]!.visual!.transaction!.billing;
    const r = await runModel(kernel, m);
    const bank = r.nodes.find((n) => n.id === 'bank')!.values;
    expect(bank.at(-1)).toBeCloseTo(2000 - 45 * 12, 6);
  });
});

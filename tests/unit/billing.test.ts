/**
 * Periodic billing (issue #79, ADR 0032): tariffs belong to the seller,
 * billed transactions inherit them, and a bill compiles into the kernel JSON
 * as an amount owed, a bill and a payment.
 */
import { describe, expect, it } from 'vitest';
import {
  addTariff,
  billedTransactions,
  blocksText,
  changesText,
  parseBlocksText,
  parseChangesText,
  billingDates,
  billingProblems,
  blockCharge,
  dueNodeId,
  owedNodeId,
  paymentDates,
  pricesAt,
  removeTariff,
  setBilling,
  updateTariff,
  windowForcing,
} from '../../src/model/billing.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { canonicalJson, toKernelModel } from '../../src/model/kernel-json.ts';
import type { Forcing, StudioModel, Tariff } from '../../src/model/types.ts';
import { validate } from '../../src/model/validate.ts';

const V = { x: 0, y: 0 };

function base(): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Water', _time_unit: 'mo' },
    config: { t_start: 0, t_end: 12, dt: 0.01, method: 'rk4' },
    nodes: [
      { id: 'dam', type: 'storage', value: 100, carrier: 'water', visual: { ...V, label: 'Dam' } },
      { id: 'tank', type: 'storage', value: 0, carrier: 'water', visual: V },
      { id: 'bank', type: 'storage', value: 2000, carrier: 'aud', visual: V },
      {
        id: 'retailer',
        type: 'storage',
        value: 0,
        carrier: 'aud',
        visual: { ...V, label: 'Retailer' },
      },
    ],
    edges: [
      {
        id: 'supply',
        origin: 'dam',
        target: 'tank',
        logic: 'linear',
        params: { k: 0.1 },
        carrier: 'water',
        coupled_edge: 'bill',
        visual: { transaction: {} },
      },
      {
        id: 'bill',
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
    _diagram: {
      boundaries: [],
      groups: [
        { id: 'utility', label: 'Water utility', nodes: ['dam', 'retailer'], collapsed: false },
      ],
    },
  };
}

const flat: Omit<Tariff, 'id'> = { label: 'Flat', usage: [{ price: 3 }], currency: 'AUD' };

describe('tariffs belong to the seller (issue #79)', () => {
  it('a billed transaction inherits the paid symbol’s tariff, then a group’s, unless overridden', () => {
    let m = setBilling(base(), 'supply', { period: 3, first: 3 });
    expect(billedTransactions(m)[0]!.tariff).toBeUndefined();
    m = addTariff(m, { ...flat, seller: 'utility' }).model;
    expect(billedTransactions(m)[0]!.from).toEqual({
      kind: 'group',
      id: 'utility',
      label: 'Water utility',
    });
    m = addTariff(m, { ...flat, label: 'Retail', seller: 'retailer' }).model;
    const b = billedTransactions(m)[0]!;
    expect(b.tariff!.label).toBe('Retail');
    expect(b.from).toEqual({ kind: 'node', id: 'retailer', label: 'Retailer' });
    expect(b.goods.id).toBe('supply');
    expect(b.money.id).toBe('bill');
    m = setBilling(m, 'supply', { period: 3, first: 3, tariff: 'flat' });
    expect(billedTransactions(m)[0]!.from?.kind).toBe('override');
    // Removing the chosen tariff falls back to the seller's.
    m = removeTariff(m, 'flat');
    expect(billedTransactions(m)[0]!.from?.kind).toBe('node');
    expect(m.edges[0]!.visual!.transaction!.billing!.tariff).toBeUndefined();
  });

  it('prices by date and by block', () => {
    const t: Tariff = {
      id: 't',
      label: 'T',
      usage: [{ up_to: 10, price: 2 }, { price: 4 }],
      fixed: 0.5,
      changes: [{ from: 6, usage: [{ price: 5 }], fixed: 1 }],
    };
    expect(pricesAt(t, 5.9).usage[0]!.price).toBe(2);
    expect(pricesAt(t, 6)).toEqual({ usage: [{ price: 5 }], fixed: 1, from: 6 });
    // 25 units: 10 at 2, 15 at 4.
    expect(blockCharge(t.usage, 25).lines.map((l) => l.amount)).toEqual([20, 60]);
    expect(blockCharge(t.usage, 4).lines).toEqual([
      { from: 0, to: 10, units: 4, price: 2, amount: 8 },
    ]);
    expect(
      updateTariff({ ...base(), _tariffs: [t] }, 't', (x) => (x.changes = []))._tariffs![0]!.changes
    ).toBeUndefined();
  });

  it('bills on dates in the run and pays after the terms', () => {
    const cfg = base().config;
    expect(billingDates({ period: 3, first: 3 }, cfg)).toEqual([3, 6, 9, 12]);
    expect(paymentDates({ period: 3, first: 3, terms: 1 }, cfg)).toEqual([4, 7, 10]);
    expect(windowForcing([3], cfg, true)).toMatchObject({
      times: [0, 2.9, 3],
      values: [0, 100, 0],
    });
    expect(windowForcing([4], cfg)).toMatchObject({ times: [0, 4, 4.1], values: [0, 100, 0] });
  });
});

describe('the kernel form of a bill (ADR 0032)', () => {
  it('leaves pay-as-you-go models exactly as they were', () => {
    const m = addTariff(base(), { ...flat, seller: 'retailer' }).model;
    expect(canonicalJson(toKernelModel(m))).toBe(canonicalJson(toKernelModel(base())));
  });

  it('compiles a billed transaction into an amount owed, a bill and a payment', () => {
    let m = addTariff(base(), { ...flat, seller: 'retailer', fixed: 0.5, fixed_per: 'd' }).model;
    m = setBilling(m, 'supply', { period: 3, first: 3, terms: 0.5 });
    const k = toKernelModel(m);
    const ids = k.nodes.map((n) => n.id);
    expect(ids).toEqual(
      expect.arrayContaining([owedNodeId('bill'), dueNodeId('bill'), 'bill__settled'])
    );
    const pay = k.edges.find((e) => e.id === 'bill')!;
    expect(pay).toMatchObject({
      origin: 'bank',
      target: 'retailer',
      logic: 'ratio',
      params: { numerator_node: 'bill__due', control_node: 'bill__one' },
      coupled_edge: 'supply',
    });
    // Linear usage × price: an interaction from the price, read against the dam's level.
    expect(k.edges.find((e) => e.id === 'bill__accrue')).toMatchObject({
      origin: 'bill__price',
      target: 'bill__owed',
      logic: 'interaction',
      params: { k: 0.1, control_node: 'dam' },
    });
    // A daily charge of 0.5 in a model counted in months (UCUM mo = 30.4375 d).
    expect((k.edges.find((e) => e.id === 'bill__fixed')!.params as { k: number }).k).toBeCloseTo(
      0.5 * 30.4375,
      9
    );
    expect(validate(m).filter((i) => i.code === 'billing')).toEqual([]);
  });

  it('says what is missing or cannot be priced', () => {
    let m = setBilling(base(), 'supply', { period: 0.05, first: 3 });
    m.edges[0]!.logic = 'limit';
    const msgs = billingProblems(m)
      .map((p) => p.message)
      .join(' | ');
    expect(msgs).toMatch(/too often for a step/);
    expect(msgs).toMatch(/has no tariff/);
    expect(msgs).toMatch(/constant or linear logic/);
    m = addTariff(m, {
      label: 'Blocks',
      seller: 'retailer',
      currency: 'USD',
      usage: [{ up_to: 10, price: 2 }, { price: 4 }],
      fixed: 1,
    }).model;
    delete m.metadata._time_unit;
    const more = billingProblems(m)
      .map((p) => p.message)
      .join(' | ');
    expect(more).toMatch(/first block’s price/);
    expect(more).toMatch(/set the model’s time unit/);
    expect(more).toMatch(/in USD but “bill” pays in AUD/);
    expect(validate(m).some((i) => i.code === 'billing' && i.severity === 'error')).toBe(true);
  });

  it('keeps billing and tariffs through a save and load', () => {
    let m = addTariff(base(), {
      ...flat,
      seller: 'retailer',
      fixed: 0.5,
      changes: [{ from: 6, usage: [{ price: 3.5 }] }],
      example: true,
      source: 'Synthetic',
    }).model;
    m = setBilling(m, 'supply', { period: 3, first: 3, terms: 0.5, tariff: 'flat' });
    const back = parseModel(serialiseModel(m)).model;
    expect(back._tariffs).toEqual(m._tariffs);
    expect(back.edges[0]!.visual!.transaction!.billing).toEqual({
      period: 3,
      first: 3,
      terms: 0.5,
      tariff: 'flat',
    });
  });

  it('starts a run after a tariff change at the changed price, with rising times', () => {
    let m = addTariff(base(), {
      ...flat,
      seller: 'retailer',
      fixed: 0.5,
      changes: [{ from: 6, usage: [{ price: 3.5 }], fixed: 1 }],
    }).model;
    m = setBilling(m, 'supply', { period: 3, first: 3, terms: 0.5 });
    m.config = { ...m.config, t_start: 8, t_end: 20 };
    const k = toKernelModel(m);
    const price = k.nodes.find((n) => n.id === 'bill__price')!.forcing as Forcing;
    expect([price.times, price.values]).toEqual([[8], [3.5]]);
  });
});

describe('tariffs as text in the inspector', () => {
  it('reads and writes price blocks and dated changes', () => {
    expect(parseBlocksText('2 up to 10; 4')).toEqual([{ up_to: 10, price: 2 }, { price: 4 }]);
    expect(parseBlocksText('3')).toEqual([{ price: 3 }]);
    expect(parseBlocksText('2 up to 10')).toBeUndefined();
    expect(parseBlocksText('2 up to 10; 3 up to 5; 4')).toBeUndefined();
    expect(parseBlocksText('cheap')).toBeUndefined();
    expect(blocksText([{ up_to: 10, price: 2 }, { price: 4 }])).toBe('2 up to 10; 4');
    const changes = parseChangesText('6: 3.5 | fixed 1\n\n12: 2 up to 10; 4');
    expect(changes).toEqual([
      { from: 6, usage: [{ price: 3.5 }], fixed: 1 },
      { from: 12, usage: [{ up_to: 10, price: 2 }, { price: 4 }] },
    ]);
    expect(changesText(changes)).toBe('6: 3.5 | fixed 1\n12: 2 up to 10; 4');
    expect(parseChangesText('soon: 3')).toBeUndefined();
    expect(parseChangesText('')).toEqual([]);
  });
});

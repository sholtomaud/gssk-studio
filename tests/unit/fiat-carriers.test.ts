/**
 * Fiat money is built in (ADR 0053): any ISO 4217 code is a carrier without
 * being declared, a model may name its own currency, and a flow with no
 * carrier of its own carries what the store it leaves (or enters) holds.
 */
import { describe, expect, it } from 'vitest';
import {
  carriersOf,
  findCarrier,
  flowCarrierId,
  kindOfCarrierId,
} from '../../src/model/carriers.ts';
import { attachFlowEnd, placeFlow } from '../../src/model/flows.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { toKernelModel } from '../../src/model/kernel-json.ts';
import {
  codeOfSeries,
  FIAT_TYPE,
  modelCurrency,
  moneyDoubt,
  setModelCurrency,
  unratedMeetings,
} from '../../src/model/money.ts';
import { addNode, connect } from '../../src/model/ops.ts';
import { emptyModel, type StudioModel } from '../../src/model/types.ts';
import { validate } from '../../src/model/validate.ts';

function stores(a?: string, b?: string): StudioModel {
  let m = emptyModel('fiat');
  m = addNode(m, 'storage', { x: 0, y: 0 }, 'Bank').model;
  m = addNode(m, 'storage', { x: 300, y: 0 }, 'Wallet').model;
  if (a) m.nodes[0]!.carrier = a;
  if (b) m.nodes[1]!.carrier = b;
  return m;
}

const codes = (m: StudioModel, code: string) => validate(m).filter((i) => i.code === code);

describe('any ISO 4217 currency is a carrier without declaring it', () => {
  it('finds an undeclared currency code, in either case, as fiat money', () => {
    const m = stores();
    expect(findCarrier(m, 'aud')).toEqual({
      id: 'aud',
      _label: 'Australian Dollar',
      _currency: 'AUD',
    });
    expect(findCarrier(m, 'AUD')?._currency).toBe('AUD');
    expect(kindOfCarrierId(m, 'usd')).toBe('monetary');
    expect(findCarrier(m, 'water')).toBeUndefined();
    expect(findCarrier(m, 'xyz')).toBeUndefined();
  });

  it('a declared carrier wins over the built-in one', () => {
    const m = stores();
    m.carriers = [{ id: 'aud', _label: 'Dollars', _currency: 'AUD' }];
    expect(findCarrier(m, 'aud')?._label).toBe('Dollars');
  });

  it('a store of AUD with nothing declared is not a warning; an unknown carrier still is', () => {
    const m = stores('aud', 'water');
    const w = codes(m, 'carrier-undeclared');
    expect(w.map((i) => i.ref?.id)).toEqual(['wallet']);
  });

  it('the kernel is given the built-in carriers the model uses', () => {
    const m = stores('aud', 'aud');
    expect(toKernelModel(m).carriers).toEqual([{ id: 'aud', unit: 'AUD', conserved: true }]);
    expect(carriersOf(m).map((c) => c.id)).toEqual(['aud']);
    // Nothing carried, nothing sent: older models keep their hash.
    expect(toKernelModel(stores()).carriers).toBeUndefined();
  });
});

describe('a flow with no carrier of its own carries its store’s', () => {
  it('takes the origin’s carrier, else the target’s', () => {
    const both = connect(stores('aud', 'aud'), 'bank', 'wallet');
    expect(flowCarrierId(both.model, both.model.edges[0]!)).toBe('aud');
    const into = connect(stores(undefined, 'aud'), 'bank', 'wallet');
    expect(flowCarrierId(into.model, into.model.edges[0]!)).toBe('aud');
    const none = connect(stores(), 'bank', 'wallet');
    expect(flowCarrierId(none.model, none.model.edges[0]!)).toBeUndefined();
  });

  it('a flow’s own carrier wins', () => {
    const c = connect(stores('aud', 'aud'), 'bank', 'wallet');
    c.model.edges[0]!.carrier = 'usd';
    expect(flowCarrierId(c.model, c.model.edges[0]!)).toBe('usd');
  });

  it('is money in the store’s currency, with nothing to confirm or fix', () => {
    const { model } = connect(stores('aud', 'aud'), 'bank', 'wallet');
    const e = model.edges[0]!;
    expect(codeOfSeries(model, `flow:${e.id}`)).toBe('AUD');
    expect(moneyDoubt(model, e)).toBeNull();
    expect(validate(model).filter((i) => i.severity !== 'info')).toEqual([]);
  });

  it('where an AUD store pays a EUR store, the meeting needs a rate', () => {
    const { model } = connect(stores('aud', 'eur'), 'bank', 'wallet');
    expect(unratedMeetings(model).map((x) => x.node)).toEqual(['wallet']);
  });
});

describe('a model’s own currency', () => {
  it('is set by ISO code, kept in the file, and refused when it is not a currency', () => {
    const m = setModelCurrency(stores(), 'aud');
    expect(modelCurrency(m)).toBe('AUD');
    expect(setModelCurrency(m, 'XX')).toBe(m);
    expect(modelCurrency(setModelCurrency(m, ''))).toBeUndefined();
    const back = parseModel(serialiseModel(m));
    expect(modelCurrency(back.model)).toBe('AUD');
  });

  it('is what a new fiat flow carries, already chosen, so nothing is flagged', () => {
    const m = setModelCurrency(stores(), 'AUD');
    const { model, id } = placeFlow(m, FIAT_TYPE, { x: 0, y: 0 });
    const a = attachFlowEnd(model, id, 'origin', 'bank').model;
    const b = attachFlowEnd(a, id, 'target', 'wallet').model;
    expect(b.edges[0]?.carrier).toBe('aud');
    expect(b.edges[0]?.visual?.money_default).toBeUndefined();
    expect(codes(b, 'money-unset')).toEqual([]);
  });

  it('does not change the kernel model or its hash', () => {
    const m = stores('aud', 'aud');
    expect(toKernelModel(setModelCurrency(m, 'AUD'))).toEqual(toKernelModel(m));
  });
});

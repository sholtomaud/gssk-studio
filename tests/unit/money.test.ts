import { describe, expect, it } from 'vitest';
import {
  attachFlowEnd,
  FLOW_TYPES,
  flowTypes,
  placeFlow,
  setFlowType,
} from '../../src/model/flows.ts';
import {
  addRate,
  confirmFlowMoney,
  convertSeries,
  CRYPTO_TYPE,
  FIAT_TYPE,
  moneyDoubt,
  moneyMark,
  moneyOf,
  parseRatesCsv,
  ratePath,
  rateProblems,
  rateValueAt,
  removeRate,
  reportSeries,
  setFlowMoney,
  unratedMeetings,
  importRates,
  updateRate,
} from '../../src/model/money.ts';
import { kindOf } from '../../src/model/carriers.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { canonicalJson, toKernelModel } from '../../src/model/kernel-json.ts';
import { addNode, connect } from '../../src/model/ops.ts';
import { emptyModel, type ExchangeRate } from '../../src/model/types.ts';
import { validate } from '../../src/model/validate.ts';

function twoNodes() {
  let m = emptyModel('money');
  m = addNode(m, 'storage', { x: 0, y: 0 }, 'Bank').model;
  m = addNode(m, 'storage', { x: 300, y: 0 }, 'Wallet').model;
  return m;
}

/** A connected money flow from a palette money type, bank to wallet. */
function moneyFlow(type = FIAT_TYPE) {
  const { model, id } = placeFlow(twoNodes(), type, { x: 0, y: 0 });
  const a = attachFlowEnd(model, id, 'origin', 'bank').model;
  return { model: attachFlowEnd(a, id, 'target', 'wallet').model, id };
}

const warnings = (m: ReturnType<typeof twoNodes>, code: string) =>
  validate(m).filter((i) => i.code === code);

describe('money in the palette is fiat or crypto (issue #72)', () => {
  it('offers Fiat money and Crypto in place of AUD, USD and crypto tokens', () => {
    const money = FLOW_TYPES.filter((t) => kindOf(t) === 'monetary');
    expect(money.map((t) => t._label)).toEqual(['Fiat money', 'Crypto']);
    expect(FLOW_TYPES.some((t) => ['aud', 'usd', 'tokens'].includes(t.id))).toBe(false);
  });

  it('does not list the model’s money carriers as flow types of its own', () => {
    const { model } = moneyFlow();
    const m = setFlowMoney(model, model.edges[0]!.id, 'fiat', 'AUD');
    const money = flowTypes(m).filter((t) => t.kind === 'monetary');
    expect(money.map((t) => t.carrier.id)).toEqual(['fiat', 'crypto']);
  });
});

describe('a new money flow starts as EUR or BTC, flagged until confirmed', () => {
  it('a fiat flow carries EUR, marked as the default', () => {
    const { model, id } = moneyFlow(FIAT_TYPE);
    expect(model.edges[0]).toMatchObject({ id, carrier: 'eur', visual: { money_default: true } });
    expect(model.carriers).toEqual([{ id: 'eur', _label: 'Euro', _currency: 'EUR' }]);
  });

  it('a crypto flow carries BTC, marked as the default', () => {
    const { model } = moneyFlow(CRYPTO_TYPE);
    expect(model.edges[0]?.carrier).toBe('btc');
    expect(model.carriers).toEqual([{ id: 'btc', _label: 'Bitcoin', _coin: 'BTC' }]);
    expect(moneyOf(model.carriers![0])).toBe('crypto');
  });

  it('the default is a warning in Checks, with the reason', () => {
    const { model, id } = moneyFlow();
    const w = warnings(model, 'money-unset');
    expect(w).toHaveLength(1);
    expect(w[0]?.ref).toEqual({ kind: 'edge', id });
    expect(w[0]?.message).toContain('EUR, the default');
  });

  it('confirming the default, or choosing a currency (even EUR), clears it', () => {
    const { model, id } = moneyFlow();
    const confirmed = confirmFlowMoney(model, id);
    expect(confirmed.edges[0]?.visual).toBeUndefined();
    expect(warnings(confirmed, 'money-unset')).toEqual([]);
    const chosen = setFlowMoney(model, id, 'fiat', 'EUR');
    expect(chosen.edges[0]?.visual).toBeUndefined();
    expect(chosen.carriers).toHaveLength(1);
    expect(warnings(chosen, 'money-unset')).toEqual([]);
  });

  it('choosing another currency declares it once and moves the flow onto it', () => {
    const { model, id } = moneyFlow();
    const m = setFlowMoney(model, id, 'fiat', 'jpy');
    expect(m.edges[0]?.carrier).toBe('jpy');
    expect(m.carriers?.map((c) => c.id)).toEqual(['eur', 'jpy']);
    expect(setFlowMoney(m, id, 'fiat', 'JPY').carriers).toHaveLength(2);
    expect(model.edges[0]?.carrier).toBe('eur'); // input untouched
  });

  it('refuses a code that is not ISO 4217, or not a ticker', () => {
    const { model, id } = moneyFlow();
    expect(setFlowMoney(model, id, 'fiat', 'XYZQ')).toBe(model);
    expect(setFlowMoney(model, id, 'crypto', 'not a coin')).toBe(model);
  });

  it('an unknown coin without a DTI is flagged as unverified', () => {
    const { model, id } = moneyFlow(CRYPTO_TYPE);
    const m = setFlowMoney(model, id, 'crypto', 'ZZCOIN');
    expect(moneyDoubt(m, m.edges[0]!)).toContain('not a known coin');
    const withDti = structuredClone(m);
    withDti.carriers!.find((c) => c._coin === 'ZZCOIN')!._dti = 'ABCDEFGH1';
    expect(moneyDoubt(withDti, withDti.edges[0]!)).toBeNull();
  });

  it('dropping Fiat money on a fiat flow keeps its currency', () => {
    const { model, id } = moneyFlow();
    const m = setFlowMoney(model, id, 'fiat', 'AUD');
    expect(setFlowType(m, id, FIAT_TYPE)).toBe(m);
    expect(setFlowType(m, id, CRYPTO_TYPE).edges[0]?.carrier).toBe('btc');
  });

  it('keeps the kernel model unchanged by the default mark', () => {
    const { model, id } = moneyFlow();
    expect(canonicalJson(toKernelModel(confirmFlowMoney(model, id)))).toBe(
      canonicalJson(toKernelModel(model))
    );
  });

  it('draws € and ₿ for the common codes, and the code otherwise', () => {
    expect(moneyMark('EUR')).toBe('€');
    expect(moneyMark('BTC')).toBe('₿');
    expect(moneyMark('CHF')).toBe('CHF');
  });
});

describe('models saved with the old carriers load and migrate', () => {
  const old = {
    metadata: { schema_version: 4, name: 'old' },
    config: { t_start: 0, t_end: 10, dt: 1, method: 'rk4' },
    nodes: [
      { id: 'a', type: 'storage', value: 1, visual: { x: 0, y: 0 } },
      { id: 'b', type: 'storage', value: 1, visual: { x: 100, y: 0 } },
    ],
    edges: [
      { id: 'pay', origin: 'a', target: 'b', logic: 'linear', params: { k: 1 }, carrier: 'aud' },
      { id: 'tip', origin: 'a', target: 'b', logic: 'linear', params: { k: 1 }, carrier: 'tokens' },
    ],
    carriers: [
      { id: 'aud', _label: 'Australian dollar', _currency: 'AUD' },
      { id: 'tokens', _label: 'Crypto tokens', unit: '{token}', _kind: 'monetary' },
    ],
  };

  it('AUD stays fiat AUD; tokens become crypto with no coin, flagged', () => {
    const { model, notes } = parseModel(JSON.stringify(old));
    expect(moneyOf(model.carriers![0])).toBe('fiat');
    expect(model.carriers![1]).toEqual({ id: 'tokens', _label: 'Crypto tokens', _money: 'crypto' });
    expect(notes.join(' ')).toContain('tokens');
    const w = warnings(model, 'money-unset');
    expect(w.map((i) => i.ref?.id)).toEqual(['tip']);
    expect(w[0]?.message).toContain('coin is not set');
  });

  it('round-trips the default mark, crypto coins and rates', () => {
    let { model } = moneyFlow(CRYPTO_TYPE);
    model = addRate(model, { base: 'BTC', quote: 'EUR', rate: 80000, source: 'typed' }).model;
    const back = parseModel(serialiseModel(model)).model;
    expect(back).toEqual(model);
  });
});

describe('exchange rates (issue #72)', () => {
  const r = (base: string, quote: string, rate: number, extra: Partial<ExchangeRate> = {}) =>
    ({
      id: `${base}${quote}`,
      base,
      quote,
      rate,
      how: 'typed',
      source: 'test',
      ...extra,
    }) as ExchangeRate;

  it('a rate needs two currencies, a positive value and a source', () => {
    expect(rateProblems(r('EUR', 'AUD', 1.6))).toEqual([]);
    expect(rateProblems(r('EUR', 'EUR', 1))).toContain('a rate needs two different currencies');
    expect(rateProblems(r('EUR', 'AUD', 0)).join()).toContain('greater than zero');
    expect(rateProblems({ ...r('EUR', 'AUD', 1), source: undefined }).join()).toContain('source');
  });

  it('a series follows model time, held at each end', () => {
    const s = r('EUR', 'AUD', 1.5, { series: { times: [0, 10], rates: [1.5, 2] } });
    expect(rateValueAt(s, -1)).toBe(1.5);
    expect(rateValueAt(s, 5)).toBeCloseTo(1.75);
    expect(rateValueAt(s, 20)).toBe(2);
  });

  it('converts directly, inverted, or through another currency', () => {
    const m = twoNodes();
    m._rates = [r('EUR', 'AUD', 2), r('BTC', 'EUR', 50000)];
    expect(convertSeries(m, 'EUR', 'AUD', [0], [3])?.[0]).toBe(6);
    expect(convertSeries(m, 'AUD', 'EUR', [0], [3])?.[0]).toBe(1.5);
    expect(convertSeries(m, 'BTC', 'AUD', [0], [1])?.[0]).toBe(100000);
    expect(ratePath(m, 'BTC', 'AUD')?.steps).toHaveLength(2);
    expect(convertSeries(m, 'EUR', 'JPY', [0], [1])).toBeNull();
  });

  it('adds, edits and removes rates without touching the input', () => {
    const m = twoNodes();
    const { model, id } = addRate(m, { base: 'EUR', quote: 'AUD', rate: 1.6, source: 'ECB' });
    expect(model._rates).toEqual([
      { id, base: 'EUR', quote: 'AUD', rate: 1.6, source: 'ECB', how: 'typed' },
    ]);
    expect(m._rates).toBeUndefined();
    const edited = updateRate(model, id, (x) => (x.as_of = '2026-12-01'));
    expect(edited._rates?.[0]?.as_of).toBe('2026-12-01');
    expect(removeRate(edited, id)._rates).toBeUndefined();
  });

  it('imports rates from CSV, rows with a time as one series', () => {
    const csv = [
      'base,quote,rate,date,source,time',
      'EUR,AUD,1.60,2026-12-01,ECB,',
      'BTC,EUR,80000,,,0',
      'BTC,EUR,90000,,,10',
      'n/a,AUD,1,,,',
    ].join('\n');
    const { rates, problems } = parseRatesCsv(csv, 'rates.csv');
    expect(problems).toEqual(['row 5 was not a pair of currencies with a positive rate']);
    expect(rates).toEqual([
      { base: 'EUR', quote: 'AUD', rate: 1.6, how: 'csv', source: 'ECB', as_of: '2026-12-01' },
      {
        base: 'BTC',
        quote: 'EUR',
        rate: 80000,
        how: 'csv',
        source: 'rates.csv',
        series: { times: [0, 10], rates: [80000, 90000] },
      },
    ]);
    const m = importRates(twoNodes(), rates);
    expect(m._rates?.map((x) => x.id)).toEqual(['eur_aud', 'btc_eur']);
  });
});

describe('Checks warn where two currencies meet without a rate', () => {
  function mixed() {
    let m = twoNodes();
    m = addNode(m, 'source', { x: 0, y: 200 }, 'Wages').model;
    const a = connect(m, 'wages', 'bank');
    m = setFlowMoney(setFlowType(a.model, a.id!, FIAT_TYPE), a.id!, 'fiat', 'EUR');
    const b = connect(m, 'bank', 'wallet');
    m = setFlowMoney(setFlowType(b.model, b.id!, FIAT_TYPE), b.id!, 'fiat', 'AUD');
    return m;
  }

  it('flags the symbol where EUR and AUD meet', () => {
    const m = mixed();
    expect(unratedMeetings(m)).toEqual([{ node: 'bank', codes: ['EUR', 'AUD'] }]);
    const w = warnings(m, 'money-mixed');
    expect(w[0]?.ref).toEqual({ kind: 'node', id: 'bank' });
  });

  it('a rate between them clears it', () => {
    const m = addRate(mixed(), { base: 'EUR', quote: 'AUD', rate: 1.6, source: 'ECB' }).model;
    expect(unratedMeetings(m)).toEqual([]);
    expect(warnings(m, 'money-mixed')).toEqual([]);
  });
});

describe('results in a reporting currency (issue #72)', () => {
  function bank(code: string) {
    let m = emptyModel('report');
    m = addNode(m, 'storage', { x: 0, y: 0 }, 'Bank').model;
    m.carriers = [{ id: code.toLowerCase(), _currency: code }];
    m.nodes[0]!.carrier = code.toLowerCase();
    return m;
  }

  it('converts money in another currency and says which rates it used', () => {
    const m = addRate(bank('EUR'), { base: 'EUR', quote: 'AUD', rate: 2, source: 'ECB' }).model;
    const out = reportSeries(m, 'bank', 'AUD', [0, 1], new Float64Array([1, 3]));
    expect([...out.values]).toEqual([2, 6]);
    expect(out.used.map((r) => r.source)).toEqual(['ECB']);
    expect(out.from).toBe('EUR');
  });

  it('leaves the series as it is in its own currency, or with no rate', () => {
    const v = new Float64Array([1]);
    expect(reportSeries(bank('AUD'), 'bank', 'AUD', [0], v).values).toBe(v);
    const none = reportSeries(bank('EUR'), 'bank', 'JPY', [0], v);
    expect(none).toMatchObject({ values: v, missing: true });
  });
});

describe('a default follows the money of the symbols it connects (issue #72, #62)', () => {
  function audStores() {
    const m = twoNodes();
    m.carriers = [{ id: 'aud', _currency: 'AUD' }];
    for (const n of m.nodes) n.carrier = 'aud';
    return m;
  }

  it('dropped on a flow between AUD stores, fiat money starts as AUD, still unconfirmed', () => {
    const c = connect(audStores(), 'bank', 'wallet');
    const m = setFlowType(c.model, c.id!, FIAT_TYPE);
    expect(m.edges[0]).toMatchObject({ carrier: 'aud', visual: { money_default: true } });
    expect(m.carriers).toHaveLength(1);
    expect(validate(m).filter((i) => i.severity === 'error')).toEqual([]);
  });

  it('a loose fiat flow switches to AUD when its end goes onto an AUD store', () => {
    const { model, id } = placeFlow(audStores(), FIAT_TYPE, { x: 0, y: 0 });
    expect(model._diagram.flows?.[0]?.carrier).toBe('eur');
    const a = attachFlowEnd(model, id, 'origin', 'bank').model;
    expect(a._diagram.flows?.[0]?.carrier).toBe('aud');
  });

  it('a confirmed currency never changes on its own', () => {
    const { model, id } = placeFlow(audStores(), FIAT_TYPE, { x: 0, y: 0 });
    const confirmed = confirmFlowMoney(model, id);
    const a = attachFlowEnd(confirmed, id, 'origin', 'bank').model;
    expect(a._diagram.flows?.[0]?.carrier).toBe('eur');
  });
});

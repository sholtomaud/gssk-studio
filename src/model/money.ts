/**
 * Money as fiat or crypto (issue #72, ADR 0021). The palette offers two money
 * types; the currency (ISO 4217) or coin is chosen on the flow. A new fiat
 * flow starts as EUR and a crypto flow as BTC, marked as the palette's
 * default until the person confirms or changes it, so the model always runs
 * but the guess is never hidden. Exchange rates are a model-level table with
 * provenance (NFR-HON-001), used to report money in one currency and to tell
 * where two currencies meet.
 */
import {
  carriersOf,
  currencyName,
  findCarrier,
  flowCarrierId,
  isCurrency,
  isTicker,
  kindOf,
} from './carriers.ts';
import { uniqueId } from './ids.ts';
import {
  cloneModel,
  type Carrier,
  type ExchangeRate,
  type LooseFlow,
  type ModelEdge,
  type MoneyKind,
  type StudioModel,
} from './types.ts';

/** The palette's two money types: no currency or coin until a flow is placed. */
export const FIAT_TYPE: Carrier = { id: 'fiat', _label: 'Fiat money', _money: 'fiat' };
export const CRYPTO_TYPE: Carrier = { id: 'crypto', _label: 'Crypto', _money: 'crypto' };

/** What a new flow of each money type starts as (ADR 0021). */
export const MONEY_DEFAULTS: Readonly<Record<MoneyKind, string>> = { fiat: 'EUR', crypto: 'BTC' };

/**
 * Coins offered on a crypto flow. Only tickers: the ISO 24165 registry is not
 * shipped (§5.5), so a coin's DTI is added under Carriers by the person, from
 * the registry. Any other ticker may be typed, and is marked unverified.
 */
export const COINS: readonly { code: string; name: string }[] = [
  { code: 'BTC', name: 'Bitcoin' },
  { code: 'ETH', name: 'Ethereum' },
  { code: 'SOL', name: 'Solana' },
  { code: 'XRP', name: 'XRP' },
  { code: 'ADA', name: 'Cardano' },
  { code: 'DOT', name: 'Polkadot' },
  { code: 'LTC', name: 'Litecoin' },
  { code: 'XMR', name: 'Monero' },
  { code: 'USDT', name: 'Tether' },
  { code: 'USDC', name: 'USD Coin' },
];

const SYMBOLS: Readonly<Record<string, string>> = {
  EUR: '€',
  USD: '$',
  AUD: 'A$',
  GBP: '£',
  JPY: '¥',
  BTC: '₿',
  ETH: 'Ξ',
};

/** Fiat, crypto or neither, from what the carrier names. */
export function moneyOf(c: Carrier | undefined): MoneyKind | undefined {
  if (!c) return undefined;
  if (c._currency) return 'fiat';
  if (c._coin || c._dti) return 'crypto';
  if (c._money) return c._money;
  // A crypto carrier from before issue #72: a monetary count of tokens.
  if (c._kind === 'monetary' && c.unit === '{token}') return 'crypto';
  return undefined;
}

/** The currency or coin a carrier is in (EUR, BTC), or undefined when none is chosen. */
export function moneyCode(c: Carrier | undefined): string | undefined {
  return c?._currency ?? c?._coin ?? c?._dti;
}

export function coinName(code: string): string | undefined {
  return COINS.find((c) => c.code === code)?.name;
}

/** “Euro”, “Bitcoin”: a currency's or coin's English name. */
export function moneyName(code: string): string {
  return coinName(code) ?? (isCurrency(code) ? currencyName(code) : code);
}

/** What the canvas draws on a money flow: €, ₿, or the code. */
export function moneyMark(code: string): string {
  return SYMBOLS[code] ?? code;
}

/** The carrier for a currency or coin: its code, lower-cased, as its id. */
export function moneyCarrier(kind: MoneyKind, code: string): Carrier {
  const id = code.toLowerCase();
  return kind === 'fiat'
    ? { id, _label: moneyName(code), _currency: code }
    : { id, _label: coinName(code) ?? code, _coin: code };
}

/** Is this one of the palette's two money types (not a concrete currency or coin)? */
export function isMoneyType(c: Carrier): boolean {
  return c._money !== undefined && !moneyCode(c);
}

function flowOf(m: StudioModel, id: string): ModelEdge | LooseFlow | undefined {
  return m.edges.find((e) => e.id === id) ?? m._diagram.flows?.find((f) => f.id === id);
}

/** Declare a carrier for a currency or coin, reusing one the model already has in it. */
function declareMoney(m: StudioModel, kind: MoneyKind, code: string): string {
  const have = m.carriers?.find((c) => moneyOf(c) === kind && moneyCode(c) === code);
  if (have) return have.id;
  const c = moneyCarrier(kind, code);
  const ids = new Set((m.carriers ?? []).map((x) => x.id));
  let id = c.id;
  for (let i = 2; ids.has(id); i++) id = `${c.id}_${i}`;
  (m.carriers ??= []).push({ ...c, id });
  return id;
}

/**
 * The default currency or coin for a money flow of a kind: what a symbol at
 * either end holds, if it holds money of that kind (so a flow between AUD
 * stores starts as AUD), else EUR or BTC.
 */
export function defaultCode(
  m: StudioModel,
  kind: MoneyKind,
  ends: readonly (string | undefined)[] = []
): string {
  return (
    endCode(m, kind, ends) ??
    (kind === 'fiat' ? modelCurrency(m) : undefined) ??
    MONEY_DEFAULTS[kind]
  );
}

/** The model's own currency (ADR 0053), ISO 4217, if one is set. */
export function modelCurrency(m: StudioModel): string | undefined {
  const c = m.metadata._currency;
  return c && isCurrency(c) ? c : undefined;
}

/**
 * Set the model's own currency by its ISO 4217 code, or clear it with ''.
 * New fiat flows carry it, already chosen, and results are reported in it.
 * Editor data: the kernel model and its hash do not change. Refuses a code
 * that is not a currency, returning the model unchanged.
 */
export function setModelCurrency(m: StudioModel, code: string): StudioModel {
  const c = code.trim().toUpperCase();
  if (c && !isCurrency(c)) return m;
  const next = cloneModel(m);
  if (c) next.metadata._currency = c;
  else delete next.metadata._currency;
  return next;
}

/**
 * Is a new money flow's currency or coin a guess, to be flagged until it is
 * confirmed? Not for fiat money in a model that names its own currency: the
 * person chose it there (ADR 0053).
 */
export function defaultIsGuess(m: StudioModel, kind: MoneyKind): boolean {
  return !(kind === 'fiat' && modelCurrency(m));
}

/** The currency or coin of that kind a symbol at either end holds, if one does. */
function endCode(
  m: StudioModel,
  kind: MoneyKind,
  ends: readonly (string | undefined)[]
): string | undefined {
  for (const id of ends) {
    const c = findCarrier(m, m.nodes.find((n) => n.id === id)?.carrier);
    const code = moneyOf(c) === kind ? moneyCode(c) : undefined;
    if (code) return code;
  }
  return undefined;
}

/**
 * The carrier a palette money type resolves to, declared in `m` (mutated):
 * the default currency or coin, following the flow's ends. Returns its id.
 */
export function declareDefaultMoney(
  m: StudioModel,
  type: Carrier,
  ends: readonly (string | undefined)[] = []
): string {
  return declareMoney(m, type._money!, defaultCode(m, type._money!, ends));
}

/**
 * A flow whose money is still the default follows a symbol it is connected
 * to that holds money of the same kind in another currency (mutates).
 */
export function followEnds(m: StudioModel, f: ModelEdge | LooseFlow): void {
  if (!f.visual?.money_default) return;
  const c = findCarrier(m, f.carrier);
  const kind = moneyOf(c);
  if (!kind) return;
  const code = defaultCode(m, kind, [f.origin, f.target]);
  if (code !== moneyCode(c) && code !== MONEY_DEFAULTS[kind])
    f.carrier = declareMoney(m, kind, code);
}

/** Mark a flow's money as the palette's default, not yet confirmed (mutates). */
export function markDefault(f: ModelEdge | LooseFlow): void {
  f.visual = { ...f.visual, money_default: true };
}

function clearDefault(f: ModelEdge | LooseFlow): void {
  if (!f.visual?.money_default) return;
  const { money_default: _d, ...rest } = f.visual;
  if (Object.keys(rest).length) f.visual = rest;
  else delete f.visual;
}

/**
 * Set the currency or coin a flow carries, confirming it (the default too).
 * Refuses an unknown currency, a malformed ticker or a flow that is not there.
 */
export function setFlowMoney(
  m: StudioModel,
  flowId: string,
  kind: MoneyKind,
  code: string
): StudioModel {
  const c = code.trim().toUpperCase();
  if (!flowOf(m, flowId)) return m;
  if (kind === 'fiat' ? !isCurrency(c) : !isTicker(c)) return m;
  const next = cloneModel(m);
  const carrier = declareMoney(next, kind, c);
  const f = flowOf(next, flowId)!;
  f.carrier = carrier;
  clearDefault(f);
  return next;
}

/** Confirm a flow's default currency or coin as chosen. */
export function confirmFlowMoney(m: StudioModel, flowId: string): StudioModel {
  if (!flowOf(m, flowId)?.visual?.money_default) return m;
  const next = cloneModel(m);
  clearDefault(flowOf(next, flowId)!);
  return next;
}

/** Why a flow's money is in doubt, or null: no currency or coin, or an unconfirmed default. */
export function moneyDoubt(m: StudioModel, f: ModelEdge | LooseFlow): string | null {
  const c = findCarrier(m, f.carrier);
  const kind = moneyOf(c);
  if (!kind) return null;
  const code = moneyCode(c);
  const what = kind === 'fiat' ? 'currency' : 'coin';
  if (!code) return `its ${what} is not set: choose one in the inspector`;
  if (f.visual?.money_default)
    return `its ${what} is ${code}, the default, not yet confirmed: confirm or change it in the inspector`;
  if (kind === 'crypto' && c?._coin && !c._dti && !coinName(c._coin))
    return `its coin ${c._coin} is not a known coin and has no DTI: check the ticker`;
  return null;
}

// ---- exchange rates ---------------------------------------------------------

export function rates(m: StudioModel): ExchangeRate[] {
  return m._rates ?? [];
}

/** A currency or coin code: ISO 4217, or a coin ticker. */
export function isMoneyCode(code: string): boolean {
  return isCurrency(code) || isTicker(code);
}

/** What is wrong with a rate, in words. */
export function rateProblems(r: ExchangeRate): string[] {
  const out: string[] = [];
  if (!isMoneyCode(r.base)) out.push(`“${r.base}” is not a currency or coin`);
  if (!isMoneyCode(r.quote)) out.push(`“${r.quote}” is not a currency or coin`);
  if (r.base === r.quote) out.push('a rate needs two different currencies');
  if (!(r.rate > 0) || !Number.isFinite(r.rate)) out.push('the rate must be greater than zero');
  if (!r.source) out.push('say where the rate comes from (its source)');
  const s = r.series;
  if (s) {
    if (s.times.length !== s.rates.length || !s.times.length)
      out.push('its series needs a rate for each time');
    else if (s.times.some((t, i) => i > 0 && !(t > s.times[i - 1]!)))
      out.push('its series’ times must increase');
    else if (s.rates.some((x) => !(x > 0))) out.push('every rate in its series must be positive');
  }
  return out;
}

/** Add a rate (typed by the person unless said otherwise). */
export function addRate(
  m: StudioModel,
  r: Omit<ExchangeRate, 'id' | 'how'> & { how?: ExchangeRate['how'] }
): { model: StudioModel; id: string } {
  const next = cloneModel(m);
  const id = uniqueId(`${r.base}_${r.quote}`.toLowerCase(), new Set(rates(next).map((x) => x.id)));
  (next._rates ??= []).push({ how: 'typed', ...structuredClone(r), id });
  return { model: next, id };
}

export function updateRate(
  m: StudioModel,
  id: string,
  patch: (r: ExchangeRate) => void
): StudioModel {
  if (!rates(m).some((r) => r.id === id)) return m;
  const next = cloneModel(m);
  const r = next._rates!.find((x) => x.id === id)!;
  patch(r);
  if (!r.as_of) delete r.as_of;
  if (!r.source) delete r.source;
  return next;
}

export function removeRate(m: StudioModel, id: string): StudioModel {
  if (!rates(m).some((r) => r.id === id)) return m;
  const next = cloneModel(m);
  next._rates = next._rates!.filter((r) => r.id !== id);
  if (!next._rates.length) delete next._rates;
  return next;
}

/** A rate's value at model time `t`: its series if it has one, else its constant. */
export function rateValueAt(r: ExchangeRate, t: number): number {
  const s = r.series;
  if (!s || !s.times.length || s.times.length !== s.rates.length) return r.rate;
  const { times, rates: v } = s;
  if (t <= times[0]!) return v[0]!;
  if (t >= times[times.length - 1]!) return v[v.length - 1]!;
  let i = 1;
  while (times[i]! < t) i++;
  const f = (t - times[i - 1]!) / (times[i]! - times[i - 1]!);
  return v[i - 1]! + f * (v[i]! - v[i - 1]!);
}

/** How one `from` is converted to `to`: the rates used, each forwards or inverted. */
export interface RatePath {
  steps: { rate: ExchangeRate; invert: boolean }[];
}

/**
 * The shortest chain of rates from one currency to another (direct, inverse,
 * or through others), or null if the table cannot connect them. The first
 * valid rate listed for a pair is used.
 */
export function ratePath(m: StudioModel, from: string, to: string): RatePath | null {
  if (from === to) return { steps: [] };
  const usable = rates(m).filter((r) => !rateProblems(r).length);
  const prev = new Map<string, { code: string; rate: ExchangeRate; invert: boolean }>();
  const seen = new Set([from]);
  let frontier = [from];
  while (frontier.length && !seen.has(to)) {
    const nextFrontier: string[] = [];
    for (const code of frontier) {
      for (const r of usable) {
        const hop =
          r.base === code
            ? { to: r.quote, invert: false }
            : r.quote === code
              ? { to: r.base, invert: true }
              : null;
        if (!hop || seen.has(hop.to)) continue;
        seen.add(hop.to);
        prev.set(hop.to, { code, rate: r, invert: hop.invert });
        nextFrontier.push(hop.to);
      }
    }
    frontier = nextFrontier;
  }
  if (!seen.has(to)) return null;
  const steps: RatePath['steps'] = [];
  for (let c = to; c !== from;) {
    const p = prev.get(c)!;
    steps.unshift({ rate: p.rate, invert: p.invert });
    c = p.code;
  }
  return { steps };
}

/** The factor that converts one `from` into `to` at time `t` along a path. */
export function factorAt(path: RatePath, t: number): number {
  let f = 1;
  for (const s of path.steps) {
    const v = rateValueAt(s.rate, t);
    f *= s.invert ? 1 / v : v;
  }
  return f;
}

/** Convert a series in `from` to `to`, point by point; null when no rate connects them. */
export function convertSeries(
  m: StudioModel,
  from: string,
  to: string,
  times: ArrayLike<number>,
  values: ArrayLike<number>
): Float64Array | null {
  const path = ratePath(m, from, to);
  if (!path) return null;
  const out = new Float64Array(values.length);
  for (let i = 0; i < values.length; i++) out[i] = values[i]! * factorAt(path, times[i] ?? 0);
  return out;
}

/** In words, for a chart: “1 EUR = 1.65 AUD (2026-12-01, ECB)”. */
export function describeRate(r: ExchangeRate): string {
  const when = [r.as_of, r.source].filter(Boolean).join(', ');
  return `1 ${r.base} = ${r.series ? 'a series from ' : ''}${r.series ? r.series.rates[0] : r.rate} ${r.quote}${when ? ` (${when})` : ''}`;
}

/** The currencies and coins the model's money is in, in the order first carried. */
export function moneyCodes(m: StudioModel): string[] {
  // The model's own currency first, then built-in currencies carried undeclared (ADR 0053).
  const own = modelCurrency(m);
  const out: string[] = own ? [own] : [];
  for (const c of carriersOf(m)) {
    const code = moneyOf(c) ? moneyCode(c) : undefined;
    if (code && !out.includes(code)) out.push(code);
  }
  return out;
}

/** The currency or coin a symbol or flow's carrier is in, if it is money with one. */
export function codeOfCarrierId(m: StudioModel, id: string | undefined): string | undefined {
  const c = findCarrier(m, id);
  return c && kindOf(c) === 'monetary' ? moneyCode(c) : undefined;
}

/**
 * Where money in two currencies meets without a rate between them: a symbol
 * with flows in, out or held in more than one currency that the table cannot
 * connect. Each names the symbol and the codes.
 */
export function unratedMeetings(m: StudioModel): { node: string; codes: string[] }[] {
  const out: { node: string; codes: string[] }[] = [];
  for (const n of m.nodes) {
    const codes = new Set<string>();
    const own = codeOfCarrierId(m, n.carrier);
    if (own) codes.add(own);
    for (const e of m.edges) {
      if (e.origin !== n.id && e.target !== n.id) continue;
      const code = codeOfCarrierId(m, flowCarrierId(m, e));
      if (code) codes.add(code);
    }
    const list = [...codes];
    if (list.length < 2) continue;
    if (list.slice(1).every((c) => ratePath(m, list[0]!, c))) continue;
    out.push({ node: n.id, codes: list });
  }
  return out;
}

/**
 * Rates from CSV text: a header naming `base`, `quote`, `rate`, and
 * optionally `as_of` (or `date`), `source` and `time`. Rows with a `time` and
 * the same pair become one series over model time. Returns the rates and,
 * for rows it could not read, why.
 */
export function parseRatesCsv(
  text: string,
  fallbackSource: string
): { rates: Omit<ExchangeRate, 'id'>[]; problems: string[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const problems: string[] = [];
  if (!lines.length) return { rates: [], problems: ['the file is empty'] };
  const head = lines[0]!.split(',').map((h) => h.trim().toLowerCase());
  const col = (...names: string[]) => head.findIndex((h) => names.includes(h));
  const ib = col('base', 'from');
  const iq = col('quote', 'to');
  const ir = col('rate');
  const id = col('as_of', 'date');
  const is = col('source');
  const it = col('time', 't');
  if (ib < 0 || iq < 0 || ir < 0)
    return { rates: [], problems: ['the header needs base, quote and rate columns'] };
  const constant: Omit<ExchangeRate, 'id'>[] = [];
  const series = new Map<string, Omit<ExchangeRate, 'id'> & { pts: [number, number][] }>();
  lines.slice(1).forEach((line, i) => {
    const cells = line.split(',').map((x) => x.trim());
    const base = (cells[ib] ?? '').toUpperCase();
    const quote = (cells[iq] ?? '').toUpperCase();
    const rate = Number(cells[ir]);
    if (!isMoneyCode(base) || !isMoneyCode(quote) || !(rate > 0)) {
      problems.push(`row ${i + 2} was not a pair of currencies with a positive rate`);
      return;
    }
    const r: Omit<ExchangeRate, 'id'> = {
      base,
      quote,
      rate,
      how: 'csv',
      source: (is >= 0 && cells[is]) || fallbackSource,
      ...(id >= 0 && cells[id] ? { as_of: cells[id] } : {}),
    };
    const t = it >= 0 && cells[it] !== '' ? Number(cells[it]) : NaN;
    if (Number.isNaN(t)) {
      constant.push(r);
      return;
    }
    const key = `${base}/${quote}`;
    const s = series.get(key) ?? { ...r, pts: [] };
    s.pts.push([t, rate]);
    series.set(key, s);
  });
  const fromSeries = [...series.values()].map(({ pts, ...r }) => {
    pts.sort((a, b) => a[0] - b[0]);
    return {
      ...r,
      rate: pts[0]![1],
      series: { times: pts.map((p) => p[0]), rates: pts.map((p) => p[1]) },
    };
  });
  return { rates: [...constant, ...fromSeries], problems };
}

/** Add parsed rates to the model. */
export function importRates(m: StudioModel, list: Omit<ExchangeRate, 'id'>[]): StudioModel {
  let next = m;
  for (const r of list) next = addRate(next, r).model;
  return next;
}

/** The currency or coin a result series is in: a symbol's level or a sensed flow (`flow:<id>`). */
export function codeOfSeries(m: StudioModel, seriesId: string): string | undefined {
  if (seriesId.startsWith('flow:')) {
    const id = seriesId.slice(5);
    const e = m.edges.find((x) => x.id === id);
    return e ? codeOfCarrierId(m, flowCarrierId(m, e)) : undefined;
  }
  return codeOfCarrierId(m, m.nodes.find((n) => n.id === seriesId)?.carrier);
}

/**
 * A result series shown in a reporting currency: converted with the model's
 * rates when it is money in another currency, as it is otherwise. Says which
 * rates it used, or that none connects its currency to the reporting one.
 */
export function reportSeries(
  m: StudioModel,
  seriesId: string,
  reporting: string,
  times: ArrayLike<number>,
  values: Float64Array
): { values: Float64Array; from?: string; used: ExchangeRate[]; missing: boolean } {
  const from = codeOfSeries(m, seriesId);
  if (!reporting || !from || from === reporting) return { values, used: [], missing: false };
  const path = ratePath(m, from, reporting);
  if (!path) return { values, from, used: [], missing: true };
  return {
    values: convertSeries(m, from, reporting, times, values)!,
    from,
    used: path.steps.map((s) => s.rate),
    missing: false,
  };
}

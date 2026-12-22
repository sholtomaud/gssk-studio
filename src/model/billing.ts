/**
 * Periodic billing (issue #79, ADR 0032, FR-TRX-002). A household buys water
 * continuously but pays its retailer each quarter, for what the meter read, at
 * the retailer's tariff. A billed transaction compiles, in the kernel JSON
 * only, into:
 *
 * - `{money}__owed`, an amount owed (the buyer's accounts payable), filled at
 *   usage × the tariff's usage price, plus its fixed charge at a constant rate;
 * - `{money}__due`, the bill: on each billing date the amount owed moves here;
 * - the money flow itself, from payer to seller, which runs only in a short
 *   window at each payment date (bill date + terms), at J = K·Q_due, while the
 *   same rate clears `{money}__due` into `{money}__settled`. Money is conserved:
 *   the bank falls by exactly what the bill clears.
 *
 * The pinned kernel has no scheduled transfer of a balance, so a window of
 * `WINDOW_STEPS` steps at K = 1/dt approximates one: a bill closes over the
 * window ending on its date, so it holds the period's usage give or take about
 * one step's, and a payment leaves e^−10 (under 0.005 %) of it unpaid (kernel request K-19, SPEC §17). The kernel
 * cannot price by blocks either (K-9): a tiered tariff accrues at its first
 * block's price in the run, with a warning, while the Bills page prices each
 * period's usage block by block.
 */
import { findCarrier } from './carriers.ts';
import { ancestors, groupOfNode } from './groups.ts';
import { uniqueId } from './ids.ts';
import { moneyCode } from './money.ts';
import { partnerOf } from './transactions.ts';
import { timeUnitOf, unitOrUndefined } from './units.ts';
import {
  cloneModel,
  type Billing,
  type Forcing,
  type ModelConfig,
  type ModelEdge,
  type StudioModel,
  type Tariff,
  type TariffBlock,
  type TariffChange,
} from './types.ts';

/** Steps a billing or payment window lasts. */
export const WINDOW_STEPS = 10;

/** Hidden kernel ids are namespaced as a composite's members are: `{id}__{member}`. */
const hidden = (id: string, member: string) => `${id.slice(0, 29)}__${member}`;

export const owedNodeId = (money: string) => hidden(money, 'owed');
export const dueNodeId = (money: string) => hidden(money, 'due');
export const settledNodeId = (money: string) => hidden(money, 'settled');
export const priceNodeId = (money: string) => hidden(money, 'price');
export const oneNodeId = (money: string) => hidden(money, 'one');
export const usageNodeId = (money: string) => hidden(money, 'usage');
export const accrueEdgeId = (money: string) => hidden(money, 'accrue');
export const fixedEdgeId = (money: string) => hidden(money, 'fixed');
const billEdgeId = (money: string) => hidden(money, 'bill');
const settleEdgeId = (money: string) => hidden(money, 'settle');

// ---- tariffs ----------------------------------------------------------------

export function tariffsOf(m: StudioModel): Tariff[] {
  return m._tariffs ?? [];
}

export function findTariff(m: StudioModel, id: string | undefined): Tariff | undefined {
  return id === undefined ? undefined : tariffsOf(m).find((t) => t.id === id);
}

/** A first tariff: a flat usage price and no fixed charge. */
export function addTariff(
  m: StudioModel,
  t: Omit<Tariff, 'id'> & { id?: string }
): { model: StudioModel; id: string } {
  const taken = new Set(tariffsOf(m).map((x) => x.id));
  const id = uniqueId(t.id ?? t.label, taken);
  return { model: { ...m, _tariffs: [...tariffsOf(m), { ...structuredClone(t), id }] }, id };
}

export function updateTariff(m: StudioModel, id: string, patch: (t: Tariff) => void): StudioModel {
  const next = cloneModel(m);
  const t = findTariff(next, id);
  if (!t) return m;
  patch(t);
  if (t.changes?.length === 0) delete t.changes;
  return next;
}

/** Remove a tariff; billed transactions that chose it fall back to their seller's. */
export function removeTariff(m: StudioModel, id: string): StudioModel {
  const next = cloneModel(m);
  next._tariffs = tariffsOf(next).filter((t) => t.id !== id);
  if (next._tariffs.length === 0) delete next._tariffs;
  for (const e of next.edges) {
    const b = e.visual?.transaction?.billing;
    if (b?.tariff === id) delete b.tariff;
  }
  return next;
}

/** The prices in force at time t: the latest change from at or before t, else the base. */
export function pricesAt(
  t: Tariff,
  time: number
): { usage: TariffBlock[]; fixed: number; from?: number } {
  let out: { usage: TariffBlock[]; fixed: number; from?: number } = {
    usage: t.usage,
    fixed: t.fixed ?? 0,
  };
  for (const c of [...(t.changes ?? [])].sort((a, b) => a.from - b.from))
    if (c.from <= time) out = { usage: c.usage, fixed: c.fixed ?? 0, from: c.from };
  return out;
}

/** The charge for `usage` units at block prices: each block's price on the units within it. */
export function blockCharge(
  blocks: readonly TariffBlock[],
  usage: number
): { lines: { from: number; to: number; units: number; price: number; amount: number }[] } {
  const lines: { from: number; to: number; units: number; price: number; amount: number }[] = [];
  let from = 0;
  for (const b of blocks) {
    const to = b.up_to ?? Infinity;
    const units = Math.max(0, Math.min(usage, to) - from);
    if (units > 0) lines.push({ from, to, units, price: b.price, amount: units * b.price });
    from = to;
    if (usage <= to) break;
  }
  return { lines };
}

/** Model time units per `fixed_per`: undefined when the model's time unit is not set. */
export function fixedPerModelTime(m: StudioModel, t: Tariff): number | undefined {
  const model = timeUnitOf(m);
  const per = unitOrUndefined(t.fixed_per ?? 'd');
  if (!model || !per) return undefined;
  return model.factor / per.factor;
}

// ---- billed transactions ------------------------------------------------------

export interface Billed {
  /** The flow of what is bought (the goods). */
  goods: ModelEdge;
  /** The money flow that pays for it. */
  money: ModelEdge;
  billing: Billing;
  tariff?: Tariff;
  /** Where the tariff comes from: the seller's (a symbol or group), or an override. */
  from?: { kind: 'override' | 'node' | 'group'; id: string; label: string };
}

/** Whose tariff a billed transaction inherits: the paid symbol's, the supplier's, or a group's around either. */
export function sellerTariff(
  m: StudioModel,
  goods: ModelEdge,
  money: ModelEdge
): { tariff: Tariff; from: NonNullable<Billed['from']> } | undefined {
  const all = tariffsOf(m);
  for (const id of [money.target, goods.origin]) {
    const t = all.find((x) => x.seller === id);
    const n = m.nodes.find((x) => x.id === id);
    if (t) return { tariff: t, from: { kind: 'node', id, label: n?.visual.label ?? id } };
  }
  for (const id of [money.target, goods.origin]) {
    const g = groupOfNode(m, id);
    for (const grp of g ? [g, ...ancestors(m, g.id)] : []) {
      const t = all.find((x) => x.seller === grp.id);
      if (t) return { tariff: t, from: { kind: 'group', id: grp.id, label: grp.label } };
    }
  }
  return undefined;
}

/** Every billed transaction whose money counter-flow exists. */
export function billedTransactions(m: StudioModel): Billed[] {
  const out: Billed[] = [];
  for (const e of m.edges) {
    const billing = e.visual?.transaction?.billing;
    if (!billing) continue;
    const p = partnerOf(m, e);
    if (!p) continue;
    const eMoney = moneyCode(findCarrier(m, e.carrier)) !== undefined;
    const goods = eMoney ? p : e;
    const money = eMoney ? e : p;
    const b: Billed = { goods, money, billing };
    const chosen = findTariff(m, billing.tariff);
    if (chosen) {
      b.tariff = chosen;
      b.from = { kind: 'override', id: chosen.id, label: chosen.label };
    } else {
      const s = sellerTariff(m, goods, money);
      if (s) {
        b.tariff = s.tariff;
        b.from = s.from;
      }
    }
    out.push(b);
  }
  return out;
}

/** Billing dates within the run: first, first + period, … up to t_end. */
export function billingDates(b: Billing, cfg: ModelConfig): number[] {
  const out: number[] = [];
  if (!(b.period > 0)) return out;
  for (let t = b.first; t <= cfg.t_end + 1e-9; t += b.period) if (t >= cfg.t_start) out.push(t);
  return out;
}

/** When each bill is paid: its date plus the terms (paid as billed: on the date). */
export function paymentDates(b: Billing, cfg: ModelConfig): number[] {
  return billingDates(b, cfg)
    .map((d) => d + Math.max(b.terms ?? 0, 0))
    .filter((t) => t <= cfg.t_end + 1e-9);
}

/**
 * A rate of K = 1/dt in a window of WINDOW_STEPS steps at each date, 0
 * otherwise: after the date (a payment), or ending on it (a bill, so a bill
 * holds what was used up to its date, not into the next period).
 */
export function windowForcing(
  dates: readonly number[],
  cfg: ModelConfig,
  endsOnDate = false
): Forcing {
  const K = 1 / cfg.dt;
  const w = WINDOW_STEPS * cfg.dt;
  const times = [cfg.t_start];
  const values = [0];
  for (const date of dates) {
    const d = endsOnDate ? Math.max(cfg.t_start, date - w) : date;
    if (d <= times.at(-1)!) values[values.length - 1] = K;
    else {
      times.push(d);
      values.push(K);
    }
    times.push(endsOnDate ? date : d + w);
    values.push(0);
  }
  return { waveform: 'table', times, values, interpolation: 'step', extrapolation: 'hold' };
}

/**
 * A value that steps at its changes, as a table forcing. A change at or before
 * the run's start is the starting value: the kernel needs rising times.
 */
function stepChanges(
  base: number,
  changes: readonly { from: number; value: number }[],
  cfg: ModelConfig
): Forcing {
  const times = [cfg.t_start];
  const values = [base];
  for (const c of changes) {
    if (c.from <= times.at(-1)!) values[values.length - 1] = c.value;
    else {
      times.push(c.from);
      values.push(c.value);
    }
  }
  return { waveform: 'table', times, values, interpolation: 'step', extrapolation: 'hold' };
}

/** The tariff's first-block usage price over model time, as a held value (step changes). */
function priceForcing(t: Tariff, cfg: ModelConfig): Forcing | undefined {
  const changes = [...(t.changes ?? [])].sort((a, b) => a.from - b.from);
  if (!changes.length) return undefined;
  return stepChanges(
    t.usage[0]?.price ?? 0,
    changes.map((c) => ({ from: c.from, value: c.usage[0]?.price ?? 0 })),
    cfg
  );
}

/** What billing problems a model has, for the checks (FR-VAL-001). */
export function billingProblems(
  m: StudioModel
): { severity: 'error' | 'warning'; edge: string; message: string }[] {
  const out: { severity: 'error' | 'warning'; edge: string; message: string }[] = [];
  for (const b of billedTransactions(m)) {
    const edge = b.goods.visual?.transaction ? b.goods.id : b.money.id;
    const err = (message: string) => out.push({ severity: 'error', edge, message });
    const warn = (message: string) => out.push({ severity: 'warning', edge, message });
    if (!(b.billing.period > 0))
      err(`the bill for “${b.goods.id}” needs a billing period greater than 0`);
    else if (WINDOW_STEPS * m.config.dt >= b.billing.period)
      err(
        `the bill for “${b.goods.id}” comes every ${b.billing.period}, too often for a step of ${m.config.dt}: a bill is settled over ${WINDOW_STEPS} steps, so make the step smaller`
      );
    else if (billingDates(b.billing, m.config).length === 0)
      warn(`the bill for “${b.goods.id}” has no billing date within the run`);
    if (!b.tariff)
      err(
        `“${b.goods.id}” is billed but has no tariff: attach one to the seller (“${b.money.target}” or “${b.goods.origin}”) or choose one`
      );
    if (!['constant', 'linear'].includes(b.goods.logic))
      err(
        `“${b.goods.id}” is billed, so its usage is priced in the run: that needs constant or linear logic until the kernel can read a flow’s rate (K-5)`
      );
    if (b.tariff) {
      const t = b.tariff;
      const blocks = [t.usage, ...(t.changes ?? []).map((c) => c.usage)];
      if (blocks.some((u) => u.length > 1))
        warn(
          `the tariff “${t.label}” has price blocks: the run charges “${b.goods.id}” at the first block’s price (the kernel cannot price by blocks, K-19); the Bills page prices each block`
        );
      const fixed = (t.fixed ?? 0) !== 0 || (t.changes ?? []).some((c) => (c.fixed ?? 0) !== 0);
      if (fixed && fixedPerModelTime(m, t) === undefined)
        err(
          `the tariff “${t.label}” has a fixed charge per ${t.fixed_per ?? 'd'}: set the model’s time unit (Run settings) so it can be charged`
        );
      const code = moneyCode(findCarrier(m, b.money.carrier));
      if (t.currency && code && t.currency.toUpperCase() !== code.toUpperCase())
        warn(
          `the tariff “${t.label}” is in ${t.currency} but “${b.money.id}” pays in ${code}: prices are used as they are, unconverted`
        );
    }
  }
  return out;
}

/**
 * The kernel form of every billed transaction (ADR 0032): hidden nodes and
 * edges to add, and each money flow's replacement. `level` maps a node to
 * the id the kernel reads its level by (a composite's state member).
 */
export function compileBilling(
  m: StudioModel,
  level: (id: string) => string
): {
  nodes: Record<string, unknown>[];
  edges: Record<string, unknown>[];
  money: Map<string, Record<string, unknown>>;
} {
  const nodes: Record<string, unknown>[] = [];
  const edges: Record<string, unknown>[] = [];
  const money = new Map<string, Record<string, unknown>>();
  const cfg = m.config;
  for (const b of billedTransactions(m)) {
    const t = b.tariff;
    if (!t || !(b.billing.period > 0) || !(cfg.dt > 0)) continue;
    if (!['constant', 'linear'].includes(b.goods.logic)) continue;
    const id = b.money.id;
    const carrier = b.money.carrier;
    const c = carrier ? { carrier } : {};
    const price = priceForcing(t, cfg);
    nodes.push(
      { id: owedNodeId(id), type: 'storage', value: 0, ...c },
      { id: dueNodeId(id), type: 'storage', value: 0, ...c },
      { id: settledNodeId(id), type: 'sink', value: 0, ...c },
      {
        id: priceNodeId(id),
        type: 'source',
        value: t.usage[0]?.price ?? 0,
        ...(price ? { forcing: price } : {}),
      },
      { id: oneNodeId(id), type: 'constant', value: 1 }
    );
    // Usage × price into the amount owed: the goods flow's own formula, times the price.
    const g = b.goods;
    const usage = g.forcing
      ? (nodes.push({
          id: usageNodeId(id),
          type: 'constant',
          value: g.params.k,
          forcing: g.forcing,
        }),
        usageNodeId(id))
      : undefined;
    const accrue: Record<string, unknown> = {
      id: accrueEdgeId(id),
      origin: priceNodeId(id),
      target: owedNodeId(id),
      ...c,
    };
    if (g.logic === 'constant')
      Object.assign(
        accrue,
        usage
          ? { logic: 'interaction', params: { k: 1, control_node: usage } }
          : { logic: 'linear', params: { k: g.params.k } }
      );
    else
      Object.assign(
        accrue,
        usage
          ? { logic: 'interaction', params: { k: 1, control_nodes: [usage, level(g.origin)] } }
          : { logic: 'interaction', params: { k: g.params.k, control_node: level(g.origin) } }
      );
    edges.push(accrue);
    // The fixed charge, at a constant rate in model time (step changes on its dates).
    const per = fixedPerModelTime(m, t);
    const changes = [...(t.changes ?? [])].sort((a, b2) => a.from - b2.from);
    const hasFixed = (t.fixed ?? 0) !== 0 || changes.some((x) => (x.fixed ?? 0) !== 0);
    if (hasFixed && per !== undefined) {
      edges.push({
        id: fixedEdgeId(id),
        origin: priceNodeId(id),
        target: owedNodeId(id),
        logic: 'constant',
        params: { k: (t.fixed ?? 0) * per },
        ...(changes.length
          ? {
              forcing: stepChanges(
                (t.fixed ?? 0) * per,
                changes.map((x) => ({ from: x.from, value: (x.fixed ?? 0) * per })),
                cfg
              ),
            }
          : {}),
        ...c,
      });
    }
    // On each billing date the amount owed becomes the bill; on each payment date it is paid.
    const bills = windowForcing(billingDates(b.billing, cfg), cfg, true);
    const pays = windowForcing(paymentDates(b.billing, cfg), cfg);
    edges.push(
      {
        id: billEdgeId(id),
        origin: owedNodeId(id),
        target: dueNodeId(id),
        logic: 'linear',
        params: { k: 0 },
        forcing: bills,
        ...c,
      },
      {
        id: settleEdgeId(id),
        origin: dueNodeId(id),
        target: settledNodeId(id),
        logic: 'linear',
        params: { k: 0 },
        forcing: pays,
        ...c,
      }
    );
    money.set(id, {
      id,
      origin: b.money.origin,
      target: b.money.target,
      logic: 'ratio',
      params: { k: 0, numerator_node: dueNodeId(id), control_node: oneNodeId(id) },
      forcing: pays,
      ...c,
      ...(b.money.coupled_edge ? { coupled_edge: b.money.coupled_edge } : {}),
    });
  }
  return { nodes, edges, money };
}

/** Set or clear billing on a transaction (on its marked flow). */
export function setBilling(
  m: StudioModel,
  markedId: string,
  billing: Billing | undefined
): StudioModel {
  const next = cloneModel(m);
  const t = next.edges.find((e) => e.id === markedId)?.visual?.transaction;
  if (!t) return m;
  if (billing) t.billing = { ...billing };
  else delete t.billing;
  return next;
}

// ---- tariffs as text, for the inspector ----------------------------------------

const NUM = String.raw`-?\d+(?:\.\d+)?(?:e-?\d+)?`;

/** Price blocks as text: `2 up to 10; 4` (2 per unit for the first 10, then 4). */
export function blocksText(blocks: readonly TariffBlock[]): string {
  return blocks
    .map((b) => (b.up_to === undefined ? `${b.price}` : `${b.price} up to ${b.up_to}`))
    .join('; ');
}

/** Read `2 up to 10; 4`: undefined unless every block reads and limits rise, the last open. */
export function parseBlocksText(text: string): TariffBlock[] | undefined {
  const re = new RegExp(String.raw`^(${NUM})(?:\s+up to\s+(${NUM}))?$`, 'i');
  const out: TariffBlock[] = [];
  for (const part of text.split(';').map((x) => x.trim())) {
    const g = re.exec(part);
    if (!g) return undefined;
    const price = Number(g[1]);
    out.push(g[2] === undefined ? { price } : { up_to: Number(g[2]), price });
  }
  for (let i = 0; i < out.length; i++) {
    const u = out[i]!.up_to;
    const last = i === out.length - 1;
    if (last ? u !== undefined : u === undefined || u <= (out[i - 1]?.up_to ?? 0)) return undefined;
  }
  return out.length ? out : undefined;
}

/** Price changes as lines: `6: 3.5 | fixed 1` (from model time 6, 3.5 per unit, fixed 1). */
export function changesText(changes: readonly TariffChange[] | undefined): string {
  return (changes ?? [])
    .map(
      (c) =>
        `${c.from}: ${blocksText(c.usage)}${c.fixed !== undefined ? ` | fixed ${c.fixed}` : ''}`
    )
    .join('\n');
}

export function parseChangesText(text: string): TariffChange[] | undefined {
  const out: TariffChange[] = [];
  const re = new RegExp(String.raw`^(${NUM})\s*:\s*([^|]+?)\s*(?:\|\s*fixed\s+(${NUM}))?$`, 'i');
  for (const line of text.split('\n').map((x) => x.trim())) {
    if (!line) continue;
    const g = re.exec(line);
    const usage = g ? parseBlocksText(g[2]!) : undefined;
    if (!g || !usage) return undefined;
    out.push({ from: Number(g[1]), usage, ...(g[3] !== undefined ? { fixed: Number(g[3]) } : {}) });
  }
  return out;
}

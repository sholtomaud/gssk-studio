/**
 * Flow types in the palette, and flows drawn before they are connected
 * (FR-EDIT-017, ADR 0019). A flow type is a carrier (Odum's Code, §5.5):
 * dropping one on the canvas places a loose flow, which is diagram data and
 * never reaches the kernel; dragging both its ends onto symbols makes it a
 * model edge under the same id. Dragging an end of a model edge off its
 * symbol makes it loose again, keeping its logic, rate and carrier.
 */
import { kindOf } from './carriers.ts';
import {
  CRYPTO_TYPE,
  declareDefaultMoney,
  defaultIsGuess,
  FIAT_TYPE,
  followEnds,
  isMoneyType,
  markDefault,
  moneyOf,
} from './money.ts';
import { allIds, findEdge, findNode } from './ops.ts';
import { uniqueId } from './ids.ts';
import {
  CARRIER_KINDS,
  cloneModel,
  type Carrier,
  type CarrierKind,
  type LooseFlow,
  type ModelEdge,
  type Point,
  type StudioModel,
} from './types.ts';

export type FlowEnd = 'origin' | 'target';

/**
 * The palette's built-in flow types: what Odum and Odum's carriers flow as,
 * by kind (issue #29). Money is two types, fiat and crypto (issue #72): the
 * currency or coin is chosen on the flow, starting from EUR or BTC.
 */
export const FLOW_TYPES: readonly Carrier[] = [
  { id: 'water', _label: 'Water', unit: 'kL' },
  { id: 'goods', _label: 'Goods', unit: 'kg' },
  { id: 'food', _label: 'Food', unit: 'kg' },
  { id: 'gas', _label: 'Natural gas', unit: 'MJ' },
  { id: 'oil', _label: 'Oil', unit: 'L' },
  { id: 'coal', _label: 'Coal', unit: 'kg' },
  { id: 'petrol', _label: 'Petrol', unit: 'L' },
  { id: 'electricity', _label: 'Electricity', unit: 'kW.h' },
  { id: 'wind', _label: 'Wind', unit: 'MJ' },
  { id: 'tide', _label: 'Tide', unit: 'MJ' },
  { id: 'sunlight', _label: 'Sunlight', unit: 'MJ' },
  { id: 'sound', _label: 'Sound', unit: 'J' },
  FIAT_TYPE,
  CRYPTO_TYPE,
  { id: 'data', _label: 'Data', unit: 'GBy' },
  { id: 'code', _label: 'Code', unit: 'kBy' },
];

export interface FlowType {
  carrier: Carrier;
  kind: CarrierKind | undefined;
  /** The model's own (a carrier not among the built-ins). */
  custom: boolean;
}

/**
 * What the palette's Flows offers for a model: the built-ins, then the
 * model's own carriers, grouped by kind in SEEA's order (ADR 0015). A model
 * carrier with a built-in's id is shown as the model has it. The model's
 * money carriers are not offered: money is fiat or crypto, its currency or
 * coin chosen on the flow (issue #72).
 */
export function flowTypes(m: StudioModel | null): FlowType[] {
  const own = new Map((m?.carriers ?? []).map((c) => [c.id, c]));
  const builtin = new Set(FLOW_TYPES.map((c) => c.id));
  const all: FlowType[] = [
    ...FLOW_TYPES.map((c) => ({
      carrier: (isMoneyType(c) ? undefined : own.get(c.id)) ?? c,
      custom: false,
    })),
    ...(m?.carriers ?? [])
      .filter((c) => !builtin.has(c.id) && !moneyOf(c))
      .map((c) => ({ carrier: c, custom: true })),
  ].map((t) => ({ ...t, kind: kindOf(t.carrier) }));
  const order = (k: CarrierKind | undefined) =>
    k ? CARRIER_KINDS.indexOf(k) : CARRIER_KINDS.length;
  return all
    .map((t, i) => ({ t, i }))
    .sort((a, b) => order(a.t.kind) - order(b.t.kind) || a.i - b.i)
    .map((x) => x.t);
}

/**
 * Declare a flow type's carrier in the model, unless one with its id is there
 * already, and return the id a flow of it carries. A money type declares its
 * default currency or coin (EUR, BTC).
 */
function declare(
  m: StudioModel,
  type: Carrier,
  ends: readonly (string | undefined)[] = []
): string {
  if (isMoneyType(type)) return declareDefaultMoney(m, type, ends);
  if (!m.carriers?.some((c) => c.id === type.id)) (m.carriers ??= []).push(structuredClone(type));
  return type.id;
}

export function looseFlows(m: StudioModel): LooseFlow[] {
  return m._diagram.flows ?? [];
}

export function findLoose(m: StudioModel, id: string): LooseFlow | undefined {
  return m._diagram.flows?.find((f) => f.id === id);
}

/** Place a loose flow of a type, centred on `at`, left to right (FR-EDIT-017). */
export function placeFlow(
  m: StudioModel,
  type: Carrier,
  at: Point,
  length = 120
): { model: StudioModel; id: string } {
  const next = cloneModel(m);
  const carrier = declare(next, type);
  const id = uniqueId(`${type.id}_flow`, allIds(next));
  const f: LooseFlow = {
    id,
    logic: 'linear',
    carrier,
    params: { k: 0.1 },
    from: { x: at.x - length / 2, y: at.y },
    to: { x: at.x + length / 2, y: at.y },
  };
  if (isMoneyType(type) && defaultIsGuess(next, type._money!)) markDefault(f);
  (next._diagram.flows ??= []).push(f);
  return { model: next, id };
}

/**
 * Set what a flow (a model edge or a loose one) carries, declaring the
 * carrier if missing. A money type gives the flow its default currency or
 * coin, unconfirmed, unless the flow already carries money of that type.
 */
export function setFlowType(m: StudioModel, id: string, type: Carrier): StudioModel {
  if (!findEdge(m, id) && !findLoose(m, id)) return m;
  const next = cloneModel(m);
  const f = findEdge(next, id) ?? findLoose(next, id)!;
  const had = next.carriers?.find((c) => c.id === f.carrier);
  if (isMoneyType(type) && moneyOf(had) === type._money) return m;
  f.carrier = declare(next, type, [f.origin, f.target]);
  if (isMoneyType(type) && defaultIsGuess(next, type._money!)) markDefault(f);
  else if (f.visual?.money_default) {
    const { money_default: _d, ...rest } = f.visual;
    if (Object.keys(rest).length) f.visual = rest;
    else delete f.visual;
  }
  return next;
}

/** Move a loose flow's end to a point, taking it off any symbol it was on. */
export function moveFlowEnd(m: StudioModel, id: string, end: FlowEnd, at: Point): StudioModel {
  if (!findLoose(m, id)) return m;
  const next = cloneModel(m);
  const f = findLoose(next, id)!;
  delete f[end];
  if (end === 'origin') f.from = { x: at.x, y: at.y };
  else f.to = { x: at.x, y: at.y };
  return next;
}

/**
 * Put a loose flow's end on a symbol. Refuses a missing symbol or the one its
 * other end is on (no self-loops, as FR-EDIT-003). With both ends on symbols
 * the flow becomes a model edge, and `edge` says so.
 */
export function attachFlowEnd(
  m: StudioModel,
  id: string,
  end: FlowEnd,
  nodeId: string
): { model: StudioModel; edge: boolean } {
  const f0 = findLoose(m, id);
  const other = end === 'origin' ? f0?.target : f0?.origin;
  if (!f0 || !findNode(m, nodeId) || other === nodeId) return { model: m, edge: false };
  const next = cloneModel(m);
  const f = findLoose(next, id)!;
  f[end] = nodeId;
  followEnds(next, f);
  if (f.origin === undefined || f.target === undefined) return { model: next, edge: false };
  next._diagram.flows = looseFlows(next).filter((x) => x.id !== id);
  if (!next._diagram.flows.length) delete next._diagram.flows;
  const { from: _from, to: _to, origin, target, ...rest } = f;
  // A fresh flow out of a constant holds its rate, as a wired one does (ops.connect).
  if (rest.logic === 'linear' && findNode(next, origin)?.type === 'constant')
    rest.logic = 'constant';
  const edge: ModelEdge = { ...rest, id, origin, target };
  next.edges.push(edge);
  return { model: next, edge: true };
}

/**
 * Why a model edge's end cannot come off its symbol, or null if it can. A
 * process's pathway belongs to its chevron, and a transaction's pair would
 * lose its partner in the kernel model.
 */
export function detachBlocker(m: StudioModel, id: string): string | null {
  const e = findEdge(m, id);
  if (!e) return 'There is no such flow.';
  if (e.visual?.process)
    return 'This flow is a pathway of an interaction: rewire the interaction instead.';
  if (e.coupled_edge !== undefined || m.edges.some((x) => x.coupled_edge === id))
    return 'This flow is half of a transaction: remove the transaction before moving its ends.';
  return null;
}

/**
 * Take one end of a model edge off its symbol, to `at`: the flow becomes loose
 * under the same id, keeping its logic, rate, carrier, forcing and marks.
 * Refused (model unchanged) when `detachBlocker` names a reason.
 */
export function detachFlowEnd(m: StudioModel, id: string, end: FlowEnd, at: Point): StudioModel {
  if (detachBlocker(m, id)) return m;
  const next = cloneModel(m);
  const e = findEdge(next, id)!;
  next.edges = next.edges.filter((x) => x.id !== id);
  const o = findNode(next, e.origin);
  const t = findNode(next, e.target);
  const { origin, target, coupled_edge: _c, ...rest } = e;
  const loose: LooseFlow = {
    ...rest,
    from: o ? { x: o.visual.x, y: o.visual.y } : at,
    to: t ? { x: t.visual.x, y: t.visual.y } : at,
  };
  if (end === 'origin') {
    loose.target = target;
    loose.from = { x: at.x, y: at.y };
  } else {
    loose.origin = origin;
    loose.to = { x: at.x, y: at.y };
  }
  (next._diagram.flows ??= []).push(loose);
  return next;
}

/** What is missing on a loose flow, in words: “an origin”, “a target” or both. */
export function looseGaps(f: LooseFlow): string[] {
  return [
    ...(f.origin === undefined ? ['an origin'] : []),
    ...(f.target === undefined ? ['a target'] : []),
  ];
}

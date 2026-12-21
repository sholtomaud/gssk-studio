/**
 * Energese: Odum's Energy Systems Language as TypeScript constructs over the
 * domain-neutral GSSK builder (ADR 0012). One class per symbol (SPEC §5.2),
 * one helper per flow logic. A script builds a `Model` and default-exports
 * it; `model.synth()` is the `.gssk.json` document (ADR 0011).
 *
 *   import * as ener from 'energese';
 *   const m = new ener.Model('Grassland', { tEnd: 200, dt: 0.1, method: 'rk4' });
 *   const sun = new ener.Source(m, 'Sunlight', { value: 100 });
 *   const grass = new ener.Producer(m, 'Grass', { value: 20 });
 *   new ener.Flow(m, sun, grass, ener.linear(0.02));
 *   export default m;
 */
import type {
  EdgeLogic,
  Forcing,
  NodeType,
  Transaction as TransactionMark,
} from '../../model/types.ts';
import {
  GsskModel,
  type CarrierInput,
  type EdgeRef,
  type GroupLike,
  type NodeInput,
  type NodeLike,
  type NodeParamsInput,
  type NodeRef,
} from '../gssk/builder.ts';

export { GsskModel as Model } from '../gssk/builder.ts';
export type {
  CarrierInput,
  GroupLike,
  ModelInput,
  NodeLike,
  NodeRef,
  SynthOptions,
} from '../gssk/builder.ts';
export type { Forcing, Waveform } from '../../model/types.ts';

/** What every symbol takes. `params` passes kernel parameters through by kernel name. */
export interface SymbolProps {
  id?: string;
  value?: number;
  carrier?: string;
  at?: readonly [number, number];
  capacity?: number;
  /** What a storage's capacity means (issue #84): `hard`, `spill` or `unbounded`. */
  capacityKind?: 'hard' | 'spill' | 'unbounded';
  /** A goal level drawn on the tank (issue #84). Display only. */
  goal?: number;
  /** Drawn size, 1 as drawn. */
  scale?: number;
  /** Turned clockwise, in degrees. */
  rotation?: number;
  /** Drawn as in the icon view: `builtin:<name>` or one of the model's icons. */
  icon?: string;
  /** The colour its level is filled with, or a source's background, `#rrggbb`. */
  fill?: string;
  params?: NodeParamsInput;
  /** Drives a source's or constant's held value over time (FR-FRC-001). */
  forcing?: Forcing;
}

abstract class OdumSymbol implements NodeRef {
  readonly id: string;
  readonly model: GsskModel;

  protected constructor(
    scope: GsskModel,
    type: NodeType,
    label: string,
    props: SymbolProps,
    typed: NodeParamsInput = {}
  ) {
    const params: NodeParamsInput = { ...props.params };
    for (const [k, v] of Object.entries(typed)) {
      if (v !== undefined) (params as Record<string, unknown>)[k] = v;
    }
    const input: NodeInput = {
      ...(props.id !== undefined ? { id: props.id } : {}),
      ...(props.value !== undefined ? { value: props.value } : {}),
      ...(props.carrier !== undefined ? { carrier: props.carrier } : {}),
      ...(props.at !== undefined ? { at: props.at } : {}),
      ...(props.capacity !== undefined ? { capacity: props.capacity } : {}),
      ...(props.capacityKind !== undefined ? { capacityKind: props.capacityKind } : {}),
      ...(props.goal !== undefined ? { goal: props.goal } : {}),
      ...(props.scale !== undefined ? { scale: props.scale } : {}),
      ...(props.rotation !== undefined ? { rotation: props.rotation } : {}),
      ...(props.icon !== undefined ? { icon: props.icon } : {}),
      ...(props.fill !== undefined ? { fill: props.fill } : {}),
      ...(Object.keys(params).length ? { params } : {}),
      ...(props.forcing !== undefined ? { forcing: props.forcing } : {}),
    };
    const ref = scope.addNode(type, label, input);
    this.id = ref.id;
    this.model = scope;
  }
}

/** An outside input held at its value. */
export class Source extends OdumSymbol {
  constructor(scope: GsskModel, label: string, props: SymbolProps = {}) {
    super(scope, 'source', label, props);
  }
}

/** A tank: dQ/dt = inflows − outflows. */
export class Storage extends OdumSymbol {
  constructor(scope: GsskModel, label: string, props: SymbolProps = {}) {
    super(scope, 'storage', label, props);
  }
}

/** Degraded energy leaving the system. */
export class HeatSink extends OdumSymbol {
  constructor(scope: GsskModel, label: string, props: SymbolProps = {}) {
    super(scope, 'sink', label, props);
  }
}

/** A fixed level flows can read. */
export class Constant extends OdumSymbol {
  constructor(scope: GsskModel, label: string, props: SymbolProps = {}) {
    super(scope, 'constant', label, props);
  }
}

export interface ProducerProps extends SymbolProps {
  kProduction?: number;
  kRespiration?: number;
}

/** The kernel's producer composite: body, gate and heat. */
export class Producer extends OdumSymbol {
  constructor(scope: GsskModel, label: string, props: ProducerProps = {}) {
    super(scope, 'producer', label, props, {
      k_production: props.kProduction,
      k_respiration: props.kRespiration,
    });
  }
}

export interface ConsumerProps extends SymbolProps {
  kMetabolism?: number;
}

/** The kernel's consumer composite: body and heat. */
export class Consumer extends OdumSymbol {
  constructor(scope: GsskModel, label: string, props: ConsumerProps = {}) {
    super(scope, 'consumer', label, props, { k_metabolism: props.kMetabolism });
  }
}

/** A multiplicative work gate. */
export class Interaction extends OdumSymbol {
  constructor(scope: GsskModel, label: string, props: SymbolProps = {}) {
    super(scope, 'interaction', label, props);
  }
}

export interface ExchangeProps extends SymbolProps {
  price?: number;
  /** A node whose level is the price, instead of a constant one. */
  priceNode?: NodeLike;
}

/**
 * The kernel's `exchange` node. In GSSK 5.3.0 it moves nothing (K-9): for
 * Odum's transaction, mark a flow and its money counter-flow with
 * `Transaction` instead.
 */
export class Exchange extends OdumSymbol {
  constructor(scope: GsskModel, label: string, props: ExchangeProps = {}) {
    super(scope, 'exchange', label, props, { price: props.price, price_node: props.priceNode });
  }
}

export interface SwitchProps extends SymbolProps {
  threshold?: number;
}

/** On or off around a threshold. */
export class Switch extends OdumSymbol {
  constructor(scope: GsskModel, label: string, props: SwitchProps = {}) {
    super(scope, 'switch', label, props, { threshold: props.threshold });
  }
}

export interface AmplifierProps extends SymbolProps {
  k?: number;
}

/** A constant-gain amplifier (the kernel's `gain`). */
export class Amplifier extends OdumSymbol {
  constructor(scope: GsskModel, label: string, props: AmplifierProps = {}) {
    super(scope, 'gain', label, props, { k: props.k });
  }
}

export interface ReceiverProps extends SymbolProps {
  k?: number;
  C?: number;
}

/** A self-limiting receptor, k·Q/(1+Q/C) (the kernel's `loop_limited`). */
export class Receiver extends OdumSymbol {
  constructor(scope: GsskModel, label: string, props: ReceiverProps = {}) {
    super(scope, 'loop_limited', label, props, { k: props.k, C: props.C });
  }
}

/** A subsystem not drawn in detail (the kernel's `misc_box`). */
export class Box extends OdumSymbol {
  constructor(scope: GsskModel, label: string, props: SymbolProps = {}) {
    super(scope, 'misc_box', label, props);
  }
}

/** The construct class for each kernel type, by its exported name (for codegen). */
export const CONSTRUCTS: Readonly<Record<NodeType, string>> = {
  source: 'Source',
  storage: 'Storage',
  sink: 'HeatSink',
  constant: 'Constant',
  producer: 'Producer',
  consumer: 'Consumer',
  interaction: 'Interaction',
  exchange: 'Exchange',
  switch: 'Switch',
  gain: 'Amplifier',
  loop_limited: 'Receiver',
  misc_box: 'Box',
};

/** A flow logic and its parameters, as the helpers below build it. */
export interface FlowLogic {
  logic: EdgeLogic;
  k: number;
  control?: NodeLike;
  /** Several controls, multiplied: interaction only (Odum's three-input interaction). */
  controls?: readonly NodeLike[];
  threshold?: number;
  numerator?: NodeLike;
}

/** Any logic with any parameters, by kernel names; the helpers cover the usual shapes. */
export function logic(name: EdgeLogic, params: Omit<FlowLogic, 'logic'>): FlowLogic {
  return { logic: name, ...params };
}

/** J = k·Q₀ */
export const linear = (k: number): FlowLogic => ({ logic: 'linear', k });
/** J = k */
export const constant = (k: number): FlowLogic => ({ logic: 'constant', k });
/** J = k·(Q₀ − Q₁), signed: Odum's barbless pathway. */
export const reversible = (k: number): FlowLogic => ({ logic: 'reversible', k });
/** J = k·Q₀·Qc: a work gate controlled by `control`; several controls are all multiplied. */
export const interaction = (k: number, control: NodeLike | readonly NodeLike[]): FlowLogic =>
  isNodeList(control)
    ? control.length === 1
      ? { logic: 'interaction', k, control: control[0]! }
      : { logic: 'interaction', k, controls: control }
    : { logic: 'interaction', k, control };

function isNodeList(c: NodeLike | readonly NodeLike[]): c is readonly NodeLike[] {
  return Array.isArray(c);
}
/** J = max(0, k·(Q₀ − Qc)) */
export const subtract = (k: number, control: NodeLike): FlowLogic => ({
  logic: 'subtract',
  k,
  control,
});
/** J = k if Q₀ > θ else 0 */
export const threshold = (k: number, theta: number): FlowLogic => ({
  logic: 'threshold',
  k,
  threshold: theta,
});
/** J = k·Q₀/(1 + Q₀/C), with C a number or a node's level. */
export const limit = (k: number, C: number | NodeLike): FlowLogic =>
  typeof C === 'number' ? { logic: 'limit', k, threshold: C } : { logic: 'limit', k, control: C };
/** J = k·Qn/max(Qc, floor), with Qn the origin unless `numerator` names a node. */
export const ratio = (
  k: number,
  denominator: NodeLike,
  opts: { numerator?: NodeLike; floor?: number } = {}
): FlowLogic => ({
  logic: 'ratio',
  k,
  control: denominator,
  ...(opts.floor !== undefined ? { threshold: opts.floor } : {}),
  ...(opts.numerator !== undefined ? { numerator: opts.numerator } : {}),
});

export interface FlowProps {
  id?: string;
  carrier?: string;
  sensor?: boolean;
  /** Its origin's overflow: a spill storage's excess leaves by it (issue #84). */
  overflow?: boolean;
  ctrl1?: readonly [number, number];
  ctrl2?: readonly [number, number];
  /**
   * Drives the rate k over time, overriding it (FR-FRC-001).
   * @deprecated Issue #74, ADR 0024: draw what makes the rate change instead, as a
   * forced `Source` read as a control (an interaction), or a `Switch` with a pattern.
   * Kept so models saved with it still load and generate.
   */
  forcing?: Forcing;
  /** The kernel's `coupled_edge`, by id. A `Transaction` pairs flows for you. */
  coupled?: string;
}

/** A pathway from `origin` to `target`. */
export class Flow implements EdgeRef {
  readonly id: string;
  readonly model: GsskModel;

  constructor(
    scope: GsskModel,
    origin: NodeLike,
    target: NodeLike,
    how: FlowLogic,
    props: FlowProps = {}
  ) {
    const ref = scope.addEdge(origin, target, how.logic, {
      k: how.k,
      ...(how.control !== undefined ? { control: how.control } : {}),
      ...(how.controls !== undefined ? { controls: how.controls } : {}),
      ...(how.threshold !== undefined ? { threshold: how.threshold } : {}),
      ...(how.numerator !== undefined ? { numerator: how.numerator } : {}),
      ...props,
    });
    this.id = ref.id;
    this.model = scope;
  }
}

/** A labelled system boundary drawn beneath the symbols; never sent to the kernel. */
export class Boundary {
  readonly id: string;

  constructor(
    scope: GsskModel,
    label: string,
    rect: { x: number; y: number; w: number; h: number; id?: string }
  ) {
    this.id = scope.addBoundary(label, rect, rect.id !== undefined ? { id: rect.id } : {}).id;
  }
}

/** A zoom group (FR-GRP-001): symbols packed into one on the diagram; the kernel runs them all. */
export class Group {
  readonly id: string;

  constructor(
    scope: GsskModel,
    label: string,
    members: readonly NodeLike[],
    props: { id?: string; parent?: GroupLike; collapsed?: boolean } = {}
  ) {
    this.id = scope.addGroup(label, members, props).id;
  }
}

/**
 * What flows (FR-TYP-001, ADR 0015): Odum's Code. A UCUM unit for energy, a
 * material or information; an ISO 4217 currency or ISO 24165 token for money.
 *
 *   new ener.Carrier(m, 'aud', { currency: 'AUD' });
 *   new ener.Carrier(m, 'electricity', { unit: 'kW.h' });
 */
export class Carrier {
  readonly id: string;

  constructor(scope: GsskModel, id: string, props: CarrierInput = {}) {
    this.id = scope.addCarrier(id, props).id;
  }
}

export interface TransactionProps {
  /** The money flow that pays for this one, or the flow this money pays for. */
  counter?: Flow | string;
  /** COICOP 2018 code: the household budget account. */
  purpose?: string;
  tags?: string[];
  /**
   * Billed, not paid as you go (issue #79): every `period` of model time from
   * `first`, paid `terms` later, at the seller's tariff (or `tariff`).
   */
  billing?: { period: number; first: number; terms?: number; tariff?: Tariff | string };
}

export interface TariffProps {
  id?: string;
  /** The symbol or group whose tariff it is: billed transactions it sells in inherit it. */
  seller?: NodeLike | string;
  /** Price per unit, or blocks: `[{ up_to: 10, price: 2 }, { price: 4 }]`. */
  usage: number | { up_to?: number; price: number }[];
  /** A fixed charge per `fixedPer` (default per day, `d`). */
  fixed?: number;
  fixedPer?: string;
  currency?: string;
  /** New prices from later model times. */
  changes?: { from: number; usage: number | { up_to?: number; price: number }[]; fixed?: number }[];
  source?: string;
  /** Synthetic example prices, not a real tariff. */
  example?: boolean;
}

export interface BillProps {
  id?: string;
  /** Its billing date, in model time. */
  at: number;
  amount: number;
  /** What the meter says was used over the period. */
  usage?: number;
  source?: string;
}

/**
 * A bill actually received (issue #80), for a billed transaction's money flow:
 * the Bills view compares it with the forecast, and its meter reading is fitted.
 *
 *   new ener.Bill(m, waterBill, { at: 3, amount: 160.01, usage: 44.1 });
 */
export class Bill {
  readonly id: string;

  constructor(scope: GsskModel, flow: Flow | string, props: BillProps) {
    this.id = scope.addBill({
      ...(props.id !== undefined ? { id: props.id } : {}),
      flow: typeof flow === 'string' ? flow : flow.id,
      at: props.at,
      amount: props.amount,
      ...(props.usage !== undefined ? { usage: props.usage } : {}),
      ...(props.source !== undefined ? { source: props.source } : {}),
    }).id;
  }
}

const blocks = (u: TariffProps['usage']) => (typeof u === 'number' ? [{ price: u }] : u);

/**
 * A seller's tariff (issue #79): what a billed transaction is charged.
 *
 *   new ener.Tariff(m, 'Water tariff', { seller: retailer, usage: 3.2, fixed: 0.6, currency: 'AUD' });
 */
export class Tariff {
  readonly id: string;

  constructor(scope: GsskModel, label: string, props: TariffProps) {
    const seller = typeof props.seller === 'string' ? props.seller : props.seller?.id;
    this.id = scope.addTariff({
      ...(props.id !== undefined ? { id: props.id } : {}),
      label,
      ...(seller !== undefined ? { seller } : {}),
      ...(props.currency !== undefined ? { currency: props.currency } : {}),
      usage: blocks(props.usage),
      ...(props.fixed !== undefined ? { fixed: props.fixed } : {}),
      ...(props.fixedPer !== undefined ? { fixed_per: props.fixedPer } : {}),
      ...(props.changes?.length
        ? {
            changes: props.changes.map((c) => ({
              from: c.from,
              usage: blocks(c.usage),
              ...(c.fixed !== undefined ? { fixed: c.fixed } : {}),
            })),
          }
        : {}),
      ...(props.source !== undefined ? { source: props.source } : {}),
      ...(props.example ? { example: true } : {}),
    }).id;
  }
}

/**
 * Odum's transaction (FR-TRX-001): money flows against what it buys. Mark a
 * flow and name its `counter`; without one, the checks say it is missing.
 *
 *   const power = new ener.Flow(m, grid, home, ener.constant(300), { carrier: 'electricity' });
 *   const bill = new ener.Flow(m, bank, retailer, ener.constant(96), { carrier: 'aud' });
 *   new ener.Transaction(m, power, { counter: bill, purpose: '04' });
 */
export class Transaction {
  readonly flow: string;

  constructor(scope: GsskModel, flow: Flow | string, props: TransactionProps = {}) {
    const mark: TransactionMark = {
      ...(props.purpose !== undefined ? { purpose: props.purpose } : {}),
      ...(props.tags?.length ? { tags: [...props.tags] } : {}),
      ...(props.billing
        ? {
            billing: {
              period: props.billing.period,
              first: props.billing.first,
              ...(props.billing.terms !== undefined ? { terms: props.billing.terms } : {}),
              ...(props.billing.tariff !== undefined
                ? {
                    tariff:
                      typeof props.billing.tariff === 'string'
                        ? props.billing.tariff
                        : props.billing.tariff.id,
                  }
                : {}),
            },
          }
        : {}),
    };
    scope.markTransaction(flow, mark, props.counter);
    this.flow = typeof flow === 'string' ? flow : flow.id;
  }
}

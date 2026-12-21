/**
 * The model document (SPEC §5). A studio model IS a GSSK model (ADR 0003):
 * `nodes`, `edges`, `config` and `metadata` are what the kernel reads, node
 * `type` is the kernel's own type, and everything only the editor needs lives
 * where the kernel ignores it — `visual` on nodes and edges, and the
 * underscore-prefixed `_diagram` block at the root.
 */

/** Kernel node types the palette offers, one per Odum symbol (SPEC §5.2). */
export const NODE_TYPES = [
  'source',
  'storage',
  'sink',
  'constant',
  'producer',
  'consumer',
  'interaction',
  'exchange',
  'switch',
  'gain',
  'loop_limited',
  'misc_box',
] as const;
export type NodeType = (typeof NODE_TYPES)[number];

export const EDGE_LOGICS = [
  'linear',
  'constant',
  'interaction',
  'limit',
  'threshold',
  'ratio',
  'reversible',
  'subtract',
] as const;
export type EdgeLogic = (typeof EDGE_LOGICS)[number];

export const METHODS = ['auto', 'euler', 'rk4', 'expm'] as const;
export type Method = (typeof METHODS)[number];

/** Forcing waveforms the kernel evaluates (FR-FRC-001); one vocabulary for nodes and edges. */
export const WAVEFORMS = [
  'step',
  'impulse',
  'ramp',
  'exponential',
  'sine',
  'square',
  'sawtooth',
  'jitter',
  'table',
] as const;
export type Waveform = (typeof WAVEFORMS)[number];

/**
 * A forcing function, in the kernel's own schema (`$defs/Forcing`). On a
 * source or constant it drives the held value; on an edge it drives the rate k.
 */
export interface Forcing {
  waveform: Waveform;
  t_on?: number;
  v0?: number;
  v1?: number;
  area?: number;
  slope?: number;
  rate?: number;
  period?: number;
  phase?: number;
  duty?: number;
  mean?: number;
  amplitude?: number;
  min?: number;
  max?: number;
  times?: number[];
  values?: number[];
  interpolation?: 'linear' | 'step';
  extrapolation?: 'hold' | 'cycle';
}

export interface Point {
  x: number;
  y: number;
}

export interface NodeVisual {
  x: number;
  y: number;
  label?: string;
  /** Reference level for the storage fill gauge (0–100 %). */
  capacity?: number;
  /**
   * A goal level for a storage (issue #84): drawn as a line on the tank; an
   * unbounded storage's fill then shows progress toward it. Display only.
   */
  goal?: number;
  /** Drawn size, 1 as drawn by default (FR-EDIT-013). */
  scale?: number;
  /** Turned clockwise, in degrees (FR-EDIT-013). */
  rotation?: number;
  /**
   * What it is drawn as in the icon view (FR-EDIT-014): `builtin:<name>`, or
   * the id of one of the model's own icons. Unset: its symbol type's default.
   */
  icon?: string;
  /**
   * The colour its level is filled with, or a source's background, `#rrggbb`.
   * Unset: the theme's light gray for a level, no background for a source.
   */
  fill?: string;
}

/**
 * Who set an input value (NFR-HON-002, ADR 0016): the assistant (an
 * assumption), a person, or calibration against observations.
 */
export interface Provenance {
  /**
   * `data`: read from a data source (#52); `example`: a synthetic example
   * pattern, not a measurement (#71). Both name where from in `source`.
   */
  by: 'assistant' | 'user' | 'calibration' | 'data' | 'example';
  /** ISO 8601 time it was set. */
  at: string;
  /** For the assistant: which provider and model, and why it chose the value. */
  provider?: string;
  model?: string;
  why?: string;
  /** For data: the data source (a gauge, a ticker's exchange); for an example: what it is after. */
  source?: string;
  /** For data: the series read from the source (a site and variable, a ticker). */
  series?: string;
  /** For data: when it was retrieved, ISO 8601. */
  retrieved?: string;
  /** For data: the hash of the response the values came from. */
  hash?: string;
}

/** A picture of the model's own for the icon view (FR-EDIT-014): an image as a data URL. */
export interface Icon {
  id: string;
  label: string;
  /** `data:image/svg+xml;base64,…` or a PNG, JPEG, WebP or GIF; drawn as an image, never as markup. */
  href: string;
}

export interface ModelNode {
  id: string;
  type: NodeType;
  value: number;
  carrier?: string;
  params?: {
    k?: number;
    C?: number;
    threshold?: number;
    price?: number;
    price_node?: string;
    k_production?: number;
    k_respiration?: number;
    k_metabolism?: number;
  };
  /** Drives the held value over time (sources and constants only, FR-FRC-001). */
  forcing?: Forcing;
  /**
   * What a storage's capacity means (issue #84, ADR 0025): a hard cap, a
   * spill, or no ceiling. Unset: `visual.capacity` is a reference level only.
   */
  _capacity_kind?: 'hard' | 'spill' | 'unbounded';
  visual: NodeVisual;
}

export interface EdgeVisual {
  /** First Bézier control point, as an offset from the origin anchor. */
  ctrl1?: Point;
  /** Second Bézier control point, as an offset from the target anchor. */
  ctrl2?: Point;
  /** Odum's sensor: a small box on the flow that reads its rate J (FR-EDIT-010). */
  sensor?: boolean;
  /**
   * A transaction on this flow (FR-TRX-001): what it buys or sells is paid
   * for by the money flow named in `coupled_edge`.
   */
  transaction?: Transaction;
  /** This flow is one pathway of an interaction process (ADR 0018). */
  process?: ProcessPathway;
  /** Its currency or coin is the palette's default, not yet confirmed (issue #72). */
  money_default?: boolean;
  /** This flow is its origin's overflow: a spill storage's excess leaves by it (issue #84). */
  overflow?: boolean;
  /**
   * A hand-drawn bend for each control line into this flow's gate, by control
   * node: the curve's bend point as an offset from the gate. Diagram data only.
   */
  control_bends?: Record<string, Point>;
}

/** Which pathway of a process a flow is (ADR 0018). */
export interface ProcessPathway {
  id: string;
  /** product: input → target; heat: input → heat sink; use: a used-up control → heat sink. */
  role: 'product' | 'heat' | 'use';
  /** For a use pathway: the control it draws down. */
  control?: string;
}

/**
 * An interaction as Odum draws it (ADR 0018): a production process whose
 * flows all follow its production function. Diagram data: the kernel runs
 * the flows tagged with its id.
 */
export interface Process {
  id: string;
  label?: string;
  /** product: k·A·B…; divide: k·A/B (dilution); subtract: k·(A − B). */
  op: 'product' | 'divide' | 'subtract';
  /** Where the chevron is drawn. */
  x: number;
  y: number;
  /** The main input, from the left (most energy, lowest transformity). */
  input?: string;
  /** Where the product goes. */
  target?: string;
  /** Where its used energy goes. */
  sink?: string;
  /** The other inputs, from the right: each drawn down in proportion (used) or only read. */
  controls: ProcessControl[];
  /**
   * Each pathway's last rate (`product`, `heat`, `use:<control>`), so a
   * pathway the process drops while incomplete comes back with its k.
   */
  rates?: Record<string, number>;
}

/** One of a process's other inputs: drawn down (used) or only read. */
export interface ProcessControl {
  node: string;
  used: boolean;
  /** A hand-drawn bend for its line, as an offset from the chevron. */
  bend?: Point;
}

/** Odum's transaction: a marking on a flow, paid for by a counter-flow of money. */
export interface Transaction {
  /** COICOP 2018 code: the household budget account (ADR 0015). */
  purpose?: string;
  /** Free labels for filtering. */
  tags?: string[];
  /**
   * Billed, not paid as you go (issue #79, ADR 0032): what is used builds up an
   * amount owed at the seller's tariff, paid from the payer's money on billing
   * dates. Unset: pay as you go.
   */
  billing?: Billing;
}

/**
 * A bill actually received (issue #80): for a billed transaction's money flow,
 * issued at a model time, for an amount and (from the meter) a usage. Real
 * bills stay on the device (NFR-PRIV-002); examples are synthetic.
 */
export interface ActualBill {
  id: string;
  /** The money flow of the billed transaction it is for. */
  flow: string;
  /** Its billing date, in model time. */
  at: number;
  amount: number;
  /** What the meter says was used over the period, in the goods' unit. */
  usage?: number;
  /** Where it came from: typed, a CSV file's name, or `example`. */
  source?: string;
}

/** When a billed transaction is billed and paid (issue #79), in model time. */
export interface Billing {
  /** Model time between bills (3 for quarterly in months). */
  period: number;
  /** When the first bill is issued; later ones follow every period. */
  first: number;
  /** Model time from a bill to its payment (payment terms). Unset: paid as billed. */
  terms?: number;
  /** A tariff id that overrides the seller's (marked as an override in the inspector). */
  tariff?: string;
}

/**
 * One block of a usage price (issue #79): `price` per unit of what is bought,
 * for usage in a billing period up to `up_to` units (cumulative); the last
 * block has no `up_to`.
 */
export interface TariffBlock {
  up_to?: number;
  price: number;
}

/** A tariff's prices from a date (a price change, issue #79). */
export interface TariffChange {
  /** Model time the new prices apply from. */
  from: number;
  usage: TariffBlock[];
  /** Fixed charge per `fixed_per` (a supply charge). */
  fixed?: number;
}

/**
 * A tariff (issue #79, ADR 0032): what a seller charges, a model-level object
 * like a carrier. Attached to its seller (a symbol or a group); a billed
 * transaction inherits its seller's tariff. Editor-only: it reaches the
 * kernel only through the billed transactions it prices.
 */
export interface Tariff {
  id: string;
  label: string;
  /** The symbol or group whose tariff it is. */
  seller?: string;
  /** What its prices are in: an ISO 4217 code or a coin (issue #72). */
  currency?: string;
  /** Usage price blocks, per unit of what is bought. */
  usage: TariffBlock[];
  /** Fixed charge per `fixed_per` (a daily supply charge). */
  fixed?: number;
  /** A UCUM time code; unset: per day (`d`). */
  fixed_per?: string;
  /** Prices from later dates. */
  changes?: TariffChange[];
  /** Where the prices come from (NFR-HON-001). */
  source?: string;
  /** Synthetic prices for an example, not a real tariff (NFR-PRIV-002). */
  example?: boolean;
}

/** What a carrier measures (ADR 0015): SEEA's physical and monetary split, physical by SI dimension. */
export const CARRIER_KINDS = ['energy', 'material', 'information', 'monetary'] as const;
export type CarrierKind = (typeof CARRIER_KINDS)[number];

/**
 * A carrier: Odum's Code, the kernel's `carriers` entry (FR-TYP-001). The
 * kernel reads `id`, `unit` and `conserved`; the `_` fields are the studio's
 * until the kernel adopts them (K-9 KX-1, KX-2).
 */
export interface Carrier {
  id: string;
  /** UCUM code for a physical carrier (`kW.h`, `kL`, `kg`, `By`). */
  unit?: string;
  conserved?: boolean;
  _label?: string;
  /** Only when the unit cannot tell (a count such as `{subscription}`). */
  _kind?: CarrierKind;
  /** ISO 4217 alphabetic code, for fiat money. */
  _currency?: string;
  /** ISO 24165 Digital Token Identifier, for a crypto-asset. */
  _dti?: string;
  /** A crypto-asset's ticker (BTC, ETH), kept with or without its DTI (issue #72). */
  _coin?: string;
  /** Money whose currency or coin is not chosen yet (a legacy crypto carrier, issue #72). */
  _money?: MoneyKind;
}

/** Fiat money (an ISO 4217 currency) or a crypto-asset (a coin), issue #72, ADR 0021. */
export type MoneyKind = 'fiat' | 'crypto';

/**
 * An exchange rate (issue #72, ADR 0021): one `base` is worth `rate` of
 * `quote`, as of a date, from a named source (NFR-HON-001). With `series`
 * the rate follows model time, linearly between points and held at each end.
 */
export interface ExchangeRate {
  id: string;
  base: string;
  quote: string;
  rate: number;
  as_of?: string;
  source?: string;
  /** How the rate came in: typed by the person, imported from a CSV file, or from a data source. */
  how: 'typed' | 'csv' | 'data';
  series?: { times: number[]; rates: number[] };
}

export interface ModelEdge {
  id: string;
  origin: string;
  target: string;
  logic: EdgeLogic;
  carrier?: string;
  params: {
    k: number;
    control_node?: string;
    /**
     * Several controls, multiplied (the kernel's ADR 0008; Odum's three-input
     * interaction): interaction logic only, and never with control_node.
     */
    control_nodes?: string[];
    threshold?: number;
    numerator_node?: string;
  };
  /** Drives the rate k over time, overriding params.k (FR-FRC-001). */
  forcing?: Forcing;
  /** The paired counter-flow (kernel field): money one way, what it pays for the other. */
  coupled_edge?: string;
  visual?: EdgeVisual;
}

/**
 * A flow on the diagram with at least one end not on a symbol (FR-EDIT-017,
 * ADR 0019): placed from the palette's Flows, or a flow whose end was dragged
 * off its symbol. Diagram data, never sent to the kernel; once both ends are
 * on symbols it becomes a model edge under the same id.
 */
export interface LooseFlow {
  id: string;
  logic: EdgeLogic;
  carrier?: string;
  params: ModelEdge['params'];
  forcing?: Forcing;
  visual?: EdgeVisual;
  /** The symbol each end is on, if it is on one. */
  origin?: string;
  target?: string;
  /** Where each end lies when it is not on a symbol. */
  from: Point;
  to: Point;
}

export interface Boundary {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

/**
 * A zoom group (FR-GRP-001): symbols packed into one. Editor-only: the kernel
 * always runs every symbol inside, so packing never changes a result.
 */
export interface Group {
  id: string;
  label: string;
  /** Node ids directly in this group (not in a group inside it). */
  nodes: string[];
  /** The group this one is nested in. */
  parent?: string;
  /** Packed: drawn as one symbol, its flows across the edge combined. */
  collapsed: boolean;
}

export interface ModelConfig {
  t_start: number;
  t_end: number;
  dt: number;
  method: Method;
}

export interface ModelMetadata {
  schema_version: 4;
  name: string;
  description?: string;
  /**
   * What one unit of model time is, as a UCUM code (`d`, `h`, `a`): the
   * time in every rate (issue #62, FR-TYP-002). Never sent to the kernel,
   * which has no time unit, so it leaves the model hash unchanged.
   */
  _time_unit?: string;
}

/**
 * An observed series (FR-OBS-001): measurements to compare a run against,
 * kept with the model, never sent to the kernel.
 */
export interface ObservationSeries {
  id: string;
  /** The column heading it came from. */
  name: string;
  /** What it measures: a node id, `flow:<edge id>` for a sensed flow, or null if unmapped. */
  target: string | null;
  times: number[];
  values: number[];
  /** What the values are measured in, as a UCUM code or currency (issue #62). */
  unit?: string;
  /** The file it was imported from. */
  source?: string;
}

export interface StudioModel {
  metadata: ModelMetadata;
  config: ModelConfig;
  nodes: ModelNode[];
  edges: ModelEdge[];
  /** What flows (Odum's Code), with units and currencies (FR-TYP-001). */
  carriers?: Carrier[];
  /** Editor-only: diagram regions. The kernel ignores `_`-prefixed keys. */
  _diagram: {
    boundaries: Boundary[];
    groups?: Group[];
    icons?: Icon[];
    /** Interaction processes (ADR 0018). */
    processes?: Process[];
    /** Flows not yet connected at both ends (FR-EDIT-017, ADR 0019). */
    flows?: LooseFlow[];
  };
  /** Editor-only: observed data to fit runs against (M3). */
  _observations?: ObservationSeries[];
  /** Editor-only: the last Energese script applied, as provenance (ADR 0011). */
  _energese?: ScriptProvenance;
  /** Editor-only: who set each input, keyed `node:<id>:<field>` or `edge:<id>:<field>` (ADR 0016). */
  _provenance?: Record<string, Provenance>;
  /** Editor-only: exchange rates between currencies and coins (issue #72, ADR 0021). */
  _rates?: ExchangeRate[];
  /** Editor-only: financial and sustainability metrics computed after each run (issue #67). */
  _metrics?: MetricDefinition[];
  /** Editor-only: sellers' tariffs for billed transactions (issue #79, ADR 0032). */
  _tariffs?: Tariff[];
  /** Editor-only: bills actually received, to compare with forecasts (issue #80). */
  _bills?: ActualBill[];
}

/**
 * A metric the model defines (issue #67, FR-MET-001): which formula, which
 * run series it reads, and its parameters. Computed by app code after each
 * run (`src/metrics/evaluate.ts`), never by the kernel or an LLM.
 */
export interface MetricDefinition {
  id: string;
  /** A kind from `src/metrics/catalogue.ts`. */
  metric: string;
  label?: string;
  /** The series it reads: a node id, or `flow:<edge id>` for what a flow has moved. */
  target?: string;
  /** For alpha and beta: the benchmark series. */
  benchmark?: string;
  /** For emergy indices: the series whose totals over the run are R, N and F (sej). */
  emergy?: { renewable?: string; nonRenewable?: string; purchased?: string };
  /** Model time per period: cash flows and returns are taken once per period. */
  period: number;
  params?: Record<string, number>;
}

/**
 * A hand-written script that built the model (FR-SDK-007). It travels with the
 * model, never instead of it: `modelHash` is the run manifest's model hash of
 * what the script produced, so the studio can tell when the model has since
 * been edited and the script no longer describes it.
 */
export interface ScriptProvenance {
  source: string;
  modelHash: string;
}

export const DEFAULT_CONFIG: ModelConfig = { t_start: 0, t_end: 100, dt: 0.1, method: 'auto' };

export function emptyModel(name = 'Untitled model'): StudioModel {
  return {
    metadata: { schema_version: 4, name },
    config: { ...DEFAULT_CONFIG },
    nodes: [],
    edges: [],
    _diagram: { boundaries: [] },
  };
}

/** The nodes whose levels a flow reads as controls: its control_node, or its control_nodes. */
export function controlsOf(e: Pick<ModelEdge, 'params'>): string[] {
  return e.params.control_nodes ?? (e.params.control_node ? [e.params.control_node] : []);
}

/** Set a flow's controls: one as control_node, several as control_nodes, none as neither. */
export function setControls(e: ModelEdge, ids: readonly string[]): void {
  delete e.params.control_node;
  delete e.params.control_nodes;
  if (ids.length === 1) e.params.control_node = ids[0]!;
  else if (ids.length > 1) e.params.control_nodes = [...ids];
}

/** A deep copy; models are plain JSON. */
export function cloneModel(m: StudioModel): StudioModel {
  return structuredClone(m);
}

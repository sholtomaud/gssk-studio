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
   * `device`: streamed from a device (#103), named by `device`.
   */
  by: 'assistant' | 'user' | 'calibration' | 'data' | 'example' | 'device';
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
  /** For cited data (ADR 0017): the dataset, and the table within it. */
  dataset?: string;
  table?: string;
  /** For cited data: where it can be fetched or read. */
  url?: string;
  /** For cited data: the licence it is published under (CC BY 4.0). */
  licence?: string;
  /** For a published value: the reference it is taken from (author, year, figure or table). */
  cite?: string;
  /** For a device: the device record the values came from (#103). */
  device?: DeviceRef;
}

/**
 * What a device reading's provenance names (issue #103): the device, its
 * firmware, its sensor and the measurement method that turned the raw reading
 * into the value, as they were when the data was taken.
 */
export interface DeviceRef {
  id: string;
  name: string;
  firmware: string;
  firmwareHash?: string;
  sensor: string;
  quantity: string;
  unit: string;
  method: string;
  /** The method's transform: value = gain × reading + offset. */
  gain: number;
  offset: number;
  calibration?: string;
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
   * Transformity at the boundary (kernel field, Odum's position 4): emergy
   * per unit of what a source or constant supplies, in sej/J, sej/g or sej
   * per currency unit; 1 for sunlight. Set, it turns on the kernel's quality
   * accounting and the studio's emergy checks (issues #35, #76).
   */
  quality_input?: number;
  /**
   * How its emergy passes to its products (kernel field): divided by energy
   * (`partition`, a split) or whole to each (`replicate`, co-products).
   * Unset: the kernel's default, partition; the checks ask (issue #76).
   */
  output_mode?: BranchMode;
  /**
   * Where a source's transformity comes from (issue #35): its table, year and
   * baseline (NFR-HON-001). Editor-only; the kernel ignores `_` keys.
   */
  _quality_source?: string;
  /**
   * Which kind of emergy a source brings, for the indices (issue #35): R
   * renewable, N local non-renewable, F purchased.
   */
  _emergy_class?: EmergyClass;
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
  /** How it makes its product, and its declared balance (issue #75). */
  mechanism?: ProcessMechanism;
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
  /** The form of available energy it brings, for the interaction checks (issue #75). */
  _energy_form?: EnergyForm;
  /** Solid, liquid or gas (issue #75): a change of phase needs heat or radiation. */
  _phase?: Phase;
  /** Its chemical formula (`H2O`, `CO2`), for balances by species and element (issue #75). */
  _species?: string;
  /** What it does in a production process: brings energy, is made into the product, or steers. */
  _role?: CarrierRole;
}

/** Forms of available energy a carrier brings (issue #75, ADR 0049); `none` for inert matter. */
export const ENERGY_FORMS = [
  'radiant',
  'thermal',
  'chemical',
  'mechanical',
  'electrical',
  'none',
] as const;
export type EnergyForm = (typeof ENERGY_FORMS)[number];
export const PHASES = ['solid', 'liquid', 'gas'] as const;
export type Phase = (typeof PHASES)[number];
/** A donor brings available energy; an ingredient is made into the product; a control steers. */
export const CARRIER_ROLES = ['donor', 'ingredient', 'control'] as const;
export type CarrierRole = (typeof CARRIER_ROLES)[number];

/**
 * How a process makes its product (issue #75, ADR 0049): one class from a
 * closed list, each with preconditions the checks test against the carriers.
 */
export const MECHANISM_CLASSES = [
  'radiative',
  'heat',
  'chemical',
  'mechanical',
  'biological',
  'labour',
  'control',
] as const;
export type MechanismClass = (typeof MECHANISM_CLASSES)[number];

/**
 * A process's mechanism and its declared balance (issue #75): diagram data,
 * never sent to the kernel. Amounts are per the same period, in the
 * carriers' units; energy in one unit throughout.
 */
export interface ProcessMechanism {
  class: MechanismClass;
  /** Where the mechanism and its numbers come from. */
  citation?: string;
  /** The library entry it was taken from. */
  library?: string;
  /** A reaction by chemical formula and coefficient; it must balance by element. */
  reaction?: { reactants: Record<string, number>; products: Record<string, number> };
  /** Mass in and out by species: in = product + leftover + loss. */
  mass?: { in: Record<string, number>; out: Record<string, number> };
  /** Energy in = energy in the product + used energy to the heat sink. */
  energy?: { in: number; product: number; heat: number; unit?: string };
  /** A heat engine's hot and cold temperatures in kelvin, for its Carnot limit. */
  temperatures?: { hot: number; cold: number };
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
  /** Overrides its origin's `output_mode` for this flow (kernel field, issue #76). */
  output_mode?: BranchMode;
  visual?: EdgeVisual;
}

export const EMERGY_CLASSES = ['R', 'N', 'F'] as const;
export type EmergyClass = (typeof EMERGY_CLASSES)[number];

/** How emergy passes a branching (the kernel's output_mode): a split, or co-products. */
export const BRANCH_MODES = ['partition', 'replicate'] as const;
export type BranchMode = (typeof BRANCH_MODES)[number];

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
  /** Placed from a building block (ADR 0017): where it came from, so updates can be offered. */
  _block?: PlacedBlock;
  /** A placed block's interface: the symbols inside that flows from outside may reach. */
  ports?: BlockPort[];
}

/** What a placed building block remembers (ADR 0017). */
export interface PlacedBlock {
  id: string;
  version: string;
  /** SHA-256 of the block file's content, without its checks and review. */
  hash: string;
  /** Its declared trust level when it was placed. */
  trust?: TrustLevel;
  /** Its classification codes (SNA, ANZSIC, ISIC, GICS, CPC, COICOP). */
  codes?: BlockCodes;
  /** The references its structure and parameters come from. */
  references?: string[];
  /** Who its sources studied, for a block that models people (physiology). */
  population?: string;
  /**
   * Data columns that can calibrate it (issue #44): a column heading, and
   * what it observes inside (a node id, `flow:<edge>`) or drives
   * (`node:<id>:forcing`), with the placed ids.
   */
  measures?: { column: string; target: string; unit?: string; label?: string }[];
}

/** How far a block has earned trust (ADR 0017); each level includes the ones before it. */
export const TRUST_LEVELS = ['unchecked', 'structural', 'runs', 'fitted', 'reviewed'] as const;
export type TrustLevel = (typeof TRUST_LEVELS)[number];

/** A symbol inside a block that flows from outside may connect to, and what they carry. */
export interface BlockPort {
  node: string;
  label?: string;
  carrier?: string;
  direction: 'in' | 'out' | 'both';
}

/** Classification codes for a block, from the standards ADR 0015 uses (ADR 0017). */
export interface BlockCodes {
  /** SNA 2008 institutional sector, such as S.14 households. */
  sna?: string;
  /** ANZSIC 2006 industry. */
  anzsic?: string;
  /** ISIC Rev. 4 industry. */
  isic?: string;
  /** GICS sector, industry or sub-industry, for a listed company. */
  gics?: string;
  /** CPC products it trades. */
  cpc?: string[];
  /** COICOP 2018 household purposes. */
  coicop?: string[];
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
  /**
   * The model's own currency, ISO 4217 (ADR 0053): what new fiat flows carry
   * and results are reported in. Editor-only, so the model hash is unchanged.
   */
  _currency?: string;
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
  /** Each value's standard uncertainty, in `unit` (issue #100); fits may weight by it. */
  sigma?: number[];
  /** Each time's standard uncertainty, in model time (a stopwatch's reaction time). */
  timeSigma?: number[];
  /** The measurement method that turned raw readings into these values (issue #100, ADR 0041). */
  method?: MethodProvenance;
  /** The device it was streamed from (issue #103). */
  device?: DeviceRef;
}

/**
 * A repeatable experiment (issue #101, ADR 0042): a protocol (the worksheet)
 * and its repeats, each with its own observations and calibration. In the
 * capsule (#95) a repeat's observations are `data/repeat-<n>.csv` and its
 * calibration `calibrations/repeat-<n>.json`.
 */
export interface Experiment {
  /** The experiment format's version, for migrations. */
  schema: 1;
  /** The worksheet or protocol the repeats followed. */
  protocol?: string;
  /** What each repeat's calibration fits, so every repeat fits the same parameters. */
  fit: { params: string[]; holdoutFrom?: number };
  repeats: Repeat[];
}

export interface RepeatInfo {
  /** The date it was done, YYYY-MM-DD. */
  when: string;
  /** Who did it (optional; a first name or a class, never needed). */
  who?: string;
  /** A pseudonymous site label ("Household A", "Class 7B"): same site again is a repeat, another is a replication. */
  site?: string;
  /** A coarse region (a suburb or town), never an address (NFR-PRIV-002). */
  region?: string;
  equipment?: string;
  notes?: string;
}

export interface Repeat extends RepeatInfo {
  /** 1, 2, 3 … in the order they were added. */
  n: number;
  /** Its observations; each records its measurement method. */
  observations: ObservationSeries[];
  /** Its own calibration (ADR 0026), kept apart from the model's values. */
  calibration?: RepeatCalibration;
}

export interface RepeatCalibration {
  /** When it was calibrated (ISO 8601). */
  at: string;
  params: { key: string; label: string; before: number; after: number; se: number | null }[];
  /** NSE after calibration, averaged over the compared series, or null. */
  nse: number | null;
  runs: number;
  stop: string;
  holdoutFrom?: number;
}

/** A number with its UCUM unit. */
export interface Quantity {
  value: number;
  unit: string;
}

/**
 * How depth becomes volume: a straight-sided tank's cross-section, or a
 * depth-to-volume table for an odd shape (rising depths, linear between).
 */
export type TankGeometry =
  | { kind: 'prism'; area: Quantity }
  | { kind: 'table'; depthUnit: string; volumeUnit: string; depths: number[]; volumes: number[] };

/**
 * The method, its version and every constant an import used: enough to redo
 * the transform from the raw readings. Sensor calibration (raw → quantity)
 * lives here, never in the model's own calibration (ADR 0026).
 */
export interface MethodProvenance {
  id: string;
  version: number;
  constants: Record<string, Quantity>;
  geometry?: TankGeometry;
  /** The units the raw readings were entered in, by column. */
  units?: Record<string, string>;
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
  /** Editor-only: a repeatable experiment, its repeats and their calibrations (issue #101). */
  _experiment?: Experiment;
  /** Editor-only: the last Energese script applied, as provenance (ADR 0011). */
  _energese?: ScriptProvenance;
  /** Editor-only: who set each input, keyed `node:<id>:<field>` or `edge:<id>:<field>` (ADR 0016). */
  _provenance?: Record<string, Provenance>;
  /** Editor-only: exchange rates between currencies and coins (issue #72, ADR 0021). */
  _rates?: ExchangeRate[];
  /** Editor-only: when the model is good enough (#58, ADR 0037). */
  _acceptance?: AcceptanceCriterion[];
  /** Editor-only: financial and sustainability metrics computed after each run (issue #67). */
  _metrics?: MetricDefinition[];
  /** Editor-only: sellers' tariffs for billed transactions (issue #79, ADR 0032). */
  _tariffs?: Tariff[];
  /** Editor-only: bills actually received, to compare with forecasts (issue #80). */
  _bills?: ActualBill[];
  /** Editor-only: the paper or worksheet written about it in the Write pane (issue #96, ADR 0035). */
  _document?: ModelDocument;
  /** Editor-only: symbols bound to live data-source series (issue #52, ADR 0040). */
  _bindings?: DataBinding[];
  /** Editor-only: members' observations combined for a group (issue #54, ADR 0040). */
  _rollups?: Rollup[];
}

/** How members' series combine at each time (issue #54). */
export const ROLLUP_RULES = ['sum', 'mean', 'weighted', 'max', 'min'] as const;
export type RollupRule = (typeof ROLLUP_RULES)[number];

/**
 * A group's roll-up (issue #54): the observations of symbols inside it,
 * combined by a rule into one series for the macro level, and optionally
 * compared with a series published for the macro level itself. Only the
 * definition is kept; the combined series is computed when needed.
 */
export interface Rollup {
  id: string;
  group: string;
  rule: RollupRule;
  /** Observation ids, each of a symbol inside the group. */
  members: string[];
  /** For a weighted mean: each member's weight (an area, a Thiessen fraction). */
  weights?: Record<string, number>;
  /** An observation of the macro level to check the roll-up against. */
  aggregate?: string;
}

/** What a bound series does to its symbol (issue #52). */
export const BINDING_ROLES = ['observation', 'forcing', 'initial'] as const;
export type BindingRole = (typeof BINDING_ROLES)[number];

/** How a bound series' gaps are filled before use. */
export const GAP_FILLS = ['drop', 'hold', 'linear'] as const;
export type GapFill = (typeof GAP_FILLS)[number];

/**
 * A symbol bound to a data-source series (issue #52, ADR 0040). The model
 * keeps the binding, never the source's data: the values it set come from the
 * series cache or a new, approved fetch, so a model can be shared without data
 * (NFR-PRIV-002). The kernel never sees it.
 */
export interface DataBinding {
  id: string;
  /** A node id, or `flow:<edge id>` for an observed flow. */
  target: string;
  role: BindingRole;
  /** The data source's registry id, and the site and variable within it. */
  source: string;
  site: string;
  variable: string;
  /** Names shown in the inspector, as the source gave them. */
  siteName?: string;
  variableName?: string;
  /** The range fetched, epoch milliseconds UTC; `from` is the model's t_start. */
  from: number;
  to: number;
  step: 'raw' | 'hour' | 'day' | 'month';
  /** Transforms applied, in order: convert to `unit`, then scale, then offset; then fill gaps. */
  transform?: { unit?: string; scale?: number; offset?: number; fill?: GapFill };
  /** Who made it. */
  by?: 'user' | 'assistant';
  /** The last fetch whose values the model holds. */
  fetched?: { at: string; sha256: string; url: string; points: number; unit: string };
}

/** A document in standard LaTeX (ADR 0035): its `.tex` and its `.bib` files by name, without `.bib`. */
export interface ModelDocument {
  tex: string;
  bib?: Record<string, string>;
  /** The runs its figures and tables come from, by run id (issue #97). */
  runs?: Record<string, BoundRun>;
  /** Each bound run's levels figure as SVG, by run id; the studio draws its PNG. */
  figures?: Record<string, string>;
  /**
   * What latex-emulator keeps with a paper besides its text: comments, versions, tracked
   * changes (ADR 0055). Its own versioned JSON, kept as it is.
   */
  workspace?: string;
  /** The image files the author added, as base64, by the SHA-256 that `workspace` uses. */
  images?: Record<string, string>;
}

/** What goes with a paper's text (ADR 0055): not undone with it. */
export type PaperRecord = Pick<ModelDocument, 'bib' | 'workspace' | 'images'>;

/** What a document keeps of a run it cites: enough to trace it and to tell it is stale. */
export interface BoundRun {
  modelHash: string;
  method: string;
  t_start: number;
  t_end: number;
  dt: number;
  kernelVersion: string;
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

/** A fit statistic a criterion can test (FR-FIT-001; PBIAS in %, Moriasi et al. 2007). */
export type AcceptanceStatistic = 'nse' | 'kge' | 'r2' | 'rmse' | 'mae' | 'pbias' | 'abs-pbias';

/**
 * When a model is good enough (#58, ADR 0037), written down by the person as
 * part of the model. Only an active criterion counts: one the assistant
 * proposes stays inactive until the person approves it (NFR-HON-002).
 */
export type AcceptanceCriterion = {
  id: string;
  name: string;
  active: boolean;
  /** Who set it, and for a suggested default, the citation (`source`). */
  by: Provenance;
} & (
  | {
      /** A statistic on the observations before `holdoutFrom` (all, without one). */
      kind: 'fit';
      obsId: string;
      statistic: AcceptanceStatistic;
      op: '>=' | '<=';
      threshold: number;
      holdoutFrom?: number;
    }
  | {
      /** The same on the held-out observations, at or after `holdoutFrom`. */
      kind: 'validation';
      obsId: string;
      statistic: AcceptanceStatistic;
      op: '>=' | '<=';
      threshold: number;
      holdoutFrom: number;
    }
  | { kind: 'bounds'; target: string; min?: number; max?: number }
  | { kind: 'balance'; tolerance: number }
  | { kind: 'steady'; target: string; from: number; tolerance: number }
  | { kind: 'peak'; target: string; window: [number, number] }
  | { kind: 'period'; target: string; range: [number, number] }
  | { kind: 'parsimony'; maxParams: number }
  | { kind: 'identifiability'; maxCorrelation?: number; maxRelSe?: number }
);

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

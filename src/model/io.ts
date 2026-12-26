/**
 * Reading and writing model files (FR-IO-001..003). `parseModel` accepts a
 * GSSK Studio file, a plain GSSK kernel model, or a gssk-dia export, and
 * returns a normalised studio model plus notes on anything it changed or
 * dropped — an import never silently rewrites a model (ADR 0006).
 */
import { parseAcceptance } from './acceptance.ts';
import { parseBilling, parseTariffs } from './billing-io.ts';
import { parseBills } from './bills.ts';
import { parseMetrics } from '../metrics/evaluate.ts';
import { isNodeType } from './catalogue.ts';
import { parseDocument } from './document.ts';
import { parseForcing } from './forcing.ts';
import { tidyGroups } from './groups.ts';
import { tidyProcesses } from './processes.ts';
import { parseMechanism } from './interactions/check.ts';
import { isIconHref } from './icons.ts';
import { isFillColour } from './fill.ts';
import { isCapacityKind } from './capacity.ts';
import { isProvenanceBy } from './provenance.ts';
import { parseDeviceRef } from '../devices/record.ts';
import { uniqueId } from './ids.ts';
import { placedBlockOf } from './block-meta.ts';
import {
  controlsOf,
  type Point,
  BRANCH_MODES,
  type BranchMode,
  EMERGY_CLASSES,
  type EmergyClass,
  CARRIER_ROLES,
  type CarrierRole,
  ENERGY_FORMS,
  type EnergyForm,
  PHASES,
  type Phase,
  DEFAULT_CONFIG,
  EDGE_LOGICS,
  METHODS,
  type Boundary,
  CARRIER_KINDS,
  type Carrier,
  type CarrierKind,
  type Transaction,
  type ExchangeRate,
  type Group,
  type Icon,
  type LooseFlow,
  type Process,
  type ProcessPathway,
  type Provenance,
  type EdgeLogic,
  type Method,
  type ModelEdge,
  type ModelNode,
  type NodeType,
  type Experiment,
  type MethodProvenance,
  type Repeat,
  type RepeatCalibration,
  type RepeatInfo,
  type ObservationSeries,
  type Quantity,
  type TankGeometry,
  type StudioModel,
  type BindingRole,
  type DataBinding,
  type GapFill,
  BINDING_ROLES,
  ROLLUP_RULES,
  type Rollup,
  type RollupRule,
  GAP_FILLS,
} from './types.ts';
import { checkRegion, EXPERIMENT_SCHEMA } from '../measure/experiment.ts';

export const FILE_EXTENSION = '.gssk.json';

/** gssk-dia's visual-only type names, and the kernel type each one is. */
const LEGACY_TYPES: Record<string, NodeType> = {
  transaction: 'exchange',
  amplifier: 'gain',
  receiver: 'loop_limited',
  box: 'misc_box',
};

export class ModelFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ModelFormatError';
  }
}

export interface ParseResult {
  model: StudioModel;
  notes: string[];
}

type Json = Record<string, unknown>;

const isObj = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown): number | undefined =>
  typeof v === 'number' && Number.isFinite(v) ? v : undefined;
const isBranchMode = (v: unknown): v is BranchMode => BRANCH_MODES.includes(v as BranchMode);
const str = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined);

/** A list of finite numbers as long as the values, or undefined. */
function numbers(v: unknown, n: number): number[] | undefined {
  if (!Array.isArray(v) || v.length !== n) return undefined;
  const out = v.map((x) => num(x));
  return out.every((x): x is number => x !== undefined && x >= 0) ? out : undefined;
}

function quantity(v: unknown): Quantity | undefined {
  if (!isObj(v) || num(v.value) === undefined || !str(v.unit)) return undefined;
  return { value: num(v.value)!, unit: str(v.unit)! };
}

function geometryOf(v: unknown): TankGeometry | undefined {
  if (!isObj(v)) return undefined;
  if (v.kind === 'prism') {
    const area = quantity(v.area);
    return area ? { kind: 'prism', area } : undefined;
  }
  if (v.kind === 'table' && str(v.depthUnit) && str(v.volumeUnit) && Array.isArray(v.depths)) {
    const depths = numbers(v.depths, v.depths.length);
    const volumes = numbers(v.volumes, v.depths.length);
    if (depths && volumes)
      return {
        kind: 'table',
        depthUnit: str(v.depthUnit)!,
        volumeUnit: str(v.volumeUnit)!,
        depths,
        volumes,
      };
  }
  return undefined;
}

/** A measurement method's provenance (issue #100), as written, or undefined if malformed. */
function methodOf(v: unknown): MethodProvenance | undefined {
  if (!isObj(v) || !str(v.id) || num(v.version) === undefined || !isObj(v.constants))
    return undefined;
  const constants: Record<string, Quantity> = {};
  for (const [k, q] of Object.entries(v.constants)) {
    const x = quantity(q);
    if (!x) return undefined;
    constants[k] = x;
  }
  const geometry = v.geometry === undefined ? undefined : geometryOf(v.geometry);
  if (v.geometry !== undefined && !geometry) return undefined;
  const units: Record<string, string> = {};
  if (isObj(v.units)) for (const [k, u] of Object.entries(v.units)) if (str(u)) units[k] = str(u)!;
  return {
    id: str(v.id)!,
    version: num(v.version)!,
    constants,
    ...(geometry ? { geometry } : {}),
    ...(Object.keys(units).length ? { units } : {}),
  };
}

/** An observed series' uncertainties and method, each kept only when well-formed. */
function observationUncertainty(
  ro: Json,
  n: number,
  notes: string[]
): Pick<ObservationSeries, 'sigma' | 'timeSigma' | 'method'> {
  const label = String(ro.name ?? ro.id);
  const out: Pick<ObservationSeries, 'sigma' | 'timeSigma' | 'method'> = {};
  for (const k of ['sigma', 'timeSigma'] as const) {
    if (ro[k] === undefined) continue;
    const xs = numbers(ro[k], n);
    if (xs) out[k] = xs;
    else notes.push(`Observations “${label}”: their uncertainties were malformed and left out.`);
  }
  if (ro.method !== undefined) {
    const m = methodOf(ro.method);
    if (m) out.method = m;
    else
      notes.push(`Observations “${label}”: their measurement method was malformed and left out.`);
  }
  return out;
}

/** Observed series as written, each checked; malformed ones are left out with a note. */
function observationsOf(
  list: unknown,
  known: ReadonlySet<string>,
  taken: Set<string>,
  notes: string[]
): ObservationSeries[] {
  const observations: ObservationSeries[] = [];
  for (const ro of Array.isArray(list) ? list : []) {
    if (!isObj(ro) || !Array.isArray(ro.times) || !Array.isArray(ro.values)) continue;
    const times = ro.times.map((t) => num(t) ?? NaN);
    const values = ro.values.map((v) => num(v) ?? NaN);
    if (times.length !== values.length || times.some((t) => Number.isNaN(t))) {
      notes.push(`Observations “${String(ro.name ?? ro.id)}” were malformed and left out.`);
      continue;
    }
    const id = str(ro.id) ?? uniqueId('obs', taken);
    const target = str(ro.target);
    observations.push({
      id,
      name: str(ro.name) ?? id,
      target: target && known.has(target) ? target : null,
      times,
      values,
      ...(str(ro.unit) ? { unit: str(ro.unit) } : {}),
      ...(str(ro.source) ? { source: str(ro.source) } : {}),
      ...(parseDeviceRef(ro.device) ? { device: parseDeviceRef(ro.device)! } : {}),
      ...observationUncertainty(ro, values.length, notes),
    });
  }
  return observations;
}

/**
 * Data-source bindings (issue #52, ADR 0040): kept as written when well formed
 * and their target exists; the values they set are elsewhere in the model.
 */
function bindingsOf(list: unknown, known: ReadonlySet<string>, notes: string[]): DataBinding[] {
  const out: DataBinding[] = [];
  for (const rb of Array.isArray(list) ? list : []) {
    const id = isObj(rb) ? str(rb.id) : undefined;
    const target = isObj(rb) ? str(rb.target) : undefined;
    const from = isObj(rb) ? num(rb.from) : undefined;
    const to = isObj(rb) ? num(rb.to) : undefined;
    if (
      !isObj(rb) ||
      !id ||
      !target ||
      !BINDING_ROLES.includes(rb.role as BindingRole) ||
      !str(rb.source) ||
      !str(rb.site) ||
      !str(rb.variable) ||
      from === undefined ||
      to === undefined ||
      !['raw', 'hour', 'day', 'month'].includes(rb.step as string)
    ) {
      notes.push(`A data binding${id ? ` “${id}”` : ''} was malformed and left out.`);
      continue;
    }
    if (!known.has(target)) {
      notes.push(`The data binding “${id}” names ${target}, which is not in the model; left out.`);
      continue;
    }
    const b: DataBinding = {
      id,
      target,
      role: rb.role as BindingRole,
      source: str(rb.source)!,
      site: str(rb.site)!,
      variable: str(rb.variable)!,
      from,
      to,
      step: rb.step as DataBinding['step'],
    };
    if (str(rb.siteName)) b.siteName = str(rb.siteName);
    if (str(rb.variableName)) b.variableName = str(rb.variableName);
    if (rb.by === 'user' || rb.by === 'assistant') b.by = rb.by;
    if (isObj(rb.transform)) {
      const t: NonNullable<DataBinding['transform']> = {};
      if (str(rb.transform.unit)) t.unit = str(rb.transform.unit);
      if (num(rb.transform.scale) !== undefined) t.scale = num(rb.transform.scale);
      if (num(rb.transform.offset) !== undefined) t.offset = num(rb.transform.offset);
      if (GAP_FILLS.includes(rb.transform.fill as GapFill)) t.fill = rb.transform.fill as GapFill;
      if (Object.keys(t).length) b.transform = t;
    }
    const f = rb.fetched;
    if (
      isObj(f) &&
      str(f.at) &&
      str(f.sha256) &&
      str(f.url) &&
      num(f.points) !== undefined &&
      str(f.unit)
    )
      b.fetched = {
        at: str(f.at)!,
        sha256: str(f.sha256)!,
        url: str(f.url)!,
        points: num(f.points)!,
        unit: str(f.unit)!,
      };
    out.push(b);
  }
  return out;
}

/**
 * Roll-ups (issue #54): kept when well formed, their group exists and their
 * members are observations in the model.
 */
function rollupsOf(
  list: unknown,
  groups: ReadonlySet<string>,
  observations: ReadonlySet<string>,
  notes: string[]
): Rollup[] {
  const out: Rollup[] = [];
  for (const rr of Array.isArray(list) ? list : []) {
    const id = isObj(rr) ? str(rr.id) : undefined;
    const group = isObj(rr) ? str(rr.group) : undefined;
    const members =
      isObj(rr) && Array.isArray(rr.members) ? rr.members.filter((x) => typeof x === 'string') : [];
    if (
      !isObj(rr) ||
      !id ||
      !group ||
      !ROLLUP_RULES.includes(rr.rule as RollupRule) ||
      !members.length
    ) {
      notes.push(`A roll-up${id ? ` “${id}”` : ''} was malformed and left out.`);
      continue;
    }
    if (!groups.has(group) || members.some((x) => !observations.has(x))) {
      notes.push(`The roll-up “${id}” names a group or observation not in the model; left out.`);
      continue;
    }
    const r: Rollup = { id, group, rule: rr.rule as RollupRule, members };
    if (isObj(rr.weights)) {
      const w: Record<string, number> = {};
      for (const [k, v] of Object.entries(rr.weights)) if (num(v) !== undefined) w[k] = num(v)!;
      if (Object.keys(w).length) r.weights = w;
    }
    if (str(rr.aggregate) && observations.has(str(rr.aggregate)!)) r.aggregate = str(rr.aggregate);
    out.push(r);
  }
  return out;
}

/**
 * A repeatable experiment (issue #101, ADR 0042). Schema 1 is the first; a
 * newer one is left out with a note rather than guessed at. A repeat whose
 * region looks like an address is left out (NFR-PRIV-002).
 */
function experimentOf(
  raw: unknown,
  known: ReadonlySet<string>,
  notes: string[]
): Experiment | undefined {
  if (raw === undefined) return undefined;
  if (!isObj(raw) || !Array.isArray(raw.repeats)) {
    notes.push('The experiment was malformed and left out.');
    return undefined;
  }
  const schema = num(raw.schema) ?? 1;
  if (schema > EXPERIMENT_SCHEMA) {
    notes.push(
      `The experiment was written by a newer studio (schema ${schema}) and was left out; open it there.`
    );
    return undefined;
  }
  const fit = isObj(raw.fit) ? raw.fit : {};
  const params = Array.isArray(fit.params)
    ? fit.params.flatMap((p) => (str(p) ? [p as string] : []))
    : [];
  const repeats: Repeat[] = [];
  for (const rr of raw.repeats) {
    const n = isObj(rr) ? num(rr.n) : undefined;
    if (!isObj(rr) || n === undefined || !str(rr.when)) {
      notes.push('A repeat of the experiment was malformed and left out.');
      continue;
    }
    const region = str(rr.region);
    const bad = region ? checkRegion(region) : null;
    if (bad) {
      notes.push(`Repeat ${n} was left out: its region looks like an address.`);
      continue;
    }
    const info: RepeatInfo = { when: str(rr.when)! };
    for (const k of ['who', 'site', 'region', 'equipment', 'notes'] as const)
      if (str(rr[k])) info[k] = str(rr[k])!;
    const cal = isObj(rr.calibration) ? rr.calibration : undefined;
    const calibration: RepeatCalibration | undefined =
      cal && str(cal.at) && Array.isArray(cal.params)
        ? {
            at: str(cal.at)!,
            params: cal.params.flatMap((p) =>
              isObj(p) && str(p.key) && num(p.after) !== undefined
                ? [
                    {
                      key: str(p.key)!,
                      label: str(p.label) ?? str(p.key)!,
                      before: num(p.before) ?? NaN,
                      after: num(p.after)!,
                      se: num(p.se) ?? null,
                    },
                  ]
                : []
            ),
            nse: num(cal.nse) ?? null,
            runs: num(cal.runs) ?? 0,
            stop: str(cal.stop) ?? '',
            ...(num(cal.holdoutFrom) !== undefined ? { holdoutFrom: num(cal.holdoutFrom)! } : {}),
          }
        : undefined;
    repeats.push({
      n,
      ...info,
      observations: observationsOf(rr.observations, known, new Set(), notes),
      ...(calibration ? { calibration } : {}),
    });
  }
  return {
    schema: EXPERIMENT_SCHEMA,
    ...(str(raw.protocol) ? { protocol: str(raw.protocol)! } : {}),
    fit: {
      params,
      ...(num(fit.holdoutFrom) !== undefined ? { holdoutFrom: num(fit.holdoutFrom)! } : {}),
    },
    repeats,
  };
}

export function parseModel(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    throw new ModelFormatError(`Not JSON: ${(e as Error).message}`);
  }
  return normaliseModel(raw);
}

export function normaliseModel(raw: unknown): ParseResult {
  if (!isObj(raw) || !Array.isArray(raw.nodes)) {
    throw new ModelFormatError('Not a model: there is no "nodes" list.');
  }
  const notes: string[] = [];
  const taken = new Set<string>();

  const meta = isObj(raw.metadata) ? raw.metadata : {};
  const name = str(meta.name) ?? str(raw.title) ?? 'Imported model';
  const description = str(meta.description);
  const timeUnit = str(meta._time_unit);
  const currency = str(meta._currency);

  const nodes: ModelNode[] = [];
  raw.nodes.forEach((rn: unknown, i: number) => {
    if (!isObj(rn)) throw new ModelFormatError(`Node ${i + 1} is not an object.`);
    const id = str(rn.id);
    if (!id) throw new ModelFormatError(`Node ${i + 1} has no id.`);
    let type = rn.type;
    if (typeof type === 'string' && LEGACY_TYPES[type]) {
      notes.push(`“${id}”: gssk-dia type “${type}” is the kernel's “${LEGACY_TYPES[type]}”.`);
      type = LEGACY_TYPES[type];
    }
    if (!isNodeType(type)) {
      throw new ModelFormatError(
        `Node “${id}” has a type the studio does not draw: ${String(type)}.`
      );
    }
    const v = isObj(rn.visual) ? rn.visual : {};
    const x = num(v.x);
    const y = num(v.y);
    const node: ModelNode = {
      id,
      type,
      value: num(rn.value) ?? 0,
      visual: {
        // Unplaced nodes go on a grid, left to right, so nothing overlaps.
        x: x ?? 120 + (i % 5) * 180,
        y: y ?? 120 + Math.floor(i / 5) * 160,
        label: str(v.label) ?? str(rn.label) ?? id,
      },
    };
    const cap = num(v.capacity);
    if (cap !== undefined) node.visual.capacity = cap;
    const goal = num(v.goal);
    if (goal !== undefined) node.visual.goal = goal;
    if (isCapacityKind(rn._capacity_kind)) node._capacity_kind = rn._capacity_kind;
    const scale = num(v.scale);
    if (scale !== undefined && scale > 0 && scale !== 1) node.visual.scale = scale;
    const rotation = num(v.rotation);
    if (rotation !== undefined && rotation % 360 !== 0) node.visual.rotation = rotation;
    const icon = str(v.icon);
    if (icon) node.visual.icon = icon;
    if (isFillColour(v.fill)) node.visual.fill = v.fill.toLowerCase();
    if (x === undefined || y === undefined)
      notes.push(`“${id}” had no position; placed on a grid.`);
    const carrier = str(rn.carrier);
    if (carrier) node.carrier = carrier;
    if (isObj(rn.params)) {
      const p: NonNullable<ModelNode['params']> = {};
      for (const k of [
        'k',
        'C',
        'threshold',
        'price',
        'k_production',
        'k_respiration',
        'k_metabolism',
      ] as const) {
        const n = num(rn.params[k]);
        if (n !== undefined) p[k] = n;
      }
      const pn = str(rn.params.price_node);
      if (pn) p.price_node = pn;
      if (Object.keys(p).length) node.params = p;
    }
    const quality = num(rn.quality_input);
    if (quality !== undefined && quality >= 0) node.quality_input = quality;
    else if (rn.quality_input !== undefined)
      notes.push(`“${id}”: its transformity (quality_input) is not a number ≥ 0 and was left out.`);
    if (isBranchMode(rn.output_mode)) node.output_mode = rn.output_mode;
    const qsource = str(rn._quality_source);
    if (qsource) node._quality_source = qsource;
    if (EMERGY_CLASSES.includes(rn._emergy_class as EmergyClass))
      node._emergy_class = rn._emergy_class as EmergyClass;
    const nf = parseForcing(rn.forcing);
    if (nf) node.forcing = nf;
    else if (rn.forcing !== undefined)
      notes.push(`“${id}”: its forcing was not understood and was left out.`);
    if (rn.dataType !== undefined) {
      notes.push(
        `“${id}”: its data-stream mapping (dataType ${String(rn.dataType)}) is not kept; import observations as CSV with a column named “${id}” to compare them.`
      );
    }
    taken.add(id);
    nodes.push(node);
  });

  const edges: ModelEdge[] = [];
  const rawEdges = Array.isArray(raw.edges) ? raw.edges : [];
  rawEdges.forEach((re: unknown, i: number) => {
    if (!isObj(re)) throw new ModelFormatError(`Flow ${i + 1} is not an object.`);
    const origin = str(re.origin);
    const target = str(re.target);
    if (!origin || !target)
      throw new ModelFormatError(`Flow ${i + 1} needs an origin and a target.`);
    let id = str(re.id);
    if (!id || taken.has(id)) {
      const fresh = uniqueId(`${origin}_to_${target}`, taken);
      notes.push(
        id
          ? `Flow id “${id}” was used twice; renamed “${fresh}”.`
          : `Flow ${origin}→${target} had no id; named “${fresh}”.`
      );
      id = fresh;
    }
    taken.add(id);
    let logic: EdgeLogic = 'linear';
    if (EDGE_LOGICS.includes(re.logic as EdgeLogic)) logic = re.logic as EdgeLogic;
    else if (re.logic !== undefined)
      throw new ModelFormatError(`Flow “${id}” has an unknown logic: ${String(re.logic)}.`);
    const rp = isObj(re.params) ? re.params : {};
    let k = num(rp.k);
    if (k === undefined) {
      k = 1;
      notes.push(`Flow “${id}” had no rate k; set to 1.`);
    }
    const edge: ModelEdge = { id, origin, target, logic, params: { k } };
    const control = str(rp.control_node) ?? str(re.control_node);
    const controls = Array.isArray(rp.control_nodes)
      ? rp.control_nodes.filter((c): c is string => typeof c === 'string' && c.length > 0)
      : [];
    if (controls.length) {
      // The kernel refuses both; several controls win, as the more specific.
      if (control)
        notes.push(`Flow “${id}” named control_node and control_nodes; kept control_nodes.`);
      if (controls.length === 1) edge.params.control_node = controls[0]!;
      else edge.params.control_nodes = controls;
    } else if (control) edge.params.control_node = control;
    const threshold = num(rp.threshold);
    if (threshold !== undefined) edge.params.threshold = threshold;
    const numerator = str(rp.numerator_node);
    if (numerator) edge.params.numerator_node = numerator;
    const carrier = str(re.carrier);
    if (carrier) edge.carrier = carrier;
    const ef = parseForcing(re.forcing);
    if (ef) edge.forcing = ef;
    else if (re.forcing !== undefined)
      notes.push(`Flow “${id}”: its forcing was not understood and was left out.`);
    const coupled = str(re.coupled_edge);
    if (coupled) edge.coupled_edge = coupled;
    if (isBranchMode(re.output_mode)) edge.output_mode = re.output_mode;
    const v = isObj(re.visual) ? re.visual : {};
    const pt = (p: unknown) =>
      isObj(p) && num(p.x) !== undefined && num(p.y) !== undefined
        ? { x: p.x as number, y: p.y as number }
        : undefined;
    const c1 = pt(v.ctrl1);
    const c2 = pt(v.ctrl2);
    const sensor = v.sensor === true;
    const moneyDefault = v.money_default === true;
    const overflow = v.overflow === true;
    const transaction = parseTransaction(v.transaction);
    const rpw = isObj(v.process) ? v.process : undefined;
    const role = rpw?.role;
    const process: ProcessPathway | undefined =
      rpw && str(rpw.id) && (role === 'product' || role === 'heat' || role === 'use')
        ? { id: str(rpw.id)!, role, ...(str(rpw.control) ? { control: str(rpw.control) } : {}) }
        : undefined;
    // A control line's hand-drawn bend, kept only for a control the flow reads.
    const bends: Record<string, Point> = {};
    if (isObj(v.control_bends))
      for (const c of controlsOf(edge)) {
        const b = pt(v.control_bends[c]);
        if (b) bends[c] = b;
      }
    const hasBends = Object.keys(bends).length > 0;
    if (c1 || c2 || sensor || transaction || process || moneyDefault || overflow || hasBends) {
      edge.visual = {
        ...(c1 ? { ctrl1: c1 } : {}),
        ...(c2 ? { ctrl2: c2 } : {}),
        ...(sensor ? { sensor: true } : {}),
        ...(transaction ? { transaction } : {}),
        ...(process ? { process } : {}),
        ...(moneyDefault ? { money_default: true } : {}),
        ...(overflow ? { overflow: true } : {}),
        ...(hasBends ? { control_bends: bends } : {}),
      };
    }
    edges.push(edge);
  });

  const rc = isObj(raw.config) ? raw.config : {};
  let method: Method = DEFAULT_CONFIG.method;
  if (rc.method === 'incipient') {
    method = 'expm';
    notes.push("Method “incipient” is the kernel's deprecated alias of “expm”.");
  } else if (METHODS.includes(rc.method as Method)) method = rc.method as Method;
  const config = {
    t_start: num(rc.t_start) ?? DEFAULT_CONFIG.t_start,
    t_end: num(rc.t_end) ?? DEFAULT_CONFIG.t_end,
    dt: num(rc.dt) ?? DEFAULT_CONFIG.dt,
    method,
  };

  const diagram = isObj(raw._diagram) ? raw._diagram : {};
  const rawBoundaries = Array.isArray(diagram.boundaries)
    ? diagram.boundaries
    : Array.isArray(raw.boundaries)
      ? raw.boundaries
      : [];
  const boundaries: Boundary[] = [];
  for (const rb of rawBoundaries) {
    if (!isObj(rb)) continue;
    const [x, y, w, h] = [num(rb.x), num(rb.y), num(rb.w), num(rb.h)];
    if (x === undefined || y === undefined || w === undefined || h === undefined) continue;
    const id =
      str(rb.id) && !taken.has(rb.id as string) ? (rb.id as string) : uniqueId('boundary', taken);
    taken.add(id);
    boundaries.push({ id, x, y, w, h, label: str(rb.label) ?? '' });
  }

  // Zoom groups (FR-GRP-001): members must exist and sit in one group only.
  const groups: Group[] = [];
  const placed = new Set<string>();
  const nodeIds = new Set(nodes.map((n) => n.id));
  for (const rg of Array.isArray(diagram.groups) ? diagram.groups : []) {
    if (!isObj(rg) || !Array.isArray(rg.nodes)) continue;
    const id =
      str(rg.id) && !taken.has(rg.id as string) ? (rg.id as string) : uniqueId('group', taken);
    taken.add(id);
    const members = rg.nodes.filter(
      (n): n is string => typeof n === 'string' && nodeIds.has(n) && !placed.has(n)
    );
    for (const n of members) placed.add(n);
    groups.push({
      id,
      label: str(rg.label) ?? id,
      nodes: members,
      collapsed: rg.collapsed === true,
      ...(str(rg.parent) ? { parent: str(rg.parent) } : {}),
      ...placedBlockOf(rg, nodeIds),
    });
  }

  // The model's own icons (FR-EDIT-014): images as data URLs, nothing else.
  const icons: Icon[] = [];
  for (const ri of Array.isArray(diagram.icons) ? diagram.icons : []) {
    if (!isObj(ri)) continue;
    const href = str(ri.href);
    if (!href || !isIconHref(href)) {
      notes.push(
        `Icon “${String(ri.label ?? ri.id)}” was not an image this app draws and was left out.`
      );
      continue;
    }
    const id =
      str(ri.id) && !taken.has(ri.id as string) ? (ri.id as string) : uniqueId('icon', taken);
    taken.add(id);
    icons.push({ id, label: str(ri.label) ?? id, href });
  }

  // Interaction processes (ADR 0018): kept when they name a position; their ends are checked by tidyProcesses.
  const processes: Process[] = [];
  for (const rp of Array.isArray(diagram.processes) ? diagram.processes : []) {
    if (!isObj(rp)) continue;
    const x = num(rp.x);
    const y = num(rp.y);
    if (x === undefined || y === undefined) continue;
    const id =
      str(rp.id) && !taken.has(rp.id as string)
        ? (rp.id as string)
        : uniqueId('interaction', taken);
    taken.add(id);
    const op = rp.op === 'divide' || rp.op === 'subtract' ? rp.op : 'product';
    const controls = (Array.isArray(rp.controls) ? rp.controls : [])
      .filter(isObj)
      .filter((c) => !!str(c.node))
      .map((c) => {
        const b = isObj(c.bend) ? c.bend : undefined;
        const bend =
          b && num(b.x) !== undefined && num(b.y) !== undefined
            ? { x: b.x as number, y: b.y as number }
            : undefined;
        return { node: str(c.node)!, used: c.used === true, ...(bend ? { bend } : {}) };
      });
    processes.push({
      id,
      op,
      x,
      y,
      controls,
      ...(str(rp.label) ? { label: str(rp.label) } : {}),
      ...(str(rp.input) ? { input: str(rp.input) } : {}),
      ...(str(rp.target) ? { target: str(rp.target) } : {}),
      ...(str(rp.sink) ? { sink: str(rp.sink) } : {}),
      ...(parseMechanism(rp.mechanism) ? { mechanism: parseMechanism(rp.mechanism)! } : {}),
      ...(isObj(rp.rates)
        ? {
            rates: Object.fromEntries(
              Object.entries(rp.rates).filter(
                (kv): kv is [string, number] => typeof kv[1] === 'number' && Number.isFinite(kv[1])
              )
            ),
          }
        : {}),
    });
  }

  // Loose flows (FR-EDIT-017, ADR 0019): kept when both ends have a place; an end on a missing symbol comes off.
  const flows: LooseFlow[] = [];
  const point = (p: unknown) =>
    isObj(p) && num(p.x) !== undefined && num(p.y) !== undefined
      ? { x: p.x as number, y: p.y as number }
      : undefined;
  for (const rf of Array.isArray(diagram.flows) ? diagram.flows : []) {
    if (!isObj(rf)) continue;
    const from = point(rf.from);
    const to = point(rf.to);
    if (!from || !to) continue;
    const id =
      str(rf.id) && !taken.has(rf.id as string) ? (rf.id as string) : uniqueId('flow', taken);
    taken.add(id);
    const rp = isObj(rf.params) ? rf.params : {};
    const f: LooseFlow = {
      id,
      logic: EDGE_LOGICS.includes(rf.logic as EdgeLogic) ? (rf.logic as EdgeLogic) : 'linear',
      params: { k: num(rp.k) ?? 0.1 },
      from,
      to,
    };
    const control = str(rp.control_node);
    if (control) f.params.control_node = control;
    const threshold = num(rp.threshold);
    if (threshold !== undefined) f.params.threshold = threshold;
    if (str(rf.carrier)) f.carrier = str(rf.carrier);
    if (str(rf.origin) && nodeIds.has(rf.origin as string)) f.origin = rf.origin as string;
    if (str(rf.target) && nodeIds.has(rf.target as string)) f.target = rf.target as string;
    const ff = parseForcing(rf.forcing);
    if (ff) f.forcing = ff;
    if (isObj(rf.visual) && (rf.visual.sensor === true || rf.visual.money_default === true))
      f.visual = {
        ...(rf.visual.sensor === true ? { sensor: true } : {}),
        ...(rf.visual.money_default === true ? { money_default: true } : {}),
      };
    flows.push(f);
  }

  const known = new Set([...nodes.map((n) => n.id), ...edges.map((e) => `flow:${e.id}`)]);
  const observations = observationsOf(raw._observations, known, taken, notes);
  const experiment = experimentOf(raw._experiment, known, notes);

  // Who set each input (ADR 0016): kept as written, for inputs that exist.
  const provenance: Record<string, Provenance> = {};
  if (isObj(raw._provenance)) {
    for (const [k, rp] of Object.entries(raw._provenance)) {
      if (!isObj(rp) || !/^(node|edge):[^:]+:.+$/.test(k)) continue;
      const by = rp.by;
      const at = str(rp.at);
      if (!isProvenanceBy(by) || !at) continue;
      const mark: Provenance = { by, at };
      for (const f of [
        'provider',
        'model',
        'why',
        'source',
        'series',
        'retrieved',
        'hash',
        'dataset',
        'table',
        'url',
        'licence',
        'cite',
      ] as const)
        if (str(rp[f])) mark[f] = str(rp[f])!;
      const device = parseDeviceRef(rp.device);
      if (device) mark.device = device;
      provenance[k] = mark;
    }
  }

  const rs = isObj(raw._energese) ? raw._energese : {};
  const script = str(rs.source);
  const scriptHash = str(rs.modelHash);

  const carriers = parseCarriers(raw.carriers, notes);
  const rates = parseRates(raw._rates, notes);
  const acceptance = parseAcceptance(raw._acceptance, notes);
  const metrics = parseMetrics(raw._metrics, notes);
  const tariffs = parseTariffs(raw._tariffs, notes);
  const bills = parseBills(raw._bills, new Set(edges.map((e) => e.id)), notes);
  const document = parseDocument(raw._document);
  const bindings = bindingsOf(raw._bindings, known, notes);
  const rollups = rollupsOf(
    raw._rollups,
    new Set(groups.map((g) => g.id)),
    new Set(observations.map((o) => o.id)),
    notes
  );
  const model: StudioModel = {
    metadata: {
      schema_version: 4,
      name,
      ...(description ? { description } : {}),
      ...(timeUnit ? { _time_unit: timeUnit } : {}),
      ...(currency ? { _currency: currency } : {}),
    },
    config,
    nodes,
    edges,
    ...(carriers.length ? { carriers } : {}),
    _diagram: {
      boundaries,
      ...(groups.length ? { groups } : {}),
      ...(icons.length ? { icons } : {}),
      ...(processes.length ? { processes } : {}),
      ...(flows.length ? { flows } : {}),
    },
    ...(observations.length ? { _observations: observations } : {}),
    ...(experiment ? { _experiment: experiment } : {}),
    ...(script && scriptHash ? { _energese: { source: script, modelHash: scriptHash } } : {}),
    ...(Object.keys(provenance).length ? { _provenance: provenance } : {}),
    ...(rates.length ? { _rates: rates } : {}),
    ...(acceptance.length ? { _acceptance: acceptance } : {}),
    ...(metrics.length ? { _metrics: metrics } : {}),
    ...(tariffs.length ? { _tariffs: tariffs } : {}),
    ...(bills.length ? { _bills: bills } : {}),
    ...(document ? { _document: document } : {}),
    ...(bindings.length ? { _bindings: bindings } : {}),
    ...(rollups.length ? { _rollups: rollups } : {}),
  };
  tidyGroups(model);
  tidyProcesses(model);
  return { model, notes };
}

/** A transaction marking (FR-TRX-001): a purpose code and tags, both optional. */
function parseTransaction(raw: unknown): Transaction | undefined {
  if (raw === true) return {};
  if (!isObj(raw)) return undefined;
  const t: Transaction = {};
  const purpose = str(raw.purpose);
  if (purpose) t.purpose = purpose;
  if (Array.isArray(raw.tags)) {
    const tags = raw.tags.filter((x): x is string => typeof x === 'string' && x.trim() !== '');
    if (tags.length) t.tags = tags;
  }
  const billing = parseBilling(raw.billing);
  if (billing) t.billing = billing;
  return t;
}

/** The kernel's `carriers` list, with the studio's `_` fields (FR-TYP-001). */
function parseCarriers(raw: unknown, notes: string[]): Carrier[] {
  const out: Carrier[] = [];
  const seen = new Set<string>();
  for (const rc of Array.isArray(raw) ? raw : []) {
    const id = isObj(rc) ? str(rc.id) : undefined;
    if (!isObj(rc) || !id) continue;
    if (seen.has(id)) {
      notes.push(`Carrier “${id}” was listed twice; the second was left out.`);
      continue;
    }
    seen.add(id);
    const c: Carrier = { id };
    const unit = str(rc.unit);
    if (unit) c.unit = unit;
    if (typeof rc.conserved === 'boolean') c.conserved = rc.conserved;
    const label = str(rc._label);
    if (label) c._label = label;
    if (CARRIER_KINDS.includes(rc._kind as CarrierKind)) c._kind = rc._kind as CarrierKind;
    const currency = str(rc._currency);
    if (currency) c._currency = currency;
    const dti = str(rc._dti);
    if (dti) c._dti = dti;
    const coin = str(rc._coin);
    if (coin) c._coin = coin;
    if (rc._money === 'fiat' || rc._money === 'crypto') c._money = rc._money;
    // Physical description for the interaction checks (issue #75).
    if (ENERGY_FORMS.includes(rc._energy_form as EnergyForm))
      c._energy_form = rc._energy_form as EnergyForm;
    if (PHASES.includes(rc._phase as Phase)) c._phase = rc._phase as Phase;
    const species = str(rc._species);
    if (species) c._species = species;
    if (CARRIER_ROLES.includes(rc._role as CarrierRole)) c._role = rc._role as CarrierRole;
    // Crypto before issue #72 was a monetary count of tokens: now crypto with no coin chosen.
    if (!coin && !dti && c._kind === 'monetary' && c.unit === '{token}') {
      delete c.unit;
      delete c._kind;
      c._money = 'crypto';
      notes.push(
        `Carrier “${id}” is now crypto money with no coin chosen: choose one on its flows.`
      );
    }
    out.push(c);
  }
  return out;
}

/** Exchange rates (issue #72): kept when they name a pair and a positive rate. */
function parseRates(raw: unknown, notes: string[]): ExchangeRate[] {
  const out: ExchangeRate[] = [];
  const ids = new Set<string>();
  for (const rr of Array.isArray(raw) ? raw : []) {
    if (!isObj(rr)) continue;
    const base = str(rr.base);
    const quote = str(rr.quote);
    const rate = num(rr.rate);
    const id = str(rr.id);
    if (!id || ids.has(id) || !base || !quote || rate === undefined || !(rate > 0)) {
      notes.push(`An exchange rate${id ? ` “${id}”` : ''} was malformed and left out.`);
      continue;
    }
    ids.add(id);
    const how = rr.how === 'csv' || rr.how === 'data' ? rr.how : 'typed';
    const r: ExchangeRate = { id, base, quote, rate, how };
    if (str(rr.as_of)) r.as_of = str(rr.as_of);
    if (str(rr.source)) r.source = str(rr.source);
    const rs = isObj(rr.series) ? rr.series : undefined;
    if (rs && Array.isArray(rs.times) && Array.isArray(rs.rates)) {
      const times = rs.times.map((t) => num(t) ?? NaN);
      const values = rs.rates.map((t) => num(t) ?? NaN);
      if (
        times.length &&
        times.length === values.length &&
        ![...times, ...values].some((x) => Number.isNaN(x))
      )
        r.series = { times, rates: values };
      else notes.push(`Exchange rate “${id}”: its series was malformed and left out.`);
    }
    out.push(r);
  }
  return out;
}

/** The file contents for a model: pretty, stable, loadable by GSSK_Init as-is. */
export function serialiseModel(m: StudioModel): string {
  return `${JSON.stringify(m, null, 2)}\n`;
}

export function fileNameFor(m: StudioModel): string {
  const base =
    m.metadata.name
      .trim()
      .replace(/[^\w.-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'model';
  return `${base}${FILE_EXTENSION}`;
}

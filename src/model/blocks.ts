/**
 * Building blocks (M7b, ADR 0017): a packed group saved to a file that others
 * can place, check and trust. A block holds its symbols, flows, carriers and
 * icons; its ports, the symbols inside that flows from outside may reach,
 * each with a carrier; a source for each parameter; classification codes; and
 * tests, observation series it must reproduce within a stated fitness.
 *
 * Placing a block adds it as a packed group with fresh ids (copy semantics,
 * as FR-EDIT-011) that remembers where it came from (`_block`). It is not a
 * kernel archetype (ADR 0017): the kernel runs every symbol inside, as for
 * any group, so the studio can show and check them.
 */
import { parseCodes, parseMeasures, parsePorts, isTrustLevel } from './block-meta.ts';
import { centreOf, nodesIn, findGroup, groupsOf } from './groups.ts';
import { uniqueId } from './ids.ts';
import { normaliseModel, ModelFormatError } from './io.ts';
import { canonicalJson } from './kernel-json.ts';
import { inputsOf } from './provenance.ts';
import type { Issue } from './validate.ts';
import {
  TRUST_LEVELS,
  cloneModel,
  controlsOf,
  setControls,
  type BlockCodes,
  type BlockPort,
  type Carrier,
  type Forcing,
  type Group,
  type Icon,
  type ModelConfig,
  type ModelEdge,
  type ModelNode,
  type Point,
  type Process,
  type Provenance,
  type StudioModel,
  type TrustLevel,
} from './types.ts';

export const BLOCK_FORMAT = 'gssk-block';
export const BLOCK_FORMAT_VERSION = 1;
export const BLOCK_EXTENSION = '.gssk-block.json';

/** The goodness-of-fit statistics a test can state its fitness in (FR-FIT-001). */
export const FIT_STATS = ['rmse', 'mae', 'nse', 'kge', 'r2'] as const;
export type FitStat = (typeof FIT_STATS)[number];

/** A test's pass mark: the statistic at least `min`, or at most `max`. */
export interface BlockFitness {
  stat: FitStat;
  min?: number;
  max?: number;
}

/** An observed series a test compares a run against: a node id, or `flow:<edge id>`. */
export interface BlockObservation {
  target: string;
  times: number[];
  values: number[];
  unit?: string;
}

/**
 * A test (ADR 0017): run the block, with these settings, and reproduce each
 * observation series within the stated fitness.
 */
export interface BlockTest {
  id: string;
  label?: string;
  /** What it reproduces: a figure or table of a source, or a closed-form answer. */
  source?: string;
  /** Run settings for the test, over the block's own. */
  config?: Partial<ModelConfig>;
  /** Inputs set for the test, by input key (`node:<id>:value`, `edge:<id>:params.k`). */
  set?: Record<string, number>;
  /** Forcings set for the test, by node or flow (`node:<id>`, `edge:<id>`). */
  forcing?: Record<string, Forcing>;
  observations: BlockObservation[];
  fitness: BlockFitness;
}

/**
 * A column of measurements that can calibrate the block (issue #44): its
 * heading in a data export, what it observes inside, and its unit.
 */
export interface BlockMeasure {
  column: string;
  target: string;
  unit?: string;
  label?: string;
}

/** What the library's CI found, on which kernel. */
export interface BlockChecked {
  kernel: string;
  kernelSha256: string;
  trust: Exclude<TrustLevel, 'reviewed'>;
  at?: string;
}

/** A person's sign-off, in a merged review. */
export interface BlockReview {
  by: string;
  at: string;
  ref?: string;
}

export interface Block {
  format: typeof BLOCK_FORMAT;
  format_version: typeof BLOCK_FORMAT_VERSION;
  /** Its path in the library, such as `au/economy/households`. */
  id: string;
  version: string;
  name: string;
  description?: string;
  codes?: BlockCodes;
  /** The references its structure and parameters come from. */
  references?: string[];
  /** Who its sources studied: a block that models people says so, and claims no more. */
  population?: string;
  /** What one unit of model time is, as a UCUM code (FR-TYP-002). */
  time_unit?: string;
  config: ModelConfig;
  nodes: ModelNode[];
  edges: ModelEdge[];
  carriers?: Carrier[];
  icons?: Icon[];
  processes?: Process[];
  /** Groups inside the block; those with no parent sit directly in it. */
  groups?: Group[];
  ports: BlockPort[];
  /** Where each input comes from, keyed as `_provenance` is (ADR 0016). */
  provenance: Record<string, Provenance>;
  measures?: BlockMeasure[];
  tests?: BlockTest[];
  checked?: BlockChecked;
  review?: BlockReview;
}

/** What saving a group as a block needs beyond the group itself. */
export interface BlockMeta {
  id: string;
  version: string;
  name?: string;
  description?: string;
  codes?: BlockCodes;
  references?: string[];
  population?: string;
}

// ---- saving ----------------------------------------------------------------

const endsOf = (e: ModelEdge): string[] => [
  e.origin,
  e.target,
  ...controlsOf(e),
  ...(e.params.numerator_node ? [e.params.numerator_node] : []),
];

/**
 * A group as a block. A block must stand alone, so a flow inside that reads a
 * symbol outside (a control, a numerator, a price) is a problem, and the
 * group is not saved until it is fixed. Flows across the group's edge are
 * not part of the block: the symbols they reach become its ports.
 */
export function blockFromGroup(
  m: StudioModel,
  groupId: string,
  meta: BlockMeta
): { block: Block; problems: string[] } {
  const g = findGroup(m, groupId);
  const inside = new Set(g ? nodesIn(m, groupId) : []);
  const problems: string[] = [];
  const centre = centreOf(m, inside);
  const nodes = m.nodes
    .filter((n) => inside.has(n.id))
    .map((src) => {
      const n = structuredClone(src);
      n.visual.x -= centre.x;
      n.visual.y -= centre.y;
      const price = n.params?.price_node;
      if (price && !inside.has(price))
        problems.push(`“${n.id}” takes its price from “${price}”, which is outside the group.`);
      return n;
    });
  const edgeIds = new Set<string>();
  const edges: ModelEdge[] = [];
  for (const src of m.edges) {
    if (!inside.has(src.origin) || !inside.has(src.target)) continue;
    for (const r of endsOf(src))
      if (!inside.has(r))
        problems.push(`Flow “${src.id}” reads “${r}”, which is outside the group.`);
    const e = structuredClone(src);
    edges.push(e);
    edgeIds.add(e.id);
  }
  // A pairing goes with the block only when both flows are in it.
  for (const e of edges) if (e.coupled_edge && !edgeIds.has(e.coupled_edge)) delete e.coupled_edge;

  const ports: BlockPort[] = [];
  const declared = new Map((g?.ports ?? []).map((p) => [p.node, p]));
  for (const e of m.edges) {
    const into = inside.has(e.target) && !inside.has(e.origin);
    const outOf = inside.has(e.origin) && !inside.has(e.target);
    if (!into && !outOf) continue;
    const node = into ? e.target : e.origin;
    const n = m.nodes.find((x) => x.id === node);
    const carrier = e.carrier ?? n?.carrier;
    const dir = into ? 'in' : 'out';
    const p = ports.find((x) => x.node === node);
    if (p) {
      if (p.direction !== dir) p.direction = 'both';
      continue;
    }
    ports.push({
      node,
      ...(n?.visual.label ? { label: n.visual.label } : {}),
      ...(carrier ? { carrier } : {}),
      direction: dir,
    });
  }
  // Ports a placed block declared and nothing outside reaches yet stay its ports.
  for (const [node, p] of declared)
    if (inside.has(node) && !ports.some((x) => x.node === node)) ports.push({ ...p });
  ports.sort(
    (a, b) => nodes.findIndex((n) => n.id === a.node) - nodes.findIndex((n) => n.id === b.node)
  );

  const groups = groupsOf(m)
    .filter((x) => x.id !== groupId && nodesIn(m, x.id).every((n) => inside.has(n)))
    .filter((x) => isBelow(m, x, groupId))
    .map((x) => {
      const c = structuredClone(x);
      if (c.parent === groupId) delete c.parent;
      return c;
    });
  const processes = (m._diagram.processes ?? [])
    .filter((p) =>
      [p.input, p.target, p.sink, ...p.controls.map((c) => c.node)].every(
        (r) => r === undefined || inside.has(r)
      )
    )
    .filter((p) => p.input || p.target)
    .map((p) => ({ ...structuredClone(p), x: p.x - centre.x, y: p.y - centre.y }));

  const used = new Set([...nodes, ...edges].map((x) => x.carrier).filter(Boolean));
  for (const p of ports) if (p.carrier) used.add(p.carrier);
  const carriers = (m.carriers ?? []).filter((c) => used.has(c.id)).map((c) => ({ ...c }));
  const iconIds = new Set(nodes.map((n) => n.visual.icon));
  const icons = (m._diagram.icons ?? []).filter((i) => iconIds.has(i.id)).map((i) => ({ ...i }));

  const provenance: Record<string, Provenance> = {};
  for (const [k, p] of Object.entries(m._provenance ?? {})) {
    const [kind, id] = k.split(':');
    if ((kind === 'node' && inside.has(id!)) || (kind === 'edge' && edgeIds.has(id!)))
      provenance[k] = { ...p };
  }

  const observed = (m._observations ?? [])
    .filter((o) => {
      if (!o.target) return false;
      if (o.target.startsWith('flow:')) return edgeIds.has(o.target.slice(5));
      return inside.has(o.target);
    })
    .map((o) => ({
      target: o.target!,
      times: [...o.times],
      values: [...o.values],
      ...(o.unit ? { unit: o.unit } : {}),
    }));

  const block: Block = {
    format: BLOCK_FORMAT,
    format_version: BLOCK_FORMAT_VERSION,
    id: meta.id,
    version: meta.version,
    name: meta.name ?? g?.label ?? meta.id,
    ...(meta.description ? { description: meta.description } : {}),
    ...(meta.codes ? { codes: structuredClone(meta.codes) } : {}),
    ...(meta.references?.length ? { references: [...meta.references] } : {}),
    ...(meta.population ? { population: meta.population } : {}),
    ...(m.metadata._time_unit ? { time_unit: m.metadata._time_unit } : {}),
    config: { ...m.config },
    nodes,
    edges,
    ...(carriers.length ? { carriers } : {}),
    ...(icons.length ? { icons } : {}),
    ...(processes.length ? { processes } : {}),
    ...(groups.length ? { groups } : {}),
    ports,
    provenance,
    // "Better than the observed mean" (NSE ≥ 0) is the least a fitted block must show.
    ...(observed.length
      ? { tests: [{ id: 'observed', observations: observed, fitness: { stat: 'nse', min: 0 } }] }
      : {}),
  };
  return { block, problems: [...new Set(problems)] };
}

function isBelow(m: StudioModel, g: Group, ancestor: string): boolean {
  const seen = new Set<string>();
  let p = g.parent;
  while (p && !seen.has(p)) {
    if (p === ancestor) return true;
    seen.add(p);
    p = findGroup(m, p)?.parent;
  }
  return false;
}

// ---- the file --------------------------------------------------------------

/** The block's own content: everything but its checks and review, which are about it. */
function content(b: Block): Omit<Block, 'checked' | 'review'> {
  const { checked: _c, review: _r, ...rest } = b;
  return rest;
}

/** SHA-256 of the block's content as canonical JSON: what a placed block remembers. */
export async function blockHash(b: Block): Promise<string> {
  const bytes = new TextEncoder().encode(canonicalJson(content(b)));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (x) => x.toString(16).padStart(2, '0')).join('');
}

export function serialiseBlock(b: Block): string {
  return `${JSON.stringify(b, null, 2)}\n`;
}

export function blockFileName(b: Block): string {
  return `${b.id.split('/').filter(Boolean).pop() ?? 'block'}${BLOCK_EXTENSION}`;
}

/** The block as a model of its own: what its checks and tests run. */
export function blockModel(b: Block): StudioModel {
  return {
    metadata: {
      schema_version: 4,
      name: b.name,
      ...(b.time_unit ? { _time_unit: b.time_unit } : {}),
    },
    config: { ...b.config },
    nodes: structuredClone(b.nodes),
    edges: structuredClone(b.edges),
    ...(b.carriers ? { carriers: structuredClone(b.carriers) } : {}),
    _diagram: {
      boundaries: [],
      ...(b.groups ? { groups: structuredClone(b.groups) } : {}),
      ...(b.icons ? { icons: structuredClone(b.icons) } : {}),
      ...(b.processes ? { processes: structuredClone(b.processes) } : {}),
    },
    ...(Object.keys(b.provenance).length ? { _provenance: structuredClone(b.provenance) } : {}),
  };
}

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined);
const nums = (v: unknown): number[] | undefined =>
  Array.isArray(v) && v.every((x) => typeof x === 'number' && Number.isFinite(x))
    ? (v as number[])
    : undefined;

function parseTests(raw: unknown, notes: string[]): BlockTest[] {
  const out: BlockTest[] = [];
  for (const rt of Array.isArray(raw) ? raw : []) {
    if (!isObj(rt) || !str(rt.id) || !isObj(rt.fitness)) {
      notes.push('A test without an id or a fitness was left out.');
      continue;
    }
    const stat = rt.fitness.stat;
    if (!FIT_STATS.includes(stat as FitStat)) {
      notes.push(`Test “${String(rt.id)}”: unknown fitness statistic ${String(stat)}.`);
      continue;
    }
    const fitness: BlockFitness = { stat: stat as FitStat };
    if (typeof rt.fitness.min === 'number') fitness.min = rt.fitness.min;
    if (typeof rt.fitness.max === 'number') fitness.max = rt.fitness.max;
    const observations: BlockObservation[] = [];
    for (const ro of Array.isArray(rt.observations) ? rt.observations : []) {
      const times = isObj(ro) ? nums(ro.times) : undefined;
      const values = isObj(ro) ? nums(ro.values) : undefined;
      if (!isObj(ro) || !str(ro.target) || !times || !values || times.length !== values.length)
        continue;
      observations.push({
        target: str(ro.target)!,
        times: [...times],
        values: [...values],
        ...(str(ro.unit) ? { unit: str(ro.unit) } : {}),
      });
    }
    const t: BlockTest = { id: str(rt.id)!, observations, fitness };
    if (str(rt.label)) t.label = str(rt.label)!;
    if (str(rt.source)) t.source = str(rt.source)!;
    if (isObj(rt.config)) t.config = structuredClone(rt.config) as Partial<ModelConfig>;
    if (isObj(rt.set)) {
      const set: Record<string, number> = {};
      for (const [k, v] of Object.entries(rt.set)) if (typeof v === 'number') set[k] = v;
      t.set = set;
    }
    if (isObj(rt.forcing)) t.forcing = structuredClone(rt.forcing) as Record<string, Forcing>;
    out.push(t);
  }
  return out;
}

/**
 * Read a block file. Its symbols, flows and the rest go through the model
 * reader, so a block is held to the same rules as a model file.
 */
export function parseBlock(text: string): { block: Block; notes: string[] } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    throw new ModelFormatError(`Not JSON: ${(e as Error).message}`);
  }
  if (!isObj(raw) || raw.format !== BLOCK_FORMAT)
    throw new ModelFormatError(`Not a building block: its "format" is not "${BLOCK_FORMAT}".`);
  if (raw.format_version !== BLOCK_FORMAT_VERSION)
    throw new ModelFormatError(
      `This block file is format version ${String(raw.format_version)}; the studio reads version ${BLOCK_FORMAT_VERSION}.`
    );
  const id = str(raw.id);
  const version = str(raw.version);
  if (!id || !version) throw new ModelFormatError('A building block needs an id and a version.');
  const { model, notes } = normaliseModel({
    metadata: { schema_version: 4, name: str(raw.name) ?? id, _time_unit: raw.time_unit },
    config: raw.config,
    nodes: raw.nodes,
    edges: raw.edges,
    carriers: raw.carriers,
    _diagram: { boundaries: [], groups: raw.groups, icons: raw.icons, processes: raw.processes },
    _provenance: raw.provenance,
  });
  const nodeIds = new Set(model.nodes.map((n) => n.id));
  const block: Block = {
    format: BLOCK_FORMAT,
    format_version: BLOCK_FORMAT_VERSION,
    id,
    version,
    name: model.metadata.name,
    config: model.config,
    nodes: model.nodes,
    edges: model.edges,
    ports: parsePorts(raw.ports, nodeIds),
    provenance: model._provenance ?? {},
  };
  if (str(raw.description)) block.description = str(raw.description)!;
  const codes = parseCodes(raw.codes);
  if (codes) block.codes = codes;
  if (Array.isArray(raw.references)) {
    const refs = raw.references.filter((r): r is string => typeof r === 'string' && r !== '');
    if (refs.length) block.references = refs;
  }
  if (str(raw.population)) block.population = str(raw.population)!;
  if (model.metadata._time_unit) block.time_unit = model.metadata._time_unit;
  if (model.carriers?.length) block.carriers = model.carriers;
  if (model._diagram.icons?.length) block.icons = model._diagram.icons;
  if (model._diagram.processes?.length) block.processes = model._diagram.processes;
  if (model._diagram.groups?.length) block.groups = model._diagram.groups;
  const measures: BlockMeasure[] = parseMeasures(raw.measures);
  if (measures.length) block.measures = measures;
  const tests = parseTests(raw.tests, notes);
  if (tests.length) block.tests = tests;
  const rc = raw.checked;
  if (
    isObj(rc) &&
    str(rc.kernel) &&
    str(rc.kernelSha256) &&
    isTrustLevel(rc.trust) &&
    rc.trust !== 'reviewed'
  ) {
    block.checked = {
      kernel: str(rc.kernel)!,
      kernelSha256: str(rc.kernelSha256)!,
      trust: rc.trust,
    };
    if (str(rc.at)) block.checked.at = str(rc.at)!;
  }
  const rr = raw.review;
  if (isObj(rr) && str(rr.by) && str(rr.at)) {
    block.review = { by: str(rr.by)!, at: str(rr.at)! };
    if (str(rr.ref)) block.review.ref = str(rr.ref)!;
  }
  return { block, notes };
}

// ---- placing ---------------------------------------------------------------

function takenIds(m: StudioModel): Set<string> {
  return new Set([
    ...m.nodes.map((n) => n.id),
    ...m.edges.map((e) => e.id),
    ...m._diagram.boundaries.map((b) => b.id),
    ...groupsOf(m).map((g) => g.id),
    ...(m._diagram.processes ?? []).map((p) => p.id),
    ...(m._diagram.flows ?? []).map((f) => f.id),
  ]);
}

/**
 * Add a block to a model as a packed group around `at`, with fresh ids for
 * everything in it. A carrier the model already has under the same id and
 * the same definition is shared; one that differs comes in renamed.
 */
export function placeBlock(
  m: StudioModel,
  b: Block,
  at: Point,
  hash: string
): { model: StudioModel; groupId: string } {
  const next = cloneModel(m);
  const taken = takenIds(next);
  const fresh = (id: string) => {
    const out = uniqueId(id, taken);
    taken.add(out);
    return out;
  };
  const ids = new Map<string, string>();
  for (const n of b.nodes) ids.set(n.id, fresh(n.id));
  const edgeIds = new Map<string, string>();
  for (const e of b.edges) edgeIds.set(e.id, fresh(e.id));
  const groupIds = new Map<string, string>();
  for (const g of b.groups ?? []) groupIds.set(g.id, fresh(g.id));
  const processIds = new Map<string, string>();
  for (const p of b.processes ?? []) processIds.set(p.id, fresh(p.id));
  const node = (id: string) => ids.get(id) ?? id;

  // Carriers: shared when identical, renamed when the id means something else here.
  const carrierIds = new Map<string, string>();
  next.carriers ??= [];
  const carrierTaken = new Set(next.carriers.map((c) => c.id));
  for (const c of b.carriers ?? []) {
    const have = next.carriers.find((x) => x.id === c.id);
    if (have && canonicalJson(have) === canonicalJson(c)) continue;
    let id = c.id;
    if (have) {
      for (let i = 2; carrierTaken.has(id); i++) id = `${c.id}_${i}`;
      carrierIds.set(c.id, id);
    }
    carrierTaken.add(id);
    next.carriers.push({ ...c, id });
  }
  if (next.carriers.length === 0) delete next.carriers;
  const carrier = (c: string | undefined) =>
    c === undefined ? undefined : (carrierIds.get(c) ?? c);

  const iconIds = new Map<string, string>();
  for (const icon of b.icons ?? []) {
    next._diagram.icons ??= [];
    const have = next._diagram.icons.find((i) => i.id === icon.id);
    if (have && have.href === icon.href) continue;
    const id = have ? fresh(icon.id) : icon.id;
    taken.add(id);
    if (have) iconIds.set(icon.id, id);
    next._diagram.icons.push({ ...icon, id });
  }

  for (const src of b.nodes) {
    const n = structuredClone(src);
    n.id = node(src.id);
    n.visual.x += at.x;
    n.visual.y += at.y;
    const c = carrier(n.carrier);
    if (c) n.carrier = c;
    if (n.visual.icon && iconIds.has(n.visual.icon)) n.visual.icon = iconIds.get(n.visual.icon)!;
    if (n.params?.price_node) n.params.price_node = node(n.params.price_node);
    next.nodes.push(n);
  }
  for (const src of b.edges) {
    const e = structuredClone(src);
    e.id = edgeIds.get(src.id)!;
    e.origin = node(e.origin);
    e.target = node(e.target);
    const c = carrier(e.carrier);
    if (c) e.carrier = c;
    if (controlsOf(e).length) setControls(e, controlsOf(e).map(node));
    if (e.params.numerator_node) e.params.numerator_node = node(e.params.numerator_node);
    if (e.coupled_edge) {
      const p = edgeIds.get(e.coupled_edge);
      if (p) e.coupled_edge = p;
      else delete e.coupled_edge;
    }
    if (e.visual?.process) {
      e.visual.process.id = processIds.get(e.visual.process.id) ?? e.visual.process.id;
      if (e.visual.process.control) e.visual.process.control = node(e.visual.process.control);
    }
    if (e.visual?.control_bends)
      e.visual.control_bends = Object.fromEntries(
        Object.entries(e.visual.control_bends).map(([k, v]) => [node(k), v])
      );
    next.edges.push(e);
  }
  for (const src of b.processes ?? []) {
    const p = structuredClone(src);
    p.id = processIds.get(src.id)!;
    p.x += at.x;
    p.y += at.y;
    if (p.input) p.input = node(p.input);
    if (p.target) p.target = node(p.target);
    if (p.sink) p.sink = node(p.sink);
    for (const c of p.controls) c.node = node(c.node);
    if (p.rates)
      p.rates = Object.fromEntries(
        Object.entries(p.rates).map(([k, v]) => [
          k.startsWith('use:') ? `use:${node(k.slice(4))}` : k,
          v,
        ])
      );
    next._diagram.processes ??= [];
    next._diagram.processes.push(p);
  }

  /** A measure's target with the placed ids: `node`, `flow:<edge>` or `node:<id>:forcing`. */
  const measureTarget = (t: string) => {
    if (t.startsWith('flow:')) return `flow:${edgeIds.get(t.slice(5)) ?? t.slice(5)}`;
    const k = /^(node|edge):([^:]+):(.+)$/.exec(t);
    if (k) return `${k[1]}:${k[1] === 'node' ? node(k[2]!) : (edgeIds.get(k[2]!) ?? k[2])}:${k[3]}`;
    return node(t);
  };
  const groupId = fresh(b.name || 'block');
  const inSub = new Set((b.groups ?? []).flatMap((g) => g.nodes));
  next._diagram.groups ??= [];
  for (const src of b.groups ?? []) {
    const g = structuredClone(src);
    g.id = groupIds.get(src.id)!;
    g.nodes = g.nodes.map(node);
    g.parent = src.parent ? (groupIds.get(src.parent) ?? groupId) : groupId;
    if (g.ports) g.ports = g.ports.map((p) => ({ ...p, node: node(p.node) }));
    next._diagram.groups.push(g);
  }
  const ports = b.ports.map((p) => {
    const c = carrier(p.carrier);
    return { ...p, node: node(p.node), ...(c ? { carrier: c } : {}) };
  });
  next._diagram.groups.push({
    id: groupId,
    label: b.name,
    nodes: b.nodes.filter((n) => !inSub.has(n.id)).map((n) => node(n.id)),
    collapsed: true,
    _block: {
      id: b.id,
      version: b.version,
      hash,
      trust: trustOf(b),
      ...(b.codes ? { codes: structuredClone(b.codes) } : {}),
      ...(b.references ? { references: [...b.references] } : {}),
      ...(b.population ? { population: b.population } : {}),
      ...(b.measures?.length
        ? { measures: b.measures.map((x) => ({ ...x, target: measureTarget(x.target) })) }
        : {}),
    },
    ...(ports.length ? { ports } : {}),
  });

  for (const [k, p] of Object.entries(b.provenance)) {
    const [kind, id, ...field] = k.split(':');
    const to = kind === 'node' ? ids.get(id!) : edgeIds.get(id!);
    if (!to) continue;
    next._provenance ??= {};
    next._provenance[`${kind}:${to}:${field.join(':')}`] = { ...p };
  }
  return { model: next, groupId };
}

// ---- checks ----------------------------------------------------------------

/**
 * Connections to placed blocks (ADR 0017): a flow across a block's edge
 * should reach one of its ports, and carry the port's carrier. A wrong
 * carrier is an error that blocks fitting, as a unit error does (#62); a
 * flow to a symbol that is not a port is a warning, since it may be meant.
 */
export function portProblems(m: StudioModel): Issue[] {
  const issues: Issue[] = [];
  for (const g of groupsOf(m)) {
    if (!g._block) continue;
    const inside = new Set(nodesIn(m, g.id));
    const ports = new Map((g.ports ?? []).map((p) => [p.node, p]));
    for (const e of m.edges) {
      const into = inside.has(e.target) && !inside.has(e.origin);
      const outOf = inside.has(e.origin) && !inside.has(e.target);
      if (!into && !outOf) continue;
      const end = into ? e.target : e.origin;
      const p = ports.get(end);
      if (!p) {
        issues.push({
          severity: 'warning',
          code: 'block-not-port',
          message: `Flow “${e.id}” reaches “${end}” inside block “${g.label}”, which is not one of its ports.`,
          ref: { kind: 'edge', id: e.id },
        });
        continue;
      }
      const c = e.carrier ?? m.nodes.find((n) => n.id === (into ? e.origin : e.target))?.carrier;
      if (p.carrier && c && c !== p.carrier)
        issues.push({
          severity: 'error',
          code: 'block-port-carrier',
          message: `Flow “${e.id}” carries ${c} into port “${p.label ?? p.node}” of block “${g.label}”, which takes ${p.carrier}.`,
          ref: { kind: 'edge', id: e.id },
          blocks: 'fit',
        });
    }
  }
  return issues;
}

// ---- sources and trust -----------------------------------------------------

export type SourceClass = 'cited' | 'calibration' | 'assumption';

/**
 * What kind of source a mark is (ADR 0017): cited or measured data, calibration, or an
 * assumption (the assistant's, a person's, or a synthetic example's).
 */
export function sourceClass(p: Provenance): SourceClass {
  if (p.by === 'data' || p.by === 'device') return 'cited';
  if (p.by === 'calibration') return 'calibration';
  return 'assumption';
}

/** Inputs that need a source: all but a sink's starting level, which only counts from zero. */
function sourcedInputs(m: StudioModel): string[] {
  const sinks = new Set(m.nodes.filter((n) => n.type === 'sink').map((n) => n.id));
  return [...inputsOf(m).keys()].filter((k) => {
    const [kind, id, field] = k.split(':');
    return !(kind === 'node' && field === 'value' && sinks.has(id!));
  });
}

/** Inputs with no source: the library's CI fails a block that has any. */
export function unsourcedInputs(b: Block | StudioModel): string[] {
  const m = 'format' in b ? blockModel(b) : b;
  const marks = m._provenance ?? {};
  return sourcedInputs(m).filter((k) => !marks[k]);
}

export interface SourceCounts {
  cited: number;
  calibration: number;
  assumption: number;
  unsourced: number;
}

/** How much of a model rests on cited data, calibration or assumption: for each run's manifest. */
export function sourceCounts(m: StudioModel): SourceCounts {
  const out: SourceCounts = { cited: 0, calibration: 0, assumption: 0, unsourced: 0 };
  const marks = m._provenance ?? {};
  for (const k of sourcedInputs(m)) {
    const p = marks[k];
    if (p) out[sourceClass(p)]++;
    else out.unsourced++;
  }
  return out;
}

/**
 * A block's trust level as its file declares it. A review counts only on a
 * block whose checks reached `fitted`: signing off a block that was never
 * shown to reproduce anything would not make it trustworthy.
 */
export function trustOf(b: Pick<Block, 'checked' | 'review'>): TrustLevel {
  const checked = b.checked?.trust ?? 'unchecked';
  if (b.review && checked === 'fitted') return 'reviewed';
  return checked;
}

export function trustRank(t: TrustLevel): number {
  return TRUST_LEVELS.indexOf(t);
}

/** What each trust level means, for the inspector. */
export const TRUST_TEXT: Record<TrustLevel, string> = {
  unchecked: 'Not checked yet.',
  structural: 'Its checks pass.',
  runs: 'Its checks pass and it runs reproducibly.',
  fitted: 'It runs and reproduces its observations within its stated fitness.',
  reviewed: 'It reproduces its observations, and a person signed it off in a merged review.',
};

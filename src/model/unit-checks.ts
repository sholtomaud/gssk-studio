/**
 * Unit and dimension checks (issue #62, FR-TYP-002, ADR 0021). A model whose
 * units don't add up must not be calibrated or accepted: a fit can hide a
 * unit error by pushing a rate to an absurd value. These checks are errors
 * that block fitting (`blocks: 'fit'`) but not a plain run, so exploring
 * stays possible.
 *
 * What is checked, where the units are known:
 * - a flow's carrier against each end's, unless that end transforms it (an
 *   interaction, producer, consumer, box or exchange, an interaction-logic
 *   flow, a process pathway) or prices it;
 * - the flows summed into a storage that declares no carrier;
 * - a rate carrier (kW, L/s) against the run's time unit;
 * - an observation's unit against its target's.
 * Compatible units convert where the studio does the arithmetic (observations,
 * said in an info item); across a flow the kernel moves the number unchanged,
 * so units that differ only by scale are an error there (SPEC §17, K-11).
 */
import { findCarrier, unitOf } from './carriers.ts';
import { symbolFor } from './catalogue.ts';
import {
  addCodes,
  carrierUnit,
  conversionFactor,
  formatCodes,
  isOne,
  multiply,
  parseUnit,
  sameDim,
  TIME_UNITS,
  timeUnitOf,
  unitOrUndefined,
  type Codes,
  type Unit,
} from './units.ts';
import {
  controlsOf,
  type ModelEdge,
  type ModelNode,
  type NodeType,
  type ObservationSeries,
  type StudioModel,
} from './types.ts';
import type { Issue } from './validate.ts';

/** Symbols that turn what flows in into something else (ADR 0018). */
const TRANSFORMS: ReadonlySet<NodeType> = new Set([
  'producer',
  'consumer',
  'interaction',
  'misc_box',
  'exchange',
]);

const SECOND: Unit = { factor: 1, dim: { s: 1 } };

interface Measured {
  carrier: string;
  /** The code it is measured in: a UCUM unit, a currency or a DTI. */
  code: string;
  unit: Unit;
}

function measured(m: StudioModel, id: string | undefined): Measured | undefined {
  const c = findCarrier(m, id);
  const unit = carrierUnit(c);
  const code = c && unitOf(c);
  return c && unit && code ? { carrier: c.id, code, unit } : undefined;
}

/** Does this end of the flow convert what it carries (a transformation or a price)? */
function convertsAt(e: ModelEdge, end: ModelNode): boolean {
  return (
    e.logic === 'interaction' ||
    !!e.visual?.process ||
    TRANSFORMS.has(end.type) ||
    end.params?.price !== undefined ||
    end.params?.price_node !== undefined
  );
}

type Relation =
  | { kind: 'same' }
  | { kind: 'scale'; factor: number }
  | { kind: 'rate-no-time' }
  | { kind: 'rate-time'; factor: number; fix?: string }
  | { kind: 'different' };

/** How a flow's unit `q` relates to what a storage holds, `s`, given the run's time unit. */
function relate(q: Measured, s: Measured, time: Unit | undefined): Relation {
  if (q.carrier === s.carrier) return { kind: 'same' };
  const f = conversionFactor(q.unit, s.unit);
  if (f !== undefined) return isOne(f) ? { kind: 'same' } : { kind: 'scale', factor: f };
  // A rate (kW into kW.h): one run time unit of it must be one unit of the storage.
  if (sameDim(multiply(q.unit, SECOND).dim, s.unit.dim)) {
    if (!time) return { kind: 'rate-no-time' };
    const g = conversionFactor(multiply(q.unit, time), s.unit) ?? NaN;
    if (isOne(g)) return { kind: 'same' };
    const fix = TIME_UNITS.find((t) => {
      const u = unitOrUndefined(t.code);
      return u && isOne(conversionFactor(multiply(q.unit, u), s.unit) ?? NaN);
    })?.code;
    return { kind: 'rate-time', factor: g, ...(fix ? { fix } : {}) };
  }
  return { kind: 'different' };
}

const num = (x: number) => String(+x.toPrecision(6));
const label = (n: ModelNode) => n.visual.label ?? n.id;
const desc = (x: Measured) => (x.carrier === x.code ? `“${x.code}”` : `“${x.carrier}” (${x.code})`);

export function unitIssues(m: StudioModel): Issue[] {
  const issues: Issue[] = [];
  const err = (code: string, message: string, ref?: Issue['ref']) =>
    issues.push({ severity: 'error', code, message, blocks: 'fit', ...(ref ? { ref } : {}) });
  const warn = (code: string, message: string, ref?: Issue['ref']) =>
    issues.push({ severity: 'warning', code, message, ...(ref ? { ref } : {}) });
  const info = (code: string, message: string, ref?: Issue['ref']) =>
    issues.push({ severity: 'info', code, message, ...(ref ? { ref } : {}) });

  for (const c of m.carriers ?? []) {
    if (c._currency || c._dti || !c.unit) continue;
    const r = parseUnit(c.unit);
    if (!r.ok)
      warn('unit-unknown', `Carrier “${c.id}”: ${r.error}, so its units are not checked.`, {
        kind: 'config',
        id: `carrier:${c.id}`,
      });
  }

  const time = timeUnitOf(m);
  if (m.metadata._time_unit && !time)
    err('unit-time-unit', `The run's time unit “${m.metadata._time_unit}” is not a unit of time.`, {
      kind: 'config',
      id: 'config',
    });
  const nodes = new Map(m.nodes.map((n) => [n.id, n]));

  const report = (e: ModelEdge, q: Measured, end: ModelNode, s: Measured, into: boolean) => {
    const ref = { kind: 'edge' as const, id: e.id };
    const dir = into ? 'into' : 'out of';
    const r = relate(q, s, time);
    const where = `Flow “${e.id}” carries ${desc(q)} ${dir} “${label(end)}”, which holds ${desc(s)}`;
    if (r.kind === 'different')
      err(
        'unit-carrier',
        `${where}: they measure different things. Use one carrier on both, or convert it through a transformation (an interaction, producer or consumer) or a price.`,
        ref
      );
    else if (r.kind === 'scale')
      err(
        'unit-scale',
        `${where}: the same quantity, but 1 ${q.code} is ${num(r.factor)} ${s.code}. The kernel moves a flow's number unchanged, so give both the same unit.`,
        ref
      );
    else if (r.kind === 'rate-no-time')
      err(
        'unit-time-unset',
        `${where}: ${q.code} is a rate, so set the run's time unit (Run settings) to check it.`,
        ref
      );
    else if (r.kind === 'rate-time')
      err(
        'unit-time',
        `${where}: with the run in ${m.metadata._time_unit}, 1 ${q.code} over one step of time is ${num(r.factor)} ${s.code}, not 1. ${r.fix ? `Make the run's time unit ${r.fix}, or change the carrier's unit.` : `Change the carrier's unit or the run's time unit.`}`,
        ref
      );
  };

  for (const e of m.edges) {
    const origin = nodes.get(e.origin);
    const target = nodes.get(e.target);
    if (!origin || !target) continue;
    const q = measured(m, e.carrier);
    const ends = [
      { node: origin, into: false },
      { node: target, into: true },
    ].filter((x) => !convertsAt(e, x.node));
    if (q) {
      for (const x of ends) {
        const s = measured(m, x.node.carrier);
        if (s) report(e, q, x.node, s, x.into);
      }
    } else if (ends.length === 2) {
      // No carrier of its own: what leaves the origin arrives at the target.
      const a = measured(m, origin.carrier);
      const b = measured(m, target.carrier);
      if (a && b) report(e, a, target, b, true);
    }
  }

  // A storage with no carrier still sums its flows, so they need one dimension.
  for (const n of m.nodes) {
    if (!symbolFor(n.type).holdsState || TRANSFORMS.has(n.type) || measured(m, n.carrier)) continue;
    const terms: { e: ModelEdge; q: Measured }[] = [];
    for (const e of m.edges) {
      if (e.origin !== n.id && e.target !== n.id) continue;
      if (convertsAt(e, n)) continue;
      const q = measured(m, e.carrier);
      if (q) terms.push({ e, q });
    }
    const first = terms[0];
    const odd = first && terms.find((t) => relate(t.q, first.q, time).kind !== 'same');
    if (first && odd)
      err(
        'unit-sum',
        `“${label(n)}” sums flows in different units: ${desc(first.q)} on “${first.e.id}” and ${desc(odd.q)} on “${odd.e.id}”. Give “${label(n)}” a carrier, use one unit, or convert through a transformation.`,
        { kind: 'node', id: n.id }
      );
  }

  for (const o of m._observations ?? []) {
    if (!o.unit || !o.target) continue;
    const t = observationTarget(m, o.target);
    if (!t) continue;
    const parsed = obsUnit(o.unit);
    if (!parsed.ok) {
      warn(
        'unit-unknown',
        `Observations “${o.name}”: ${parsed.error}, so they are compared as they are.`,
        t.ref
      );
      continue;
    }
    const r = obsFactor(parsed.unit, t, time);
    if (r.kind === 'no-time')
      err(
        'unit-time-unset',
        `Observations “${o.name}” are a rate (${o.unit}): set the run's time unit (Run settings) to compare them with flow “${t.ref.id}”.`,
        t.ref
      );
    else if (r.kind === 'different')
      err(
        'unit-obs',
        `Observations “${o.name}” are in ${o.unit}, which cannot convert to ${t.what}'s ${t.code}${t.rate ? ` per ${m.metadata._time_unit}` : ''}.`,
        t.ref
      );
    else if (!isOne(r.factor))
      info(
        'unit-obs-convert',
        `Observations “${o.name}” are in ${o.unit} and ${t.what} is in ${t.code}${t.rate ? ` per ${m.metadata._time_unit}` : ''}: they are converted (×${num(r.factor)}) when compared.`,
        t.ref
      );
  }
  return issues;
}

interface ObsTarget {
  ref: { kind: 'node' | 'edge'; id: string };
  what: string;
  code: string;
  unit: Unit;
  /** A flow: its J is the carrier per run time unit. */
  rate: boolean;
}

function observationTarget(m: StudioModel, target: string): ObsTarget | undefined {
  if (target.startsWith('flow:')) {
    const e = m.edges.find((x) => x.id === target.slice(5));
    if (!e) return undefined;
    const o = m.nodes.find((n) => n.id === e.origin);
    const q =
      measured(m, e.carrier) ?? (o && !convertsAt(e, o) ? measured(m, o.carrier) : undefined);
    return q
      ? {
          ref: { kind: 'edge', id: e.id },
          what: `flow “${e.id}”`,
          code: q.code,
          unit: q.unit,
          rate: true,
        }
      : undefined;
  }
  const n = m.nodes.find((x) => x.id === target);
  const s = n && measured(m, n.carrier);
  return n && s
    ? {
        ref: { kind: 'node', id: n.id },
        what: `“${label(n)}”`,
        code: s.code,
        unit: s.unit,
        rate: false,
      }
    : undefined;
}

/** An observation's unit: UCUM, or a currency code standing for itself. */
function obsUnit(code: string): ReturnType<typeof parseUnit> {
  if (/^[A-Z]{3}$/.test(code.trim()))
    return { ok: true, unit: { factor: 1, dim: { [`¤${code.trim()}`]: 1 } } };
  return parseUnit(code);
}

function obsFactor(
  u: Unit,
  t: ObsTarget,
  time: Unit | undefined
): { kind: 'ok'; factor: number } | { kind: 'no-time' } | { kind: 'different' } {
  if (t.rate) {
    if (time) {
      const f = conversionFactor(u, multiply(t.unit, time, -1));
      if (f !== undefined) return { kind: 'ok', factor: f };
    } else if (sameDim(multiply(u, SECOND).dim, t.unit.dim)) return { kind: 'no-time' };
  }
  // A flow observed as the amount per run time unit, or a level in the storage's dimension.
  const f = conversionFactor(u, t.unit);
  return f === undefined ? { kind: 'different' } : { kind: 'ok', factor: f };
}

/**
 * The factor that brings an observation's values into its target's unit, or 1
 * when either unit is unknown or they do not convert (the checks say so).
 */
export function observationFactor(m: StudioModel, o: ObservationSeries): number {
  if (!o.unit || !o.target) return 1;
  const t = observationTarget(m, o.target);
  const p = obsUnit(o.unit);
  if (!t || !p.ok) return 1;
  const r = obsFactor(p.unit, t, timeUnitOf(m));
  return r.kind === 'ok' ? r.factor : 1;
}

/** The observations with their values in their targets' units, for comparing with a run. */
export function observationsInModelUnits(m: StudioModel): ObservationSeries[] {
  return (m._observations ?? []).map((o) => {
    const f = observationFactor(m, o);
    return isOne(f) ? o : { ...o, values: o.values.map((v) => v * f) };
  });
}

/**
 * The unit a flow's rate k has, inferred from what its term must produce
 * (issue #62): a linear outflow k·Q has 1/time; a constant flow has the
 * carrier per time; an interaction k·A·B has whatever makes k·A·B a flow.
 * Undefined when a unit it needs is unknown or the logic has no simple form.
 */
export function rateUnit(m: StudioModel, e: ModelEdge): string | undefined {
  const T = timeUnitOf(m) ? m.metadata._time_unit! : 'time';
  const node = (id: string) => m.nodes.find((n) => n.id === id);
  const codeOf = (id: string | undefined) => {
    const c = findCarrier(m, id);
    return c && carrierUnit(c) ? unitOf(c) : undefined;
  };
  const origin = node(e.origin);
  const Q = codeOf(e.carrier) ?? codeOf(origin?.carrier);
  if (!Q) return undefined;
  let codes: Codes = addCodes({ [Q]: 1 }, T, -1);
  if (e.logic === 'constant') return formatCodes(codes);
  const levels =
    e.logic === 'linear'
      ? [e.origin]
      : e.logic === 'interaction'
        ? [e.origin, ...controlsOf(e)]
        : null;
  if (!levels) return undefined;
  for (const id of levels) {
    const c = codeOf(node(id)?.carrier);
    if (!c) return undefined;
    codes = addCodes(codes, c, -1);
  }
  return formatCodes(codes);
}

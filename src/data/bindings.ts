/**
 * Symbols bound to data-source series (issue #52, ADR 0040). A binding is kept
 * in the model (`_bindings`); the data is not. Applying a fetched series sets
 * what the binding's role says:
 *
 * - `observation`: an observed series for fitting and calibration (FR-OBS);
 * - `forcing`: a `table` forcing on a source or constant (FR-FRC-001);
 * - `initial`: a storage's starting value, the series' first value.
 *
 * Every value set is marked `by: "data"` with the source, the series, when it
 * was retrieved and the response's SHA-256 (FR-PROV-001), and the run manifest
 * lists each binding used (NFR-HON-001). Pure: no DOM, no network.
 */
import { canForceNode } from '../model/forcing.ts';
import { isCurrency } from '../model/carriers.ts';
import { inputKey } from '../model/provenance.ts';
import { conversionFactor, parseUnit, timeUnitOf } from '../model/units.ts';
import type {
  BindingRole,
  DataBinding,
  GapFill,
  ObservationSeries,
  Provenance,
  StudioModel,
} from '../model/types.ts';
import { sourceById } from './registry.ts';
import type { Series } from './types.ts';

/** What a binding contributes to a run's manifest. */
export interface ManifestBinding {
  binding: string;
  target: string;
  role: BindingRole;
  source: string;
  site: string;
  variable: string;
  retrieved: string;
  sha256: string;
  points: number;
  /** Set when the assistant made the binding (issue #53). */
  by?: 'assistant';
  /** What was done to the source's values before use, if anything. */
  transform?: DataBinding['transform'];
}

const obsId = (b: DataBinding) => `data-${b.id}`;

function targetNode(m: StudioModel, target: string) {
  return target.startsWith('flow:') ? undefined : m.nodes.find((n) => n.id === target);
}

function targetExists(m: StudioModel, target: string): boolean {
  if (target.startsWith('flow:')) return m.edges.some((e) => `flow:${e.id}` === target);
  return m.nodes.some((n) => n.id === target);
}

/** The roles a symbol or flow can be bound in. */
export function rolesFor(m: StudioModel, target: string): BindingRole[] {
  if (!targetExists(m, target)) return [];
  const n = targetNode(m, target);
  if (!n) return ['observation'];
  const roles: BindingRole[] = ['observation'];
  if (canForceNode(n.type) && n.type !== 'switch') roles.push('forcing');
  if (n.type === 'storage') roles.push('initial');
  return roles;
}

const unitReadable = (u: string) => parseUnit(u).ok || isCurrency(u);

/** What is wrong with a binding, in words; empty when it can be used. */
export function bindingProblems(m: StudioModel, b: DataBinding): string[] {
  const out: string[] = [];
  if (!sourceById(b.source)) out.push(`“${b.source}” is not a data source this studio knows.`);
  if (!targetExists(m, b.target)) out.push(`“${b.target}” is not a symbol or flow in this model.`);
  else {
    const roles = rolesFor(m, b.target);
    if (!roles.includes(b.role)) {
      const what = targetNode(m, b.target)?.type ?? 'a flow';
      out.push(`${b.target} cannot be bound as ${b.role}: ${what} takes ${roles.join(' or ')}.`);
    }
  }
  if (!(b.to > b.from)) out.push('The range ends before it starts.');
  if (b.transform?.unit && !unitReadable(b.transform.unit))
    out.push(`The unit “${b.transform.unit}” cannot be read.`);
  return out;
}

export function bindingsOf(m: StudioModel, target?: string): DataBinding[] {
  return (m._bindings ?? []).filter((b) => target === undefined || b.target === target);
}

function clone(m: StudioModel): StudioModel {
  return structuredClone(m);
}

/** Add a binding, or replace the one with its id. Refuses one with problems. */
export function setBinding(m: StudioModel, b: DataBinding): StudioModel {
  const problems = bindingProblems(m, b);
  if (problems.length) throw new Error(problems.join(' '));
  const out = clone(m);
  const list = (out._bindings ?? []).filter((x) => x.id !== b.id);
  out._bindings = [...list, structuredClone(b)];
  return out;
}

/** The input a role sets, as a provenance key. */
function keyFor(b: DataBinding): string | undefined {
  if (b.role === 'forcing') return inputKey('node', b.target, 'forcing');
  if (b.role === 'initial') return inputKey('node', b.target, 'value');
  return undefined;
}

/**
 * Remove a binding and what it set: its observation series, or its forcing.
 * An initial value stays, since the storage needs one, but loses its data mark.
 */
export function removeBinding(m: StudioModel, id: string): StudioModel {
  const b = (m._bindings ?? []).find((x) => x.id === id);
  const out = clone(m);
  out._bindings = (out._bindings ?? []).filter((x) => x.id !== id);
  if (!out._bindings.length) delete out._bindings;
  if (!b) return out;
  if (b.role === 'observation') {
    out._observations = (out._observations ?? []).filter((o) => o.id !== obsId(b));
    if (!out._observations.length) delete out._observations;
  }
  const key = keyFor(b);
  if (b.role === 'forcing') {
    const n = targetNode(out, b.target);
    if (n) delete n.forcing;
  }
  if (key && out._provenance?.[key]?.by === 'data') {
    const { [key]: _gone, ...rest } = out._provenance;
    if (Object.keys(rest).length) out._provenance = rest;
    else delete out._provenance;
  }
  return out;
}

function fill(t: number[], v: (number | null)[], how: GapFill): { t: number[]; v: number[] } {
  const idx = v.flatMap((x, i) => (x === null ? [] : [i]));
  if (how === 'drop' || idx.length === 0)
    return { t: idx.map((i) => t[i]!), v: idx.map((i) => v[i] as number) };
  const out: number[] = [];
  for (let i = 0; i < v.length; i++) {
    const x = v[i];
    if (x !== null && x !== undefined) {
      out.push(x);
      continue;
    }
    const prev = [...idx].reverse().find((j) => j < i);
    const next = idx.find((j) => j > i);
    if (prev === undefined) out.push(v[next!] as number);
    else if (how === 'hold' || next === undefined) out.push(v[prev] as number);
    else {
      const a = v[prev] as number;
      const b = v[next] as number;
      out.push(a + ((b - a) * (t[i]! - t[prev]!)) / (t[next]! - t[prev]!));
    }
  }
  return { t: [...t], v: out };
}

/**
 * A fetched series as the model will use it: times from the binding's start in
 * the model's time unit, values converted to the transform's unit, scaled and
 * offset, and gaps filled (dropped for an observation, joined otherwise).
 */
export function seriesInModelTime(
  m: StudioModel,
  b: DataBinding,
  s: Series
): { times: number[]; values: number[]; unit: string } {
  const tu = timeUnitOf(m);
  if (!tu) throw new Error('Set the model’s time unit in Run settings before binding data.');
  const msPerUnit = tu.factor * 1000;
  let factor = 1;
  let unit = s.unit;
  const want = b.transform?.unit;
  if (want && want !== s.unit) {
    const from = parseUnit(s.unit);
    const to = parseUnit(want);
    const f = from.ok && to.ok ? conversionFactor(from.unit, to.unit) : undefined;
    if (f === undefined)
      throw new Error(`The series is in ${s.unit}, which cannot be converted to ${want}.`);
    factor = f;
    unit = want;
  }
  const scale = b.transform?.scale ?? 1;
  const offset = b.transform?.offset ?? 0;
  const how = b.transform?.fill ?? (b.role === 'observation' ? 'drop' : 'linear');
  const filled = fill(s.t, s.v, how);
  return {
    times: filled.t.map((t) => (t - b.from) / msPerUnit),
    values: filled.v.map((x) => x * factor * scale + offset),
    unit,
  };
}

/** A binding's scale and offset in words ("× 2, + 1"); empty when it has neither. */
export function scalingWords(t: DataBinding['transform']): string {
  const out: string[] = [];
  if (t?.scale !== undefined && t.scale !== 1) out.push(`× ${t.scale}`);
  if (t?.offset) out.push(`${t.offset < 0 ? '−' : '+'} ${Math.abs(t.offset)}`);
  return out.join(', ');
}

export const seriesName = (b: DataBinding) =>
  `${b.siteName ?? b.site}: ${b.variableName ?? b.variable}`;

/**
 * Set what a binding's role says from a fetched series, marking it as data.
 * A scale or offset the assistant chose is its number, not the source's, so
 * the mark says so (NFR-HON-002), with its reason (`why`), which a later
 * refresh keeps.
 */
export function applySeries(
  m: StudioModel,
  id: string,
  s: Series,
  at: string,
  why?: string
): StudioModel {
  const b = (m._bindings ?? []).find((x) => x.id === id);
  if (!b) throw new Error(`No binding “${id}” in this model.`);
  const problems = bindingProblems(m, b);
  if (problems.length) throw new Error(problems.join(' '));
  const r = seriesInModelTime(m, b, s);
  if (!r.values.length) throw new Error(`${seriesName(b)} has no values in that range.`);
  const words = b.by === 'assistant' ? scalingWords(b.transform) : '';
  const scaled = words && `${words}, chosen by the assistant`;
  const out = clone(m);
  const ob = out._bindings!.find((x) => x.id === id)!;
  ob.fetched = {
    at,
    sha256: s.provenance.sha256,
    url: s.provenance.url,
    points: s.t.length,
    unit: s.unit,
  };
  if (b.role === 'observation') {
    const series: ObservationSeries = {
      id: obsId(b),
      name: scaled ? `${seriesName(b)} (${scaled})` : seriesName(b),
      target: b.target,
      times: r.times,
      values: r.values,
      unit: r.unit,
      source: `data:${b.source}`,
    };
    out._observations = [...(out._observations ?? []).filter((o) => o.id !== series.id), series];
    return out;
  }
  const n = targetNode(out, b.target)!;
  if (b.role === 'forcing')
    n.forcing = {
      waveform: 'table',
      times: r.times,
      values: r.values,
      interpolation: 'linear',
      extrapolation: 'hold',
    };
  else n.value = r.values[0]!;
  const key = keyFor(b)!;
  const was = m._provenance?.[key]?.why;
  const reason = why ? `${scaled}: ${why}` : was?.startsWith(scaled) ? was : scaled;
  const mark: Provenance = {
    by: 'data',
    at,
    source: b.source,
    series: seriesName(b),
    retrieved: s.provenance.retrievedAt,
    hash: s.provenance.sha256,
    url: s.provenance.url,
    licence: s.provenance.licence,
    ...(scaled ? { why: reason } : {}),
  };
  out._provenance = { ...out._provenance, [key]: mark };
  return out;
}

/** Each binding whose values the model holds, for the run manifest (NFR-HON-001). */
export function bindingsInManifest(m: StudioModel): ManifestBinding[] {
  return (m._bindings ?? []).flatMap((b) =>
    b.fetched
      ? [
          {
            binding: b.id,
            target: b.target,
            role: b.role,
            source: b.source,
            site: b.site,
            variable: b.variable,
            retrieved: b.fetched.at,
            sha256: b.fetched.sha256,
            points: b.fetched.points,
            ...(b.by === 'assistant' ? { by: b.by } : {}),
            ...(b.transform ? { transform: b.transform } : {}),
          },
        ]
      : []
  );
}

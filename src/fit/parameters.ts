/**
 * What calibration can fit (issue #32): more than flow rates. Each fitted
 * input is named by its provenance key (§5.7, `provenance.ts`), so an applied
 * fit marks exactly what it changed:
 *
 * - `edge:{id}:params.k`, a flow's rate, and `node:{id}:params.k`, the rate a
 *   switch passes while on (k·Q of what it draws from);
 * - `edge:{id}:params.threshold` and `node:{id}:params.threshold`;
 * - `node:{id}:value`, a storage's starting level or a source's or constant's
 *   held value (unforced only: a forcing overrides it);
 * - `node:{id}:capacity`, a storage's capacity;
 * - `node:{id}:forcing.{field}` and `edge:{id}:forcing.{field}`, a forcing
 *   parameter (amplitude, period, phase, t_on…), and
 *   `…:forcing.values.{i}`, one point of a table.
 *
 * A parameter is fitted on a log scale when it must stay positive (a rate, a
 * period, a capacity), and on a linear scale otherwise, scaled by its size.
 * Bounds clamp it; a parameter that ends at a bound says so.
 */
import { findEdge, findNode } from '../model/ops.ts';
import type { Forcing, StudioModel } from '../model/types.ts';

export type Scale = 'log' | 'linear';

export interface FitParam {
  /** Its provenance-style key, with a field path for forcings and tables. */
  key: string;
  /** What a person reads: "rate k of pay", "amplitude of Rain's forcing". */
  label: string;
  /** The group the dialog lists it under. */
  group: 'rates' | 'levels' | 'inputs' | 'forcing' | 'thresholds';
  scale: Scale;
  lo?: number;
  hi?: number;
}

/** A chosen parameter, with bounds the person may have changed. */
export type FitParamSpec = string | (Pick<FitParam, 'key'> & Partial<Pick<FitParam, 'lo' | 'hi'>>);

interface Parsed {
  kind: 'node' | 'edge';
  id: string;
  path: string[];
}

export function parseKey(key: string): Parsed | undefined {
  const m = /^(node|edge):(.+?):([a-z_.0-9]+)$/i.exec(key);
  if (!m) return undefined;
  return { kind: m[1] as 'node' | 'edge', id: m[2]!, path: m[3]!.split('.') };
}

/** A plain edge id, as calibration used to take, is its rate. */
export function keyOf(spec: FitParamSpec): string {
  const key = typeof spec === 'string' ? spec : spec.key;
  return parseKey(key) ? key : `edge:${key}:params.k`;
}

/** Forcing fields that must stay positive, and those bounded to a range. */
const POSITIVE_FORCING = new Set(['period']);
const NONNEGATIVE_FORCING = new Set(['amplitude']);

function forcingOf(m: StudioModel, p: Parsed): Forcing | undefined {
  return p.kind === 'node' ? findNode(m, p.id)?.forcing : findEdge(m, p.id)?.forcing;
}

/** The current value of a parameter, or undefined when it doesn't exist. */
export function getParam(m: StudioModel, key: string): number | undefined {
  const p = parseKey(key);
  if (!p) return undefined;
  const [head, field, index] = p.path;
  let v: unknown;
  if (head === 'forcing') {
    const f = forcingOf(m, p) as unknown as Record<string, unknown> | undefined;
    v = field === 'values' ? (f?.values as number[] | undefined)?.[Number(index)] : f?.[field!];
  } else if (p.kind === 'edge') {
    const e = findEdge(m, p.id);
    v =
      head === 'params' ? (e?.params as Record<string, unknown> | undefined)?.[field!] : undefined;
  } else {
    const n = findNode(m, p.id);
    if (head === 'value') v = n?.value;
    else if (head === 'capacity') v = n?.visual.capacity;
    else if (head === 'params') v = (n?.params as Record<string, unknown> | undefined)?.[field!];
  }
  return typeof v === 'number' && Number.isFinite(v) ? v : undefined;
}

/** Set a parameter in place, on a model being built. Unknown keys are ignored. */
export function setParam(m: StudioModel, key: string, x: number): void {
  const p = parseKey(key);
  if (!p) return;
  const [head, field, index] = p.path;
  if (head === 'forcing') {
    const f = forcingOf(m, p) as unknown as Record<string, unknown> | undefined;
    if (!f) return;
    if (field === 'values') {
      const values = f.values as number[] | undefined;
      if (values && Number(index) < values.length) values[Number(index)] = x;
    } else f[field!] = x;
    return;
  }
  if (p.kind === 'edge') {
    const e = findEdge(m, p.id);
    if (e && head === 'params') (e.params as unknown as Record<string, number>)[field!] = x;
    return;
  }
  const n = findNode(m, p.id);
  if (!n) return;
  if (head === 'value') n.value = x;
  else if (head === 'capacity') n.visual.capacity = x;
  else if (head === 'params') n.params = { ...n.params, [field!]: x };
}

/**
 * Everything in a model calibration can fit, with a scale and default
 * bounds. Rates first, then starting levels, held inputs, forcings and
 * thresholds, each in model order.
 */
export function candidateParams(m: StudioModel): FitParam[] {
  const out: FitParam[] = [];
  const name = (id: string) => findNode(m, id)?.visual.label ?? id;
  for (const e of m.edges)
    if (e.params.k > 0 && !e.forcing)
      out.push({
        key: `edge:${e.id}:params.k`,
        label: `rate k of ${e.id}`,
        group: 'rates',
        scale: 'log',
      });
  for (const n of m.nodes)
    if (n.type === 'switch' && (n.params?.k ?? 0) > 0)
      out.push({
        key: `node:${n.id}:params.k`,
        label: `rate k of ${name(n.id)}`,
        group: 'rates',
        scale: 'log',
      });
  for (const n of m.nodes) {
    if (n.type === 'storage')
      out.push({
        key: `node:${n.id}:value`,
        label: `starting level of ${name(n.id)}`,
        group: 'levels',
        scale: 'linear',
        lo: 0,
      });
    if ((n.type === 'source' || n.type === 'constant') && !n.forcing)
      out.push({
        key: `node:${n.id}:value`,
        label: `${n.type === 'source' ? 'supply' : 'value'} of ${name(n.id)}`,
        group: 'inputs',
        scale: n.value > 0 ? 'log' : 'linear',
      });
    if (n.type === 'storage' && n._capacity_kind && n._capacity_kind !== 'unbounded')
      if ((n.visual.capacity ?? 0) > 0)
        out.push({
          key: `node:${n.id}:capacity`,
          label: `capacity of ${name(n.id)}`,
          group: 'levels',
          scale: 'log',
        });
    if (n.params?.threshold !== undefined && n.type === 'switch' && !n.forcing)
      out.push({
        key: `node:${n.id}:params.threshold`,
        label: `threshold of ${name(n.id)}`,
        group: 'thresholds',
        scale: 'linear',
      });
  }
  for (const e of m.edges)
    if (e.params.threshold !== undefined && e.logic === 'threshold')
      out.push({
        key: `edge:${e.id}:params.threshold`,
        label: `threshold of ${e.id}`,
        group: 'thresholds',
        scale: 'linear',
      });
  const forced: { kind: 'node' | 'edge'; id: string; who: string; f: Forcing }[] = [
    ...m.nodes.flatMap((n) =>
      n.forcing && n.type !== 'switch'
        ? [{ kind: 'node' as const, id: n.id, who: name(n.id), f: n.forcing }]
        : []
    ),
    ...m.edges.flatMap((e) =>
      e.forcing ? [{ kind: 'edge' as const, id: e.id, who: e.id, f: e.forcing }] : []
    ),
  ];
  const span = { lo: m.config.t_start, hi: m.config.t_end };
  for (const { kind, id, who, f } of forced) {
    const base = `${kind}:${id}:forcing`;
    for (const [field, v] of Object.entries(f)) {
      if (typeof v !== 'number' || field === 'min' || field === 'max') continue;
      const p: FitParam = {
        key: `${base}.${field}`,
        label: `${field.replace('_', ' ')} of ${who}’s forcing`,
        group: 'forcing',
        scale: POSITIVE_FORCING.has(field) && v > 0 ? 'log' : 'linear',
      };
      if (NONNEGATIVE_FORCING.has(field)) p.lo = 0;
      if (field === 'duty') Object.assign(p, { lo: 0, hi: 1 });
      if (field === 't_on') Object.assign(p, span);
      out.push(p);
    }
    f.values?.forEach((_, i) =>
      out.push({
        key: `${base}.values.${i}`,
        label: `table point ${i + 1} (t = ${f.times?.[i] ?? '?'}) of ${who}’s forcing`,
        group: 'forcing',
        scale: 'linear',
      })
    );
  }
  return out;
}

/** A parameter's spec, filled in from the model's candidates (bounds from `spec` win). */
export function resolveParam(m: StudioModel, spec: FitParamSpec): FitParam | undefined {
  const key = keyOf(spec);
  const found = candidateParams(m).find((c) => c.key === key);
  if (!found) return undefined;
  if (typeof spec === 'string') return found;
  return {
    ...found,
    ...(spec.lo !== undefined ? { lo: spec.lo } : {}),
    ...(spec.hi !== undefined ? { hi: spec.hi } : {}),
  };
}

/** Clamp to a parameter's bounds. */
export function clamp(p: Pick<FitParam, 'lo' | 'hi'>, x: number): number {
  if (p.lo !== undefined && x < p.lo) return p.lo;
  if (p.hi !== undefined && x > p.hi) return p.hi;
  return x;
}

/** The transform LM works in: θ = ln x on a log scale, x / s on a linear one. */
export interface Transform {
  toTheta(x: number): number;
  fromTheta(theta: number): number;
  /** dx/dθ at θ, for the delta-method standard error. */
  slope(theta: number): number;
}

export function transformFor(p: FitParam, x0: number): Transform {
  if (p.scale === 'log')
    return { toTheta: Math.log, fromTheta: Math.exp, slope: (t) => Math.exp(t) };
  const s = Math.abs(x0) > 0 ? Math.abs(x0) : Math.max(Math.abs(p.lo ?? 0), Math.abs(p.hi ?? 0), 1);
  return { toTheta: (x) => x / s, fromTheta: (t) => t * s, slope: () => s };
}

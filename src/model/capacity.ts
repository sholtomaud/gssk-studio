/**
 * Storage capacity kinds (issue #84, ADR 0025). A storage's `visual.capacity`
 * was only the level its fill reads against (FR-RES-003). Its capacity kind,
 * `_capacity_kind`, makes it physics:
 *
 * - **hard**: a hard cap. Inflow is refused once full: the excess is taken off
 *   as fast as it arrives and counted as refused, so the stock stays at the cap.
 * - **spill**: a dam. The excess leaves along the flows marked as its
 *   overflow (`visual.overflow`), to a downstream store or a sink.
 * - **unbounded**: no ceiling (a bank account). The fill reads against the
 *   run's running maximum, labelled, or a goal.
 *
 * Unset, a capacity is a reference level only, as before. The pinned kernel
 * has no ceiling on a storage (kernel request K-14, SPEC §17), so
 * `toKernelModel` sends one as what it can run: `subtract` logic,
 * J = k·max(0, Q − C), against a hidden constant holding C. A spill's
 * overflow flows take that logic with their own k; a hard cap gets a hidden
 * flow to a hidden sink with k = 1/dt, whose level is the refused amount.
 */
import type { ModelEdge, ModelNode, StudioModel } from './types.ts';

export type CapacityKind = NonNullable<ModelNode['_capacity_kind']>;
export const CAPACITY_KINDS: readonly CapacityKind[] = ['hard', 'spill', 'unbounded'];

export const CAPACITY_LABELS: Record<CapacityKind | '', string> = {
  '': 'Reference level only',
  hard: 'Hard cap: refuses inflow when full',
  spill: 'Spills: the excess leaves by its overflow',
  unbounded: 'Unbounded: no ceiling',
};

export function isCapacityKind(v: unknown): v is CapacityKind {
  return typeof v === 'string' && (CAPACITY_KINDS as readonly string[]).includes(v);
}

/** Hidden kernel ids, namespaced as a composite's members are: `{id}__{member}`. */
const hidden = (id: string, member: string) => `${id.slice(0, 29)}__${member}`;

/** The hidden constant that holds a capped or spilling storage's capacity C. */
export function capacityNodeId(storageId: string): string {
  return hidden(storageId, 'capacity');
}
/** The hidden sink a hard cap's refused inflow goes to; its level is the amount refused. */
export function refusedNodeId(storageId: string): string {
  return hidden(storageId, 'refused');
}
/** The hidden flow that takes a hard cap's excess off. */
export function refuseEdgeId(storageId: string): string {
  return hidden(storageId, 'refuse');
}

/** A storage whose capacity is physics: hard or spill, with a positive capacity. */
export function ceilingOf(n: ModelNode): number | undefined {
  if (n.type !== 'storage') return undefined;
  if (n._capacity_kind !== 'hard' && n._capacity_kind !== 'spill') return undefined;
  const c = n.visual.capacity;
  return c !== undefined && Number.isFinite(c) && c > 0 ? c : undefined;
}

/** A spill storage's overflow flows: flows out of it marked as its overflow. */
export function overflowsOf(m: StudioModel, storageId: string): ModelEdge[] {
  return m.edges.filter((e) => e.origin === storageId && e.visual?.overflow === true);
}

/** An overflow flow the kernel runs as a spill: out of a spill storage with a ceiling. */
export function isSpill(m: StudioModel, e: ModelEdge): boolean {
  if (e.visual?.overflow !== true) return false;
  const n = m.nodes.find((x) => x.id === e.origin);
  return n?._capacity_kind === 'spill' && ceilingOf(n) !== undefined;
}

/** The spill rate a new overflow starts with: fast enough to hold the stock near C. */
export function defaultSpillK(dt: number): number {
  return dt > 0 ? Number((1 / dt).toPrecision(6)) : 1;
}

/** What a storage's fill reads against at a point in playback, and how to label it. */
export interface FillScale {
  /** The level that fills the symbol. */
  full: number;
  /** Shown on the tank when the scale isn't a capacity: "max 1,200", "goal 5,000". */
  label?: { kind: 'max' | 'goal'; value: number };
  /** Where a goal line is drawn, as a share of full (0–1). */
  goal?: number;
}

/**
 * The fill's scale (issue #84). A capacity, for a hard cap, a spill or a
 * reference level; for an unbounded storage, the run's running maximum so
 * far (`peak`), or with a goal, the goal or the peak if it's past the goal.
 * Undefined when there is nothing to read against.
 */
export function fillScale(n: ModelNode, peak: number | undefined): FillScale | undefined {
  if (n.type !== 'storage' && !n.visual.capacity) return undefined;
  const goal = n.visual.goal !== undefined && n.visual.goal > 0 ? n.visual.goal : undefined;
  if (n._capacity_kind === 'unbounded') {
    const p = peak !== undefined && Number.isFinite(peak) && peak > 0 ? peak : undefined;
    if (goal !== undefined) {
      const full = Math.max(goal, p ?? 0);
      return { full, label: { kind: 'goal', value: goal }, goal: goal / full };
    }
    return p === undefined ? undefined : { full: p, label: { kind: 'max', value: p } };
  }
  const c = n.visual.capacity;
  if (!c || !(c > 0)) return undefined;
  return goal !== undefined && goal <= c ? { full: c, goal: goal / c } : { full: c };
}

/** Running maximum of a series: out[i] = max(values[0..i]), NaN ignored. */
export function runningMax(values: ArrayLike<number>): Float64Array {
  const out = new Float64Array(values.length);
  let m = -Infinity;
  for (let i = 0; i < values.length; i++) {
    const v = values[i]!;
    if (Number.isFinite(v) && v > m) m = v;
    out[i] = m;
  }
  return out;
}

/** What the capacity kinds make wrong or risky, for Checks (FR-VAL-001). */
export function capacityProblems(m: StudioModel): {
  severity: 'error' | 'warning';
  message: string;
  ref: { kind: 'node' | 'edge'; id: string };
}[] {
  const out: ReturnType<typeof capacityProblems> = [];
  for (const n of m.nodes) {
    const kind = n._capacity_kind;
    if (kind === undefined) continue;
    const ref = { kind: 'node' as const, id: n.id };
    const name = n.visual.label ?? n.id;
    if (n.type !== 'storage') {
      out.push({
        severity: 'error',
        message: `“${name}” has a capacity kind, but only a storage holds a stock.`,
        ref,
      });
      continue;
    }
    if ((kind === 'hard' || kind === 'spill') && ceilingOf(n) === undefined)
      out.push({
        severity: 'error',
        message: `“${name}” is a ${kind === 'hard' ? 'hard cap' : 'spill'} with no positive capacity: set one.`,
        ref,
      });
    if (kind === 'spill' && overflowsOf(m, n.id).length === 0)
      out.push({
        severity: 'error',
        message: `“${name}” spills, but has no overflow: mark a flow out of it as its overflow.`,
        ref,
      });
    if (kind === 'hard' && n.value > (n.visual.capacity ?? Infinity))
      out.push({
        severity: 'warning',
        message: `“${name}” starts above its hard cap: the excess is refused in the first step.`,
        ref,
      });
  }
  for (const e of m.edges) {
    if (e.visual?.overflow !== true) continue;
    const ref = { kind: 'edge' as const, id: e.id };
    const o = m.nodes.find((n) => n.id === e.origin);
    if (o?._capacity_kind !== 'spill') {
      out.push({
        severity: 'warning',
        message: `Flow “${e.id}” is marked as an overflow, but “${o?.visual.label ?? e.origin}” doesn't spill: it runs as drawn.`,
        ref,
      });
      continue;
    }
    if (m.config.dt > 0 && e.params.k * m.config.dt > 2.5)
      out.push({
        severity: 'warning',
        message: `Overflow “${e.id}” spills faster than the step can follow (k·dt ${(e.params.k * m.config.dt).toPrecision(3)}): lower k to about 1/dt.`,
        ref,
      });
  }
  return out;
}

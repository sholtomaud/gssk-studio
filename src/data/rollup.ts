/**
 * Roll-ups (issue #54, ADR 0040): members' series combined into one for a
 * macro symbol, such as every rainfall gauge in a catchment into the
 * catchment's rainfall. Pure: no DOM, no network.
 *
 * - **Rules**: sum (flows into the same storage), mean, weighted mean (area or
 *   Thiessen weights), max and min. By default a flow (a unit per time) sums
 *   and anything else (a depth, a level, a fraction, a price) averages.
 * - **Units** are checked first (§5.5): members are converted to the first
 *   member's unit, and members that measure different things are refused.
 * - **Alignment**: members are compared on the span all of them cover, at
 *   every time any of them has there, joined linearly; the points each member
 *   needed filled are reported.
 * - **Both directions**: a roll-up can be checked against a series of the
 *   macro level itself (bias and RMSE), a consistency check across levels.
 */
import { isCurrency } from '../model/carriers.ts';
import { findGroup, nodesIn } from '../model/groups.ts';
import { conversionFactor, parseUnit } from '../model/units.ts';
import type { ObservationSeries, Rollup, RollupRule, StudioModel } from '../model/types.ts';

export interface Member {
  id: string;
  times: readonly number[];
  values: readonly number[];
  unit: string;
}

export interface Combined {
  times: number[];
  values: number[];
  unit: string;
  rule: RollupRule;
  members: string[];
  weights?: Record<string, number>;
  /** Per member: grid points not among its own times, so joined from its neighbours. */
  filled: Record<string, number>;
}

export interface Consistency {
  points: number;
  /** Mean of (macro − roll-up), in `unit`. */
  bias: number;
  rmse: number;
  unit: string;
}

/** Sum for a flow (its unit has time in the denominator), mean otherwise. */
export function defaultRule(unit: string): RollupRule {
  const u = parseUnit(unit);
  return u.ok && (u.unit.dim.s ?? 0) < 0 ? 'sum' : 'mean';
}

/** The factor from one unit to another, or undefined when they measure different things. */
function factor(from: string, to: string): number | undefined {
  if (from === to) return 1;
  if (isCurrency(from) || isCurrency(to)) return undefined;
  const a = parseUnit(from);
  const b = parseUnit(to);
  return a.ok && b.ok ? conversionFactor(a.unit, b.unit) : undefined;
}

/** A series' value at t, joined linearly between its points (t inside its span). */
function at(times: readonly number[], values: readonly number[], t: number): number {
  let i = 0;
  while (i < times.length - 1 && times[i + 1]! < t) i++;
  if (times[i] === t || i === times.length - 1) return values[i]!;
  const t0 = times[i]!;
  const t1 = times[i + 1]!;
  return values[i]! + ((values[i + 1]! - values[i]!) * (t - t0)) / (t1 - t0);
}

export function combine(
  members: readonly Member[],
  rule: RollupRule,
  weights?: Readonly<Record<string, number>>
): Combined {
  if (!members.length) throw new Error('A roll-up needs at least one member.');
  const unit = members[0]!.unit;
  const scaled = members.map((m) => {
    const f = factor(m.unit, unit);
    if (f === undefined) {
      const hint =
        defaultRule(m.unit) !== defaultRule(unit)
          ? ' without a conversion such as depth × area'
          : '';
      throw new Error(`${m.id} is in ${m.unit}, which cannot be combined with ${unit}${hint}.`);
    }
    return { ...m, values: m.values.map((v) => v * f) };
  });
  if (rule === 'weighted')
    for (const m of members)
      if (!(weights && Number.isFinite(weights[m.id]) && weights[m.id]! >= 0))
        throw new Error(`A weighted mean needs a weight for ${m.id}.`);
  const start = Math.max(...scaled.map((m) => m.times[0] ?? Infinity));
  const end = Math.min(...scaled.map((m) => m.times.at(-1) ?? -Infinity));
  if (!(start <= end)) throw new Error('The members’ series do not overlap in time.');
  const grid = [
    ...new Set(scaled.flatMap((m) => m.times.filter((t) => t >= start && t <= end))),
  ].sort((x, y) => x - y);
  const filled: Record<string, number> = {};
  for (const m of scaled) {
    const own = new Set(m.times);
    filled[m.id] = grid.filter((t) => !own.has(t)).length;
  }
  const wsum = rule === 'weighted' ? members.reduce((s, m) => s + weights![m.id]!, 0) : 0;
  if (rule === 'weighted' && !(wsum > 0)) throw new Error('The weights add up to nothing.');
  const values = grid.map((t) => {
    const xs = scaled.map((m) => at(m.times, m.values, t));
    switch (rule) {
      case 'sum':
        return xs.reduce((s, x) => s + x, 0);
      case 'mean':
        return xs.reduce((s, x) => s + x, 0) / xs.length;
      case 'weighted':
        return xs.reduce((s, x, i) => s + x * weights![members[i]!.id]!, 0) / wsum;
      case 'max':
        return Math.max(...xs);
      case 'min':
        return Math.min(...xs);
    }
  });
  return {
    times: grid,
    values,
    unit,
    rule,
    members: members.map((m) => m.id),
    ...(rule === 'weighted'
      ? { weights: Object.fromEntries(members.map((m) => [m.id, weights![m.id]!])) }
      : {}),
    filled,
  };
}

/** The macro series against the roll-up, at the macro series' times within the roll-up's span. */
export function consistency(
  own: { times: readonly number[]; values: readonly number[]; unit: string },
  rolled: { times: readonly number[]; values: readonly number[]; unit: string }
): Consistency {
  const f = factor(own.unit, rolled.unit);
  if (f === undefined)
    throw new Error(
      `The macro series is in ${own.unit}, which cannot be compared with ${rolled.unit}.`
    );
  const lo = rolled.times[0] ?? Infinity;
  const hi = rolled.times.at(-1) ?? -Infinity;
  const diffs: number[] = [];
  own.times.forEach((t, i) => {
    if (t >= lo && t <= hi) diffs.push(own.values[i]! * f - at(rolled.times, rolled.values, t));
  });
  const n = diffs.length;
  return {
    points: n,
    bias: n ? diffs.reduce((s, d) => s + d, 0) / n : Number.NaN,
    rmse: n ? Math.sqrt(diffs.reduce((s, d) => s + d * d, 0) / n) : Number.NaN,
    unit: rolled.unit,
  };
}

// ---- roll-ups in the model ---------------------------------------------------

/** Observations of symbols (or flows between symbols) inside a group: a roll-up's candidates. */
export function rollupMembers(m: StudioModel, group: string): ObservationSeries[] {
  const inside = new Set(nodesIn(m, group));
  const flowInside = (target: string) => {
    const e = m.edges.find((x) => `flow:${x.id}` === target);
    return !!e && inside.has(e.origin) && inside.has(e.target);
  };
  return (m._observations ?? []).filter(
    (o) => o.target !== null && (inside.has(o.target) || flowInside(o.target))
  );
}

export function rollupProblems(m: StudioModel, r: Rollup): string[] {
  const g = findGroup(m, r.group);
  if (!g) return [`“${r.group}” is not a group in this model.`];
  const out: string[] = [];
  const ok = new Set(rollupMembers(m, r.group).map((o) => o.id));
  for (const id of r.members)
    if (!ok.has(id)) out.push(`“${id}” is not an observation of a symbol inside ${g.label}.`);
  if (!r.members.length) out.push('A roll-up needs at least one member.');
  if (r.aggregate) {
    if (!(m._observations ?? []).some((o) => o.id === r.aggregate))
      out.push(`“${r.aggregate}” is not an observation in this model.`);
    else if (r.members.includes(r.aggregate)) out.push('The macro series cannot also be a member.');
  }
  return out;
}

export function setRollup(m: StudioModel, r: Rollup): StudioModel {
  const problems = rollupProblems(m, r);
  if (problems.length) throw new Error(problems.join(' '));
  const out = structuredClone(m);
  out._rollups = [...(out._rollups ?? []).filter((x) => x.id !== r.id), structuredClone(r)];
  return out;
}

export function removeRollup(m: StudioModel, id: string): StudioModel {
  const out = structuredClone(m);
  out._rollups = (out._rollups ?? []).filter((x) => x.id !== id);
  if (!out._rollups.length) delete out._rollups;
  return out;
}

export function rollupsOf(m: StudioModel, group?: string): Rollup[] {
  return (m._rollups ?? []).filter((r) => group === undefined || r.group === group);
}

const asMember = (o: ObservationSeries): Member => ({
  id: o.id,
  times: o.times,
  values: o.values,
  unit: o.unit ?? '1',
});

/** A roll-up computed from the model's observations, with its check against the macro series. */
export function rolledUp(
  m: StudioModel,
  id: string
): { rollup: Rollup; combined: Combined; check?: Consistency } {
  const r = (m._rollups ?? []).find((x) => x.id === id);
  if (!r) throw new Error(`No roll-up “${id}” in this model.`);
  const problems = rollupProblems(m, r);
  if (problems.length) throw new Error(problems.join(' '));
  const byId = new Map((m._observations ?? []).map((o) => [o.id, o]));
  const combined = combine(
    r.members.map((x) => asMember(byId.get(x)!)),
    r.rule,
    r.weights
  );
  const agg = r.aggregate ? byId.get(r.aggregate) : undefined;
  return { rollup: r, combined, ...(agg ? { check: consistency(asMember(agg), combined) } : {}) };
}

/** What a run's manifest records for each roll-up that can be computed (NFR-HON-001). */
export function rollupsInManifest(m: StudioModel): Record<string, unknown>[] {
  return (m._rollups ?? []).flatMap((r) => {
    try {
      const { combined, check } = rolledUp(m, r.id);
      return [
        {
          rollup: r.id,
          group: r.group,
          rule: r.rule,
          members: combined.members,
          ...(combined.weights ? { weights: combined.weights } : {}),
          unit: combined.unit,
          points: combined.times.length,
          ...(r.aggregate && check
            ? { aggregate: r.aggregate, bias: check.bias, rmse: check.rmse }
            : {}),
        },
      ];
    } catch {
      return [];
    }
  });
}

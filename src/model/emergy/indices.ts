/**
 * Emergy results and indices for a run (issue #35): the algebra (ADR 0046)
 * on the run's flows at one sample, read as steady, and the sustainability
 * ratios of M.T. Brown and S. Ulgiati (1997, “Emergy-based indices and ratios
 * to evaluate sustainable use of resources”, Ecological Engineering 9, 51–69):
 *
 * - R renewable, N local non-renewable, F purchased (imported) emergy, Y = R + N + F;
 * - renewable fraction R/Y;
 * - emergy yield ratio EYR = Y/F;
 * - environmental loading ratio ELR = (N + F)/R;
 * - emergy sustainability index ESI = EYR/ELR;
 * - emergy investment ratio EIR = F/(R + N).
 *
 * Each source says which it is (`_emergy_class`). A ratio whose denominator
 * is zero is undefined, never infinity. Pure and DOM-free.
 */
import type { EmergyClass, StudioModel } from '../types.ts';
import { emergyOfRun, emergyInUse } from './model.ts';
import type { HierarchyProblem } from './algebra.ts';

export interface EmergyIndices {
  R: number;
  N: number;
  F: number;
  Y: number;
  renewableFraction?: number;
  EYR?: number;
  ELR?: number;
  ESI?: number;
  EIR?: number;
}

export interface EmergyReport {
  /** The sample's time, in model time units. */
  t: number;
  flows: { id: string; J: number; emergy: number; transformity?: number }[];
  nodes: { id: string; label: string; emergy: number; transformity?: number }[];
  indices: EmergyIndices;
  /** Sources with flow but no transformity: not counted. */
  missing: string[];
  /** Sources with a transformity but no R, N or F: left out of the indices. */
  unclassified: string[];
  hierarchy: HierarchyProblem[];
}

/** The definitions shown beside the indices, as FR-FIT-001 shows its statistics'. */
export const INDEX_DEFINITIONS: Record<keyof Omit<EmergyIndices, 'R' | 'N' | 'F' | 'Y'>, string> = {
  renewableFraction: 'Renewable fraction R/Y: the share of all emergy used that is renewable.',
  EYR: 'Emergy yield ratio Y/F: emergy yielded per unit of purchased emergy invested.',
  ELR: 'Environmental loading ratio (N + F)/R: non-renewable and purchased emergy per unit renewable.',
  ESI: 'Emergy sustainability index EYR/ELR: yield per unit of environmental loading.',
  EIR: 'Emergy investment ratio F/(R + N): purchased emergy per unit of local emergy.',
};

export const INDEX_CITATION =
  'M.T. Brown and S. Ulgiati 1997, Ecological Engineering 9, 51–69; H.T. Odum 1996, Environmental Accounting';

const ratio = (a: number, b: number) => (b > 0 ? a / b : undefined);

/** Emergy at sample `i` of a run (the last by default), or null if no source has a transformity. */
export function emergyReport(
  m: StudioModel,
  run: { times: ArrayLike<number>; flows: readonly { id: string; values: ArrayLike<number> }[] },
  i = run.times.length - 1
): EmergyReport | null {
  if (!emergyInUse(m) || i < 0) return null;
  const J = new Map(run.flows.map((f) => [f.id, Number(f.values[i] ?? 0)]));
  const { result, hierarchy } = emergyOfRun(m, J);
  const sums: Record<EmergyClass, number> = { R: 0, N: 0, F: 0 };
  const unclassified: string[] = [];
  for (const n of m.nodes) {
    const em = result.nodes.get(n.id)?.emergy ?? 0;
    if ((n.type !== 'source' && n.type !== 'constant') || n.quality_input === undefined) continue;
    if (em <= 0) continue;
    if (n._emergy_class) sums[n._emergy_class] += em;
    else unclassified.push(n.id);
  }
  const { R, N, F } = sums;
  const Y = R + N + F;
  const EYR = ratio(Y, F);
  const ELR = ratio(N + F, R);
  const indices: EmergyIndices = {
    R,
    N,
    F,
    Y,
    ...(ratio(R, Y) !== undefined ? { renewableFraction: ratio(R, Y)! } : {}),
    ...(EYR !== undefined ? { EYR } : {}),
    ...(ELR !== undefined ? { ELR } : {}),
    ...(EYR !== undefined && ELR !== undefined && ELR > 0 ? { ESI: EYR / ELR } : {}),
    ...(ratio(F, R + N) !== undefined ? { EIR: ratio(F, R + N)! } : {}),
  };
  return {
    t: Number(run.times[i] ?? NaN),
    flows: run.flows
      .filter((f) => result.flows.has(f.id))
      .map((f) => {
        const r = result.flows.get(f.id)!;
        return {
          id: f.id,
          J: J.get(f.id) ?? 0,
          emergy: r.emergy,
          ...(r.transformity !== undefined ? { transformity: r.transformity } : {}),
        };
      }),
    nodes: m.nodes
      .filter((n) => n.type !== 'sink')
      .map((n) => {
        const r = result.nodes.get(n.id);
        return {
          id: n.id,
          label: n.visual.label ?? n.id,
          emergy: r?.emergy ?? 0,
          ...(r?.transformity !== undefined ? { transformity: r.transformity } : {}),
        };
      }),
    indices,
    missing: result.missing,
    unclassified,
    hierarchy,
  };
}

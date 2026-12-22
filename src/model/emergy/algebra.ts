/**
 * Steady-state emergy by Odum's emergy algebra (issue #76, ADR 0046): the
 * studio's reference implementation, used as an oracle for the kernel's
 * quality accounting and by the checks, never as a replacement for it.
 *
 * The rules (H.T. Odum 1996, Environmental Accounting, ch. 6; M.T. Brown and
 * R.A. Herendeen 1996, Ecological Economics 19, 219–235):
 *
 * 1. All the emergy into a unit is assigned to its products. Used energy to a
 *    heat sink carries none.
 * 2. Co-products of one unit (`replicate`) each carry its full emergy.
 * 3. A split (`partition`) divides its emergy in proportion to energy flow.
 * 4. Emergy is never counted twice: a path never passes through a unit twice
 *    (feedback adds nothing to where it came from), and where paths from the
 *    same source meet again they add if they parted at a split and only the
 *    largest counts if they parted at a co-product.
 *
 * Method: track summing (S.E. Tennenbaum 1988; the graph form of O. Le Corre
 * and L. Truffet 2012). From each source, follow every path that visits no
 * unit twice. Paths to a unit are combined where they part: summed across the
 * split branches of a unit, the largest taken across its co-product branches.
 * Different sources always add. It is exact for the rules and exponential in
 * the number of loops, so it stops after `maxSteps` and says so.
 *
 * Pure and DOM-free.
 */

/** How emergy passes a branching: divided by energy (split) or whole to each (co-product). */
export type BranchMode = 'partition' | 'replicate';

export interface EmergyNode {
  id: string;
  /** A source brings emergy in; a sink takes used energy out and carries none; a unit transforms. */
  kind: 'source' | 'sink' | 'unit';
  /** A source's transformity, emergy per unit of what it supplies (sej/J, sej/g, sej/$). */
  transformity?: number;
  /** How its products share its emergy; partition when unset (the kernel's default). */
  mode?: BranchMode;
}

export interface EmergyFlow {
  id: string;
  from: string;
  to: string;
  /** Steady energy (or mass, or money) flow; a flow at or below zero carries no emergy. */
  J: number;
  /** Overrides its origin's mode for this flow (the kernel's per-edge output_mode). */
  mode?: BranchMode;
}

export interface EmergyGraph {
  nodes: EmergyNode[];
  flows: EmergyFlow[];
}

export interface FlowEmergy {
  /** Emergy carried per unit time (empower), sej per time unit. */
  emergy: number;
  /** emergy / J; undefined when the flow carries no energy or no emergy. */
  transformity?: number;
}

export interface NodeEmergy {
  /** Emergy into the unit per unit time; for a source, what it supplies. */
  emergy: number;
  /**
   * The transformity of its product: emergy over the energy of its split
   * products (a co-product unit's products each have their own, on the flows).
   * Undefined for a sink, a unit with no product, or a co-product unit.
   */
  transformity?: number;
}

export interface EmergyResult {
  flows: Map<string, FlowEmergy>;
  nodes: Map<string, NodeEmergy>;
  /** Sources with flow out but no transformity: their emergy is not counted. */
  missing: string[];
}

export class EmergyTooComplexError extends Error {
  constructor(steps: number) {
    super(
      `The network has too many paths to follow by the emergy algebra (over ${steps} steps). ` +
        'Pack or simplify loops to compute it.'
    );
    this.name = 'EmergyTooComplexError';
  }
}

interface Branch {
  flow: EmergyFlow;
  /** The share of the origin's emergy it carries: J/ΣJ for a split, 1 for a co-product. */
  share: number;
  mode: BranchMode;
}

/** A unit's product branches: every positive flow out except to a sink. */
function branchesOf(g: EmergyGraph): Map<string, Branch[]> {
  const kind = new Map(g.nodes.map((n) => [n.id, n]));
  const out = new Map<string, Branch[]>();
  for (const n of g.nodes) {
    const products = g.flows.filter(
      (f) => f.from === n.id && f.J > 0 && kind.get(f.to)?.kind !== 'sink' && kind.has(f.to)
    );
    const modeOf = (f: EmergyFlow): BranchMode => f.mode ?? n.mode ?? 'partition';
    const splitTotal = products
      .filter((f) => modeOf(f) === 'partition')
      .reduce((s, f) => s + f.J, 0);
    out.set(
      n.id,
      products.map((f) => {
        const mode = modeOf(f);
        return { flow: f, mode, share: mode === 'replicate' ? 1 : f.J / splitTotal };
      })
    );
  }
  return out;
}

export function emergyByAlgebra(g: EmergyGraph, opts: { maxSteps?: number } = {}): EmergyResult {
  const maxSteps = opts.maxSteps ?? 2_000_000;
  const branches = branchesOf(g);
  const nodeEm = new Map<string, number>(g.nodes.map((n) => [n.id, 0]));
  const missing: string[] = [];
  let steps = 0;

  /**
   * The fraction of `start`'s emergy that reaches each unit, by paths that
   * avoid `visited`: summed over split branches, the largest over co-product
   * branches. A unit reached is not passed through again on that path.
   */
  const reach = (start: string, visited: Set<string>): Map<string, number> => {
    if (++steps > maxSteps) throw new EmergyTooComplexError(maxSteps);
    const split = new Map<string, number>();
    const copro: Map<string, number>[] = [];
    for (const b of branches.get(start) ?? []) {
      const to = b.flow.to;
      if (visited.has(to)) continue;
      visited.add(to);
      const below = reach(to, visited);
      visited.delete(to);
      below.set(to, 1);
      if (b.mode === 'partition') {
        for (const [id, x] of below) split.set(id, (split.get(id) ?? 0) + b.share * x);
      } else {
        copro.push(below);
      }
    }
    for (const c of copro) for (const [id, x] of c) split.set(id, Math.max(split.get(id) ?? 0, x));
    return split;
  };

  for (const s of g.nodes) {
    if (s.kind !== 'source') continue;
    const J = g.flows.filter((f) => f.from === s.id && f.J > 0).reduce((t, f) => t + f.J, 0);
    if (J <= 0) continue;
    if (s.transformity === undefined || !Number.isFinite(s.transformity)) {
      missing.push(s.id);
      continue;
    }
    const U = s.transformity * J;
    nodeEm.set(s.id, (nodeEm.get(s.id) ?? 0) + U);
    for (const [id, x] of reach(s.id, new Set([s.id]))) {
      if (id !== s.id) nodeEm.set(id, (nodeEm.get(id) ?? 0) + U * x);
    }
  }

  // A flow carries its origin's emergy times its share (rule 1: none to a sink).
  const flows = new Map<string, FlowEmergy>();
  for (const f of g.flows) {
    const b = branches.get(f.from)?.find((x) => x.flow === f);
    const emergy = b ? (nodeEm.get(f.from) ?? 0) * b.share : 0;
    flows.set(f.id, {
      emergy,
      ...(emergy > 0 && f.J > 0 ? { transformity: emergy / f.J } : {}),
    });
  }

  const nodes = new Map<string, NodeEmergy>();
  for (const n of g.nodes) {
    const emergy = nodeEm.get(n.id) ?? 0;
    const bs = branches.get(n.id) ?? [];
    const product = bs.reduce((t, b) => t + b.flow.J, 0);
    const split = bs.length > 0 && bs.every((b) => b.mode === 'partition');
    nodes.set(n.id, {
      emergy,
      ...(n.kind !== 'sink' && split && product > 0 && emergy > 0
        ? { transformity: emergy / product }
        : {}),
    });
  }
  return { flows, nodes, missing };
}

/** A unit whose product has a lower transformity than its main input (issue #76, #75). */
export interface HierarchyProblem {
  node: string;
  /** Its main input: the flow in with the most energy. */
  input: string;
  product: string;
  inputTransformity: number;
  productTransformity: number;
}

/**
 * Odum's energy hierarchy: a transformation raises transformity, so a unit's
 * product should not have a lower transformity than its main input (the
 * input with the most energy). A product below it usually means energy came
 * from nowhere: an input left out, or a product flow set too large.
 */
export function hierarchyProblems(g: EmergyGraph, r: EmergyResult): HierarchyProblem[] {
  const out: HierarchyProblem[] = [];
  const kind = new Map(g.nodes.map((n) => [n.id, n.kind]));
  for (const n of g.nodes) {
    if (n.kind !== 'unit') continue;
    const ins = g.flows.filter((f) => f.to === n.id && f.J > 0 && kind.get(f.from) !== 'sink');
    const main = ins.sort((a, b) => b.J - a.J)[0];
    const tin = main ? r.flows.get(main.id)?.transformity : undefined;
    if (!main || tin === undefined) continue;
    for (const f of g.flows) {
      if (f.from !== n.id || kind.get(f.to) === 'sink') continue;
      const tout = r.flows.get(f.id)?.transformity;
      if (tout !== undefined && tout < tin * (1 - 1e-9))
        out.push({
          node: n.id,
          input: main.id,
          product: f.id,
          inputTransformity: tin,
          productTransformity: tout,
        });
    }
  }
  return out;
}

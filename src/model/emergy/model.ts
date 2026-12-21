/**
 * Emergy on a studio model (issue #76, ADR 0032): the checks that run on
 * every edit, and the emergy algebra on a run's flows. Pure and DOM-free.
 *
 * Money is left out of the algebra: a payment runs against the goods it
 * buys, and its emergy is the goods' emergy over the emergy-to-money ratio
 * (#35), not something it carries of its own.
 */
import { kindOfCarrierId } from '../carriers.ts';
import type { Issue } from '../validate.ts';
import { pathways, processesOf } from '../processes.ts';
import type { ModelEdge, ModelNode, StudioModel } from '../types.ts';
import {
  emergyByAlgebra,
  hierarchyProblems,
  type EmergyGraph,
  type EmergyResult,
  type HierarchyProblem,
} from './algebra.ts';

const isSource = (n: ModelNode) => n.type === 'source' || n.type === 'constant';
const label = (n: ModelNode) => n.visual.label ?? n.id;

/** Emergy is in use once any source or constant has a transformity. */
export function emergyInUse(m: StudioModel): boolean {
  return m.nodes.some((n) => n.quality_input !== undefined);
}

const isMoney = (m: StudioModel, e: ModelEdge) => kindOfCarrierId(m, e.carrier) === 'monetary';

/** A unit's product flows: out of it, not to a heat sink, not money. */
function productsOf(m: StudioModel, n: ModelNode): ModelEdge[] {
  const sinks = new Set(m.nodes.filter((x) => x.type === 'sink').map((x) => x.id));
  return m.edges.filter((e) => e.origin === n.id && !sinks.has(e.target) && !isMoney(m, e));
}

/**
 * The checks (FR-VAL-001), only once emergy is in use:
 * - a unit whose output branches, with no label saying split or co-products;
 * - a source or constant that feeds the model with no transformity.
 */
export function emergyIssues(m: StudioModel): Issue[] {
  if (!emergyInUse(m)) return [];
  const issues: Issue[] = [];
  for (const n of m.nodes) {
    const ref = { kind: 'node' as const, id: n.id };
    if (isSource(n)) {
      const feeds = m.edges.some((e) => e.origin === n.id && !isMoney(m, e));
      if (feeds && n.quality_input === undefined)
        issues.push({
          severity: 'warning',
          code: 'emergy-source',
          message: `“${label(n)}” has no transformity, so the emergy of what it feeds can’t be computed.`,
          ref,
        });
      continue;
    }
    if (n.type === 'sink' || n.output_mode) continue;
    const products = productsOf(m, n);
    if (products.length >= 2 && !products.every((e) => e.output_mode))
      issues.push({
        severity: 'warning',
        code: 'emergy-branch',
        message:
          `“${label(n)}” sends its output down ${products.length} flows: say whether they are a split ` +
          '(emergy divided by energy) or co-products (each carrying all of it).',
        ref,
      });
  }
  return issues;
}

/**
 * The algebra's graph for a model, with each flow's steady rate J from a run.
 * An interaction process (ADR 0018) is a unit of its own, as Odum draws it:
 * its main input flows in (product + used energy), each used-up control flows
 * in by its use pathway, and the product and used energy flow out, so every
 * input's emergy reaches the product. A read-only control carries no energy.
 */
export function toEmergyGraph(m: StudioModel, flows: ReadonlyMap<string, number>): EmergyGraph {
  const J = (id: string | undefined) => (id ? (flows.get(id) ?? 0) : 0);
  const nodes: EmergyGraph['nodes'] = m.nodes.map((n) => ({
    id: n.id,
    kind: isSource(n) ? 'source' : n.type === 'sink' ? 'sink' : 'unit',
    ...(n.quality_input !== undefined ? { transformity: n.quality_input } : {}),
    ...(n.output_mode ? { mode: n.output_mode } : {}),
  }));
  const out: EmergyGraph['flows'] = [];
  const inProcess = new Set<string>();
  for (const p of processesOf(m)) {
    const w = pathways(m, p.id);
    if (!p.input || !w.product) continue;
    nodes.push({ id: p.id, kind: 'unit' });
    out.push({ id: `${p.id}:input`, from: p.input, to: p.id, J: J(w.product.id) + J(w.heat?.id) });
    out.push({ id: w.product.id, from: p.id, to: w.product.target, J: J(w.product.id) });
    inProcess.add(w.product.id);
    if (w.heat) {
      out.push({ id: w.heat.id, from: p.id, to: w.heat.target, J: J(w.heat.id) });
      inProcess.add(w.heat.id);
    }
    for (const [control, use] of w.uses) {
      out.push({ id: use.id, from: control, to: p.id, J: J(use.id) });
      inProcess.add(use.id);
    }
  }
  for (const e of m.edges) {
    if (inProcess.has(e.id) || isMoney(m, e)) continue;
    out.push({
      id: e.id,
      from: e.origin,
      to: e.target,
      J: J(e.id),
      ...(e.output_mode ? { mode: e.output_mode } : {}),
    });
  }
  return { nodes, flows: out };
}

export interface RunEmergy {
  graph: EmergyGraph;
  result: EmergyResult;
  /** Products whose transformity is below their main input's (Odum's energy hierarchy). */
  hierarchy: HierarchyProblem[];
}

/** Emergy by the algebra on a run's flows (at one time, read as steady). */
export function emergyOfRun(m: StudioModel, flows: ReadonlyMap<string, number>): RunEmergy {
  const graph = toEmergyGraph(m, flows);
  const result = emergyByAlgebra(graph);
  return { graph, result, hierarchy: hierarchyProblems(graph, result) };
}

/**
 * Control lines: Odum's feedback pathways as objects on the diagram. A
 * control line says "this flow's rate reads that node's level": it carries
 * nothing and draws nothing down. On a plain gated flow it stands for one of
 * the flow's `control_node(s)`; on an interaction process (ADR 0018) for one
 * of the process's controls. Drawing one wires the node into the flow's
 * equation, deleting one unwires it, and its shape is diagram data the
 * kernel never sees.
 *
 * Operations return a new model and never mutate their input. This module
 * imports no other model operations, so `ops.ts` can use it.
 */
import { findProcess, removeControl } from './processes.ts';
import { logicFor } from './catalogue.ts';
import {
  cloneModel,
  controlsOf,
  setControls,
  type EdgeLogic,
  type ModelEdge,
  type Point,
  type StudioModel,
} from './types.ts';

/** One control line: into a plain flow's gate (`edge`) or a process's chevron (`process`). */
export interface ControlLine {
  on: 'edge' | 'process';
  /** The flow's or the process's id. */
  id: string;
  /** The node whose level is read. */
  node: string;
}

/** The kernel takes up to eight controls on one interaction (its ADR 0008). */
export const MAX_CONTROLS = 8;

/** Logics that multiply in any number of controls. */
const MANY: readonly EdgeLogic[] = ['interaction'];
/** Logics that read exactly one control. */
const ONE: readonly EdgeLogic[] = ['ratio', 'subtract', 'limit'];
/** Logics that cannot run without a control: with the last one gone, the flow is linear. */
const NEEDS: readonly EdgeLogic[] = ['interaction', 'ratio', 'subtract'];

/**
 * Whether dropping a symbol onto this flow wires it into the flow's own
 * equation: a flow whose logic reads controls, and not a process's pathway.
 * Any other flow becomes an interaction process instead (ADR 0018).
 */
export function acceptsControl(e: ModelEdge): boolean {
  return !e.visual?.process && (MANY.includes(e.logic) || ONE.includes(e.logic));
}

/** Wire `node` into a gated flow's equation as one more control, or say why not. */
export function addFlowControl(
  m: StudioModel,
  edgeId: string,
  node: string
): { model: StudioModel; refused?: string } {
  const e = m.edges.find((x) => x.id === edgeId);
  const refuse = (refused: string) => ({ model: m, refused });
  if (!e) return refuse(`There is no flow “${edgeId}”.`);
  if (!m.nodes.some((n) => n.id === node)) return refuse(`There is no symbol “${node}”.`);
  if (!acceptsControl(e))
    return refuse(`“${e.id}” has no gate to read a control: make it an interaction first.`);
  if (node === e.origin) return refuse(`“${e.id}” can't read its own origin as a control.`);
  const have = controlsOf(e);
  if (have.includes(node)) return refuse(`“${e.id}” already reads ${node}.`);
  if (ONE.includes(e.logic) && have.length)
    return refuse(
      `A ${logicFor(e.logic).label.toLowerCase()} flow reads one control: delete the line from ${have[0]} first.`
    );
  if (have.length >= MAX_CONTROLS)
    return refuse(`An interaction reads at most ${MAX_CONTROLS} controls.`);
  const next = cloneModel(m);
  setControls(
    next.edges.find((x) => x.id === edgeId)!,
    [...have, node]
  );
  return { model: next };
}

/**
 * Take `node` out of a flow's controls, in place, with its line's bend. A
 * flow left without the control its logic needs falls back to linear.
 */
export function unwire(e: ModelEdge, node: string): void {
  const have = controlsOf(e);
  if (!have.includes(node)) return;
  const left = have.filter((c) => c !== node);
  setControls(e, left);
  if (left.length === 0 && NEEDS.includes(e.logic)) e.logic = 'linear';
  setBend(e, node, null);
}

/** Delete a control line: the node no longer feeds the flow's or process's equation. */
export function removeControlLine(m: StudioModel, line: ControlLine): StudioModel {
  if (line.on === 'process') return removeControl(m, line.id, line.node);
  const e = m.edges.find((x) => x.id === line.id);
  if (!e || !controlsOf(e).includes(line.node)) return m;
  const next = cloneModel(m);
  unwire(
    next.edges.find((x) => x.id === line.id)!,
    line.node
  );
  return next;
}

/** Whether a control line is still in the model. */
export function hasControlLine(m: StudioModel, line: ControlLine): boolean {
  if (line.on === 'process')
    return !!findProcess(m, line.id)?.controls.some((c) => c.node === line.node);
  const e = m.edges.find((x) => x.id === line.id);
  return !!e && !e.visual?.process && controlsOf(e).includes(line.node);
}

/** A control line's hand-drawn bend, as an offset from its gate or chevron; undefined when drawn by default. */
export function controlBend(m: StudioModel, line: ControlLine): Point | undefined {
  if (line.on === 'process')
    return findProcess(m, line.id)?.controls.find((c) => c.node === line.node)?.bend;
  return m.edges.find((x) => x.id === line.id)?.visual?.control_bends?.[line.node];
}

/** Set a control line's bend, or (null) go back to the default curve. */
export function setControlBend(m: StudioModel, line: ControlLine, bend: Point | null): StudioModel {
  if (!hasControlLine(m, line)) return m;
  const next = cloneModel(m);
  if (line.on === 'process') {
    // Diagram data only: the process's flows don't change, so no sync is needed.
    const c = findProcess(next, line.id)!.controls.find((x) => x.node === line.node)!;
    if (bend) c.bend = { x: Math.round(bend.x), y: Math.round(bend.y) };
    else delete c.bend;
    return next;
  }
  setBend(
    next.edges.find((x) => x.id === line.id)!,
    line.node,
    bend
  );
  return next;
}

function setBend(e: ModelEdge, node: string, bend: Point | null): void {
  const bends = { ...e.visual?.control_bends };
  if (bend) bends[node] = { x: Math.round(bend.x), y: Math.round(bend.y) };
  else delete bends[node];
  const { control_bends: _, ...rest } = e.visual ?? {};
  const visual = Object.keys(bends).length ? { ...rest, control_bends: bends } : rest;
  if (Object.keys(visual).length) e.visual = visual;
  else delete e.visual;
}

/** Follow a node's rename in a flow's bends, in place. */
export function renameBend(e: ModelEdge, from: string, to: string): void {
  const b = e.visual?.control_bends;
  if (!b?.[from]) return;
  b[to] = b[from];
  delete b[from];
}

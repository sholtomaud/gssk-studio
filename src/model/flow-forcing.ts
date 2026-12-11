/**
 * Forcing on a flow is deprecated (issue #74, ADR 0024). A rate that changes
 * over time is, in Odum's terms, nearly always an input nobody drew: the sun
 * behind evaporation, the insurer behind a yearly bill. The studio still
 * loads and runs a flow's forcing (the kernel supports it), but no longer
 * offers it, and `convertFlowForcing` draws the cause instead: a **forced
 * source** carrying the same waveform, read by the flow as a control.
 *
 * The rewrite keeps the run's results, by the kernel's own formulas:
 *
 * - linear, J = k(t)·Q_origin, becomes interaction, J = 1·Q_origin·Q_driver;
 * - interaction, J = k(t)·Q_origin·ΠQ_c, gains the driver as one more control;
 * - constant, J = k(t), becomes ratio, J = 1·Q_driver / Q_unit, over a
 *   constant of 1 per time unit, so the origin is still drawn down by J.
 *
 * Other logics (limit, threshold, ratio, reversible, subtract) don't factor
 * k out as a product of node levels, so they are left for a person to redraw.
 * A pathway of an interaction process takes its controls from the process,
 * so it is left too. `tests/kernel/flow-forcing.test.ts` holds each
 * conversion's run equal to the original's.
 */
import { uniqueId } from './ids.ts';
import { inputKey } from './provenance.ts';
import { processesOf } from './processes.ts';
import { cloneModel, controlsOf, setControls, type ModelEdge, type StudioModel } from './types.ts';

/** The kernel multiplies at most this many controls (GSSK_MAX_CONTROL_NODES). */
const MAX_CONTROLS = 8;

/** The constant a converted constant-rate flow divides by: 1 per time unit. */
export const TIME_UNIT_ID = 'per_time_unit';

/** Why a forced flow can't be converted automatically, or undefined when it can. */
export function convertBlocker(e: ModelEdge): string | undefined {
  if (!e.forcing) return 'it has no forcing';
  if (e.visual?.process)
    return 'it is a pathway of an interaction process: add the driver as a control of the process';
  if (e.logic === 'interaction' && controlsOf(e).length >= MAX_CONTROLS)
    return `an interaction multiplies at most ${MAX_CONTROLS} controls`;
  if (e.logic !== 'linear' && e.logic !== 'interaction' && e.logic !== 'constant')
    return `its rate k doesn't factor out of ${e.logic} logic`;
  return undefined;
}

const allIds = (m: StudioModel) =>
  new Set([
    ...m.nodes.map((n) => n.id),
    ...m.edges.map((e) => e.id),
    ...m._diagram.boundaries.map((b) => b.id),
    ...(m._diagram.groups ?? []).map((g) => g.id),
    ...processesOf(m).map((p) => p.id),
  ]);

/**
 * Replace a flow's forcing with a forced source that drives it (issue #74).
 * Returns the new model and the driver's id, or undefined when the flow can't
 * be converted (`convertBlocker` says why). Never mutates its input.
 */
export function convertFlowForcing(
  m: StudioModel,
  edgeId: string
): { model: StudioModel; driver: string } | undefined {
  const found = m.edges.find((e) => e.id === edgeId);
  if (!found || convertBlocker(found) !== undefined) return undefined;
  const next = cloneModel(m);
  const e = next.edges.find((x) => x.id === edgeId)!;
  const from = next.nodes.find((n) => n.id === e.origin);
  const to = next.nodes.find((n) => n.id === e.target);
  const mid =
    from && to
      ? { x: (from.visual.x + to.visual.x) / 2, y: (from.visual.y + to.visual.y) / 2 }
      : { x: 0, y: 0 };
  const taken = allIds(next);
  const driver = uniqueId(`${e.id}_driver`, taken);
  taken.add(driver);
  next.nodes.push({
    id: driver,
    type: 'source',
    value: e.params.k,
    forcing: e.forcing!,
    visual: { x: mid.x, y: mid.y - 140, label: `What drives ${e.id}` },
  });

  if (e.logic === 'constant') {
    let unit = next.nodes.find(
      (n) => n.id === TIME_UNIT_ID && n.type === 'constant' && n.value === 1 && !n.forcing
    )?.id;
    if (!unit) {
      unit = uniqueId(TIME_UNIT_ID, taken);
      next.nodes.push({
        id: unit,
        type: 'constant',
        value: 1,
        visual: { x: mid.x + 120, y: mid.y - 140, label: 'Per time unit' },
      });
    }
    e.logic = 'ratio';
    e.params = { k: 1, numerator_node: driver, control_node: unit };
  } else {
    const controls = e.logic === 'interaction' ? controlsOf(e) : [];
    e.logic = 'interaction';
    e.params.k = 1;
    setControls(e, [...controls, driver]);
  }
  delete e.forcing;

  // The forcing's provenance moves with it (NFR-HON-001).
  const from_ = inputKey('edge', e.id, 'forcing');
  const mark = next._provenance?.[from_];
  if (mark && next._provenance) {
    next._provenance = { ...next._provenance, [inputKey('node', driver, 'forcing')]: mark };
    delete next._provenance[from_];
  }
  return { model: next, driver };
}

/** Every forced flow in a model, converted where it can be. */
export function convertAllFlowForcing(m: StudioModel): StudioModel {
  let out = m;
  for (const e of m.edges) {
    if (!e.forcing) continue;
    out = convertFlowForcing(out, e.id)?.model ?? out;
  }
  return out;
}

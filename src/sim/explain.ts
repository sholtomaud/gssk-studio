/**
 * What a run's solver diagnostics mean, in words, with what to try next
 * (issue #36). DOM-free, so the results panel, the assistant and tests read
 * the same explanation.
 *
 * Two different things used to share the name "Solver diverged":
 * - GSSK_WARN_SOLVER_DIVERGENCE: in auto mode the kernel steps with the matrix
 *   exponential and RK4 side by side; when they disagree beyond
 *   solver_tolerance it keeps RK4's result. The run is fine; the faster
 *   method could not be verified on those steps.
 * - GSSK_ERR_DIVERGENCE: a value became NaN or Inf and the run stopped.
 */
import { symbolFor } from '../model/catalogue.ts';
import type { StudioModel } from '../model/types.ts';
import { fastDrains, niceStepBelow, STIFF_K_DT } from '../model/validate.ts';
import type { RunResult } from './run.ts';

/** A one-click change to the run settings, then a re-run. */
export interface RunFix {
  label: string;
  /** What it does and what it costs. */
  title: string;
  config: Partial<StudioModel['config']>;
}

export interface RunExplanation {
  tone: 'good' | 'warning' | 'critical';
  /** The badge. */
  label: string;
  /** One sentence: what happened. */
  summary: string;
  /** Why, where we can tell, and what it means for the numbers. */
  details: string[];
  fixes: RunFix[];
}

const fmt = (v: number) => (Number.isInteger(v) ? v.toLocaleString('en') : `${+v.toPrecision(4)}`);
const quote = (ids: readonly string[], max = 3) => {
  const shown = ids.slice(0, max).map((id) => `“${id}”`);
  const more = ids.length - shown.length;
  return more > 0 ? `${shown.join(', ')} and ${more} more` : shown.join(', ');
};
const nodeLabel = (m: StudioModel, id: string) =>
  m.nodes.find((n) => n.id === id)?.visual.label ?? id;

function steps(m: StudioModel, dt: number): number {
  return Math.max(1, Math.round((m.config.t_end - m.config.t_start) / dt));
}

function halveStep(m: StudioModel): RunFix {
  const dt = m.config.dt / 2;
  return {
    label: 'Halve the step',
    title: `Set the step to ${fmt(dt)} and run again: ${fmt(steps(m, dt))} steps, about twice as long.`,
    config: { dt },
  };
}

const USE_RK4: RunFix = {
  label: 'Run with rk4',
  title:
    'Set the method to rk4 and run again. RK4 is what auto falls back to; it skips the cross-check.',
  config: { method: 'rk4' },
};

/** Why auto's cross-check tends to fail on this model, from what it contains (SPEC §17 K-2, K-7). */
export function fallbackReasons(m: StudioModel): string[] {
  const reasons: string[] = [];
  const forced = [
    ...m.nodes.filter((n) => n.forcing).map((n) => n.id),
    ...m.edges.filter((e) => e.forcing).map((e) => e.id),
  ];
  if (forced.length)
    reasons.push(
      `${quote(forced)} ${forced.length === 1 ? 'is' : 'are'} forced. The matrix exponential holds forcing constant across a step, so it disagrees with RK4 wherever the forcing changes (kernel request K-7). Use rk4 for forced models.`
    );
  const composites = m.nodes.filter((n) => symbolFor(n.type).composite).map((n) => n.id);
  const limits = m.edges.filter((e) => e.logic === 'limit').map((e) => e.id);
  if (composites.length || limits.length)
    reasons.push(
      `${quote([...composites, ...limits])} ${composites.length + limits.length === 1 ? 'uses' : 'use'} composite or limit logic, which the matrix exponential only approximates (kernel request K-2).`
    );
  const nonlinear = m.edges
    .filter((e) => ['interaction', 'threshold', 'ratio', 'subtract'].includes(e.logic))
    .map((e) => e.id);
  if (!reasons.length && nonlinear.length)
    reasons.push(
      `${quote(nonlinear)} ${nonlinear.length === 1 ? 'is a nonlinear flow' : 'are nonlinear flows'}: the two methods drift apart on them when the step is large compared with how fast the flow changes.`
    );
  return reasons;
}

/** Likely causes of a NaN/Inf, most specific first. */
export function blowUpCauses(m: StudioModel, culprits: readonly string[] = []): string[] {
  const causes: string[] = [];
  const dt = m.config.dt;
  const stiff = fastDrains(m).filter((d) => d.k * dt > STIFF_K_DT);
  const first = stiff[0];
  if (first)
    causes.push(
      `The step is too coarse for a fast storage: “${first.edge}” drains “${nodeLabel(m, first.storage)}” at k = ${fmt(first.k)}, so k·dt = ${fmt(first.k * dt)}. Each step overshoots, and the overshoot grows. Use a step of ${fmt(niceStepBelow(1 / first.k))} or less (below 1/k).`
    );
  const negative = m.edges.filter((e) => e.params.k < 0).map((e) => e.id);
  if (negative.length)
    causes.push(
      `${quote(negative)} ${negative.length === 1 ? 'has' : 'have'} a negative k, which turns a drain into exponential growth.`
    );
  const touching = (ids: readonly string[]) =>
    m.edges.filter(
      (e) =>
        ['interaction', 'ratio'].includes(e.logic) &&
        (ids.length === 0 ||
          ids.includes(e.id) ||
          ids.includes(e.origin) ||
          ids.includes(e.target) ||
          ids.some((id) => e.params.control_node === id || e.params.control_nodes?.includes(id)))
    );
  const products = touching(culprits);
  if (products.length)
    causes.push(
      `${quote(products.map((e) => e.id))} ${products.length === 1 ? 'multiplies or divides' : 'multiply or divide'} storages. A product that feeds back into what it multiplies grows faster than exponentially unless a limit or a drain holds it; a ratio blows up when its divisor reaches zero.`
    );
  causes.push(
    'Units: every rate k is per unit of model time. A rate measured per day in a model stepping in years is 365 times too large (SPEC §5.5).'
  );
  return causes;
}

/** The whole explanation for a run's status line. `m` is the model that was run. */
export function explainRun(r: RunResult, m: StudioModel): RunExplanation {
  const d = r.diagnostics;
  const man = r.manifest;
  const b = d.blowUp;
  if (b) {
    const culprits = [...b.nodes, ...b.flows];
    // Everything downstream goes non-finite in the same step: name the likeliest source.
    const more = (n: number) => (n > 1 ? ` and ${n - 1} more` : '');
    const where = b.nodes.length
      ? ` in “${nodeLabel(m, b.nodes[0]!)}”${more(b.nodes.length)}`
      : b.flows.length
        ? ` in flow “${b.flows[0]}”${more(b.flows.length)}`
        : '';
    const fixes: RunFix[] = [];
    const stiff = fastDrains(m)[0];
    if (stiff && stiff.k * m.config.dt > STIFF_K_DT) {
      const dt = niceStepBelow(1 / stiff.k);
      fixes.push({
        label: `Use step ${fmt(dt)}`,
        title: `Set the step to ${fmt(dt)}, below 1/k of the fastest drain, and run again: ${fmt(steps(m, dt))} steps.`,
        config: { dt },
      });
    }
    fixes.push(halveStep(m));
    if (m.config.method === 'euler') fixes.push(USE_RK4);
    return {
      tone: 'critical',
      label: `Blew up at t = ${fmt(b.t)}${where}`,
      summary: `At step ${fmt(b.step)} of ${fmt(man.steps)} (t = ${fmt(b.t)}) a value became infinite or not a number${where}, so the run stopped. The chart shows the run up to t = ${fmt(b.lastGoodT)}.`,
      details: [
        ...(b.nodes.length || b.flows.length
          ? [
              `Went to NaN/Inf at that step, likeliest source first: ${[
                ...(b.nodes.length
                  ? [
                      quote(
                        b.nodes.map((id) => nodeLabel(m, id)),
                        6
                      ),
                    ]
                  : []),
                ...(b.flows.length ? [`flows ${quote(b.flows, 6)}`] : []),
              ].join('; ')}.`,
            ]
          : []),
        'Likely causes:',
        ...blowUpCauses(m, culprits).map((c) => `• ${c}`),
      ],
      fixes,
    };
  }
  if (d.fallbackSteps > 0) {
    const all = d.fallbackSteps === man.steps;
    return {
      tone: 'warning',
      label: all
        ? 'Auto used RK4 on every step'
        : `Auto used RK4 on ${fmt(d.fallbackSteps)} of ${fmt(man.steps)} steps`,
      summary: `Nothing failed: on those steps the results come from RK4, as good as an rk4 run. In auto mode the kernel steps with the matrix exponential and RK4 side by side, and keeps RK4's result when the two disagree beyond the tolerance${d.firstFallbackT !== null ? `, first at t = ${fmt(d.firstFallbackT)}` : ''}. The faster method could not be checked there.`,
      details: [
        ...fallbackReasons(m),
        'The shaded strip on the time axis marks those steps. To silence this, run with rk4; to bring the two methods closer, use a smaller step.',
      ],
      fixes: [USE_RK4, halveStep(m)],
    };
  }
  return {
    tone: 'good',
    label: 'Solver OK',
    summary:
      man.method === 'auto'
        ? 'The matrix exponential and RK4 agreed within the tolerance on every step.'
        : `Every step completed with ${man.method}; no value became infinite or not a number.`,
    details: [],
    fixes: [],
  };
}

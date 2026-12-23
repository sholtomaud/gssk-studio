/**
 * Model checks the editor runs on every change (FR-VAL-001). They catch
 * what the kernel would reject — and say so in words, pointing at the node or
 * flow at fault — plus the shapes that load but rarely mean what was meant.
 * The kernel remains the authority: a model that passes here can still be
 * refused by GSSK_Init, and the run reports that verbatim.
 */
import pin from '../../vendor/gssk/GSSK_PIN.json' with { type: 'json' };
import { carrierProblems, findCarrier } from './carriers.ts';
import { looseFlows, looseGaps } from './flows.ts';
import { moneyDoubt, rateProblems, rates, unratedMeetings } from './money.ts';
import { logicFor, symbolFor } from './catalogue.ts';
import { transactionProblems } from './transactions.ts';
import { assumedCount } from './provenance.ts';
import { processesOf, processGaps } from './processes.ts';
import { canForceNode, forcingProblems } from './forcing.ts';
import { convertBlocker } from './flow-forcing.ts';
import { capacityProblems } from './capacity.ts';
import { billingProblems } from './billing.ts';
import { unitIssues } from './unit-checks.ts';
import { emergyIssues } from './emergy/model.ts';
import { interactionIssues } from './interactions/check.ts';
import { portProblems } from './blocks.ts';
import { controlsOf, type StudioModel } from './types.ts';

/** An info item is neither wrong nor risky, only worth knowing (an assumed value, ADR 0016). */
export type Severity = 'error' | 'warning' | 'info';

export interface Issue {
  severity: Severity;
  code: string;
  message: string;
  ref?: { kind: 'node' | 'edge' | 'config'; id: string };
  /**
   * An error that blocks fitting (calibration, the iterate loop, acceptance)
   * but not a plain run, so the model can still be explored: unit and
   * dimension errors (issue #62).
   */
  blocks?: 'fit';
}

/** Steps above this make the browser run long enough to look hung (NFR-PERF-002). */
export const MAX_STEPS = 500_000;

const ID_RE = /^[A-Za-z0-9_.-]+$/;

/**
 * k·dt above this on a linear drain makes a fixed step overshoot: Euler
 * oscillates past 1 and blows up past 2, RK4 blows up past about 2.8.
 */
export const STIFF_K_DT = 1;

export interface FastDrain {
  edge: string;
  storage: string;
  k: number;
}

/**
 * Linear flows out of a storage, fastest first: their k sets the shortest
 * time scale (1/k) a fixed step must resolve (issue #36).
 */
export function fastDrains(m: StudioModel): FastDrain[] {
  const storages = new Set(m.nodes.filter((n) => symbolFor(n.type).holdsState).map((n) => n.id));
  return m.edges
    .filter((e) => e.logic === 'linear' && storages.has(e.origin) && e.params.k > 0)
    .map((e) => ({ edge: e.id, storage: e.origin, k: e.params.k }))
    .sort((a, b) => b.k - a.k);
}

/** A round step no longer than `max`: 1, 2 or 5 × 10ⁿ. */
export function niceStepBelow(max: number): number {
  const p = 10 ** Math.floor(Math.log10(max));
  for (const f of [5, 2, 1]) if (f * p <= max) return f * p;
  return p;
}

/** The pinned kernel, named in messages about what it does today. */
const KERNEL_VERSION = pin.version;

export function validate(m: StudioModel): Issue[] {
  const issues: Issue[] = [];
  const err = (code: string, message: string, ref?: Issue['ref']) =>
    issues.push({ severity: 'error', code, message, ...(ref ? { ref } : {}) });
  const warn = (code: string, message: string, ref?: Issue['ref']) =>
    issues.push({ severity: 'warning', code, message, ...(ref ? { ref } : {}) });

  if (m.nodes.length === 0) err('empty', 'Add at least one symbol to the diagram.');

  const nodeIds = new Set<string>();
  for (const n of m.nodes) {
    const ref = { kind: 'node' as const, id: n.id };
    if (!n.id || n.id.length > 63 || !ID_RE.test(n.id)) {
      err('node-id', `“${n.id}” is not a usable id: use letters, digits, _ . - (max 63).`, ref);
    }
    if (nodeIds.has(n.id)) err('node-dup', `Two nodes are called “${n.id}”.`, ref);
    nodeIds.add(n.id);
    if (symbolFor(n.type).composite && n.id.length > 29) {
      warn('composite-id', `“${n.id}” is long for a ${n.type}: member ids truncate at 29.`, ref);
    }
    if (!Number.isFinite(n.value)) err('node-value', `“${n.id}” has no numeric value.`, ref);
    if (n.forcing) {
      if (!canForceNode(n.type)) {
        err(
          'forcing-node',
          n.type === 'storage'
            ? `Storage “${n.id}” cannot be forced: its level is the integral of its flows. Force a source or a flow into it.`
            : `A ${symbolFor(n.type).label.toLowerCase()} cannot be forced; only sources, constants and switches (an on/off pattern) can.`,
          ref
        );
      }
      for (const p of forcingProblems(n.forcing)) err('forcing', `“${n.id}”: ${p}.`, ref);
      // ADR 0023: the pattern goes in as the switch's sensor, so there is no room for another.
      if (n.type === 'switch' && m.edges.filter((e) => e.target === n.id).length > 1) {
        err(
          'pattern-sensor',
          `Switch “${n.id}” has an on/off pattern and a sensor: keep one flow in (what it passes), or remove the pattern to switch on the sensor.`,
          ref
        );
      }
    }
  }

  const edgeIds = new Set<string>();
  const touched = new Set<string>();
  for (const e of m.edges) {
    const ref = { kind: 'edge' as const, id: e.id };
    if (!e.id || e.id.length > 63 || !ID_RE.test(e.id)) {
      err('edge-id', `Flow id “${e.id}” is not usable.`, ref);
    }
    if (edgeIds.has(e.id) || nodeIds.has(e.id))
      err('edge-dup', `The id “${e.id}” is used twice.`, ref);
    edgeIds.add(e.id);
    for (const end of [e.origin, e.target]) {
      if (!nodeIds.has(end))
        err('edge-end', `Flow “${e.id}” connects to a missing node “${end}”.`, ref);
      touched.add(end);
    }
    if (!Number.isFinite(e.params.k)) err('edge-k', `Flow “${e.id}” needs a numeric rate k.`, ref);
    if (e.forcing) {
      for (const p of forcingProblems(e.forcing)) err('forcing', `Flow “${e.id}”: ${p}.`, ref);
      // Issue #74, ADR 0024: still run, no longer offered; Convert draws the cause.
      const blocker = convertBlocker(e);
      warn(
        'flow-forcing',
        blocker === undefined
          ? `Flow “${e.id}” is forced, which is deprecated: Convert draws what drives it as a forced source.`
          : `Flow “${e.id}” is forced, which is deprecated: drive it from a source, a switch or an interaction (it can't be converted automatically: ${blocker}).`,
        ref
      );
    }

    const spec = logicFor(e.logic);
    const controls = controlsOf(e);
    const control = controls[0];
    for (const c of controls) {
      touched.add(c);
      if (!nodeIds.has(c)) {
        err('control-missing', `Flow “${e.id}” is controlled by a missing node “${c}”.`, ref);
      }
    }
    // A ratio's numerator is read like a control (issue #74's converted constant flows).
    const numerator = e.params.numerator_node;
    if (numerator !== undefined) {
      touched.add(numerator);
      if (!nodeIds.has(numerator))
        err('control-missing', `Flow “${e.id}” reads a missing node “${numerator}”.`, ref);
    }
    if (e.params.control_node !== undefined && e.params.control_nodes !== undefined)
      err('controls-both', `Flow “${e.id}” names both control_node and control_nodes.`, ref);
    if (controls.length > 1 && e.logic !== 'interaction')
      err(
        'controls-many',
        `Only an interaction multiplies several controls; ${spec.label.toLowerCase()} flow “${e.id}” takes one.`,
        ref
      );
    if (controls.length > 8)
      err(
        'controls-many',
        `Flow “${e.id}” multiplies more than eight controls, the kernel's limit.`,
        ref
      );
    const threshold = e.params.threshold;
    for (const need of spec.needs) {
      if (need === 'control_node' && control === undefined) {
        err('control-needed', `${spec.label} flow “${e.id}” needs a control node.`, ref);
      }
      if (need === 'threshold' && (threshold === undefined || !Number.isFinite(threshold))) {
        err('threshold-needed', `Threshold flow “${e.id}” needs a threshold θ.`, ref);
      }
      if (need === 'control_or_threshold' && control === undefined && !((threshold ?? 0) > 0)) {
        err('limit-needed', `Limit flow “${e.id}” needs a control node or a threshold C > 0.`, ref);
      }
    }

    const target = m.nodes.find((n) => n.id === e.target);
    if (
      target &&
      (target.type === 'source' || target.type === 'constant') &&
      e.logic !== 'reversible'
    ) {
      warn(
        'into-source',
        `Flow “${e.id}” runs into ${target.type} “${target.id}”, which holds a fixed value.`,
        ref
      );
    }
    const origin = m.nodes.find((n) => n.id === e.origin);
    if (origin?.type === 'sink' && e.logic !== 'reversible') {
      warn(
        'out-of-sink',
        `Flow “${e.id}” leaves the heat sink “${origin.id}”; degraded energy does no further work.`,
        ref
      );
    }
  }

  // Loose flows (FR-EDIT-017, ADR 0019): drawn, not yet in the model the kernel runs.
  for (const f of looseFlows(m)) {
    const ref = { kind: 'edge' as const, id: f.id };
    if (edgeIds.has(f.id) || nodeIds.has(f.id))
      err('edge-dup', `The id “${f.id}” is used twice.`, ref);
    const gaps = looseGaps(f);
    err(
      'flow-loose',
      gaps.length
        ? `Flow “${f.id}” has no ${gaps.map((g) => g.replace(/^an? /, '')).join(' or ')}: drag its loose ${gaps.length > 1 ? 'ends' : 'end'} onto a symbol. Until then the kernel does not see it.`
        : `Flow “${f.id}” is not connected.`,
      ref
    );
    for (const end of [f.origin, f.target])
      if (end !== undefined && !nodeIds.has(end))
        err('edge-end', `Flow “${f.id}” connects to a missing node “${end}”.`, ref);
  }

  // Energetic types and transactions (FR-TYP-001, FR-TRX-001).
  const carrierIds = new Set<string>();
  for (const c of m.carriers ?? []) {
    const cref = { kind: 'config' as const, id: `carrier:${c.id}` };
    if (!c.id || !ID_RE.test(c.id)) err('carrier-id', `Carrier id “${c.id}” is not usable.`, cref);
    if (carrierIds.has(c.id)) err('carrier-dup', `Two carriers are called “${c.id}”.`, cref);
    carrierIds.add(c.id);
    for (const p of carrierProblems(c)) {
      (p.severity === 'error' ? err : warn)('carrier', `Carrier “${c.id}”: ${p.text}.`, cref);
    }
  }
  const undeclared = (id: string | undefined, ref: Issue['ref'], what: string) => {
    // A currency code is built in (ADR 0053): only other carriers need declaring.
    if (id !== undefined && !carrierIds.has(id) && !findCarrier(m, id))
      warn(
        'carrier-undeclared',
        `${what} carries “${id}”, which is not in the model's carriers: add it with a unit or currency.`,
        ref
      );
  };
  for (const n of m.nodes) {
    undeclared(n.carrier, { kind: 'node', id: n.id }, `“${n.visual.label ?? n.id}”`);
    if (n.type === 'exchange')
      warn(
        'exchange-node',
        `The kernel's exchange node moves nothing in GSSK ${KERNEL_VERSION} (K-9): put a Transaction on the flow and add its money counter-flow instead.`,
        { kind: 'node', id: n.id }
      );
  }
  for (const e of m.edges) {
    const ref = { kind: 'edge' as const, id: e.id };
    undeclared(e.carrier, ref, `Flow “${e.id}”`);
    if (e.visual?.transaction) {
      const partner = e.coupled_edge ? m.edges.find((x) => x.id === e.coupled_edge) : undefined;
      for (const p of transactionProblems(m, e)) {
        const message = `${p[0]!.toUpperCase()}${p.slice(1)}.`;
        err('transaction', message, ref);
        // The counter-flow shares the problem, so both glow (FR-VAL-002).
        if (partner && partner.id !== e.id)
          err('transaction', message, { kind: 'edge', id: partner.id });
      }
    } else if (e.coupled_edge !== undefined) {
      const p = m.edges.find((x) => x.id === e.coupled_edge);
      // A pair whose transaction is on the other flow is checked there.
      if (!p)
        err(
          'coupled-missing',
          `Flow “${e.id}” is paired with a missing flow “${e.coupled_edge}” (K-10).`,
          ref
        );
      else if (p.id === e.id) err('coupled-self', `Flow “${e.id}” is paired with itself.`, ref);
      else if (p.coupled_edge !== e.id)
        err(
          'coupled-oneway',
          `Flow “${e.id}” is paired with “${p.id}”, which does not pair back.`,
          ref
        );
    }
  }

  // Money as fiat or crypto (issue #72, ADR 0021): a guessed or missing currency, and
  // currencies that meet without a rate, are flagged instead of silently added.
  for (const f of [...m.edges, ...looseFlows(m)]) {
    const doubt = moneyDoubt(m, f);
    if (doubt) warn('money-unset', `Flow “${f.id}”: ${doubt}.`, { kind: 'edge', id: f.id });
  }
  for (const r of rates(m)) {
    const problems = rateProblems(r);
    if (problems.length)
      warn('rate', `Exchange rate ${r.base}→${r.quote}: ${problems.join('; ')}.`, {
        kind: 'config',
        id: `rate:${r.id}`,
      });
  }
  for (const x of unratedMeetings(m)) {
    const n = m.nodes.find((y) => y.id === x.node);
    warn(
      'money-mixed',
      `“${n?.visual.label ?? x.node}” takes money in ${x.codes.join(' and ')}, with no exchange rate between them: add one under Exchange rates (select nothing).`,
      { kind: 'node', id: x.node }
    );
  }

  for (const n of m.nodes) {
    if (m.nodes.length > 1 && !touched.has(n.id)) {
      warn('isolated', `“${n.visual.label ?? n.id}” is not connected to anything.`, {
        kind: 'node',
        id: n.id,
      });
    }
  }

  const c = m.config;
  const cref = { kind: 'config' as const, id: 'config' };
  if (!(c.dt > 0)) err('dt', 'The time step must be greater than zero.', cref);
  if (!(c.t_end > c.t_start)) err('span', 'The end time must be after the start time.', cref);
  if (c.dt > 0 && c.t_end > c.t_start && (c.t_end - c.t_start) / c.dt > MAX_STEPS) {
    err(
      'steps',
      `That is more than ${MAX_STEPS.toLocaleString('en')} steps: lengthen the step or shorten the run.`,
      cref
    );
  }
  if (c.method === 'auto' && (m.nodes.some((n) => n.forcing) || m.edges.some((e) => e.forcing))) {
    // Kernel request K-7 (SPEC §17): auto's dual-solver check fails on forced models.
    warn(
      'forcing-auto',
      'Forced models disagree with the auto method’s solver check on nearly every step: choose rk4.',
      cref
    );
  }
  const fastest = fastDrains(m)[0];
  if (fastest && c.dt > 0 && fastest.k * c.dt > STIFF_K_DT) {
    // Issue #36: catch a too-coarse step before the run oscillates or blows up.
    const label = (id: string) => m.nodes.find((n) => n.id === id)?.visual.label ?? id;
    warn(
      'stiff',
      `Flow “${fastest.edge}” drains “${label(fastest.storage)}” at k = ${fastest.k}, so a step of ${c.dt} is ${+(fastest.k * c.dt).toPrecision(3)}× its time scale (1/k): the run can oscillate or blow up. Use a step of ${niceStepBelow(1 / fastest.k)} or less.`,
      { kind: 'edge', id: fastest.edge }
    );
  }
  // Storage capacity kinds (issue #84, ADR 0025).
  for (const p of capacityProblems(m))
    (p.severity === 'error' ? err : warn)('capacity', p.message, p.ref);

  // Billed transactions (issue #79, ADR 0032): a tariff, a period the step resolves, priceable usage.
  for (const p of billingProblems(m))
    (p.severity === 'error' ? err : warn)(
      'billing',
      `${p.message[0]!.toUpperCase()}${p.message.slice(1)}.`,
      { kind: 'edge', id: p.edge }
    );

  // Interaction processes (ADR 0018): complete, and a divisor or subtraction takes one control.
  for (const p of processesOf(m)) {
    const name = p.label ?? p.id;
    const gaps = processGaps(p);
    if (gaps.length)
      issues.push({
        severity: 'warning',
        code: 'process-incomplete',
        message: `Interaction “${name}” needs ${gaps.join(', ')} before it has flows.`,
      });
    if (p.op !== 'product' && p.controls.length > 1)
      issues.push({
        severity: 'error',
        code: 'process-controls',
        message: `Interaction “${name}” ${p.op === 'divide' ? 'divides' : 'subtracts'} by one control; it has ${p.controls.length}.`,
      });
  }

  // Units and dimensions (issue #62): errors here block fitting, not running.
  issues.push(...unitIssues(m));

  // Emergy (issue #76, ADR 0046): branchings labelled, sources with a transformity.
  issues.push(...emergyIssues(m));

  // Which flows can interact (issue #75, ADR 0049): mechanism and conservation, not units alone.
  issues.push(...interactionIssues(m));

  // Connections to placed building blocks (ADR 0017): ports and their carriers.
  issues.push(...portProblems(m));

  // NFR-HON-002: say how much of the model rests on the assistant's guesses.
  const assumed = assumedCount(m);
  if (assumed) {
    issues.push({
      severity: 'info',
      code: 'assumed',
      message: `${assumed} value${assumed === 1 ? ' was' : 's were'} set by the assistant and ${assumed === 1 ? 'is' : 'are'} not from data: edit ${assumed === 1 ? 'it' : 'them'} or calibrate to replace ${assumed === 1 ? 'it' : 'them'}.`,
    });
  }
  return issues;
}

/** Errors that stop a run. A unit error (`blocks: 'fit'`) does not: it stops fitting. */
export function hasErrors(issues: readonly Issue[]): boolean {
  return issues.some((i) => i.severity === 'error' && i.blocks !== 'fit');
}

/** Every error that stops a fit: those that stop a run, and unit and dimension errors (#62). */
export function fitErrors(issues: readonly Issue[]): Issue[] {
  return issues.filter((i) => i.severity === 'error');
}

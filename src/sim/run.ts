/**
 * Run a studio model to its end time on the kernel (FR-SIM-001). Runs are
 * whole: the worker integrates t_start → t_end, records a bounded number of
 * samples, and the UI plays the result back (ADR 0004). Nothing here touches
 * the DOM, so it runs the same in a worker, in Node and in tests.
 */
import { outsideBoundaries } from '../viz/pulses.ts';
import { ceilingOf, refusedNodeId } from '../model/capacity.ts';
import { billedTransactions, dueNodeId, owedNodeId } from '../model/billing.ts';
import { symbolFor } from '../model/catalogue.ts';
import { assumedCount } from '../model/provenance.ts';
import { sourceCounts, type SourceCounts } from '../model/blocks.ts';
import { canonicalJson, toKernelModel } from '../model/kernel-json.ts';
import type { NodeType, StudioModel } from '../model/types.ts';
import { bindingsInManifest, type ManifestBinding } from '../data/bindings.ts';
import { rollupsInManifest } from '../data/rollup.ts';
import { streamsOf, type StreamRef } from '../devices/observations.ts';
import {
  ERR_DIVERGENCE,
  GsskError,
  sha256Hex,
  type GsskInstance,
  type GsskKernel,
} from './gssk.ts';

/** Samples kept per series; the final state is always kept exactly. */
export const MAX_SAMPLES = 2000;

/** Fallback spans kept per run; past this, later steps extend the last span. */
export const MAX_FALLBACK_SPANS = 200;

export interface NodeSeries {
  /** The studio node id (for a composite, its instance id, not the member's). */
  id: string;
  label: string;
  type: NodeType;
  holdsState: boolean;
  /** Drawn outside every boundary of a model that has one: another system (FR-RES-007). */
  outside?: boolean;
  /** Kernel state column the series reads. */
  column: number;
  values: Float64Array;
}

export interface FlowSeries {
  id: string;
  /** The studio nodes it runs from and to. */
  origin: string;
  target: string;
  /** A sensor sits on this flow, so its rate is offered as a chart series (FR-EDIT-010). */
  sensed: boolean;
  values: Float64Array;
  /**
   * What the flow has moved since the start, at each sample (trapezoidal over
   * every step, not just the kept samples): read as amounts per period on the
   * chart, so a lump paid once a month shows as a pulse (FR-RES-007).
   */
  total: Float64Array;
}

/** What a run was, so it can be reproduced and cited (NFR-HON-001). */
export interface RunManifest {
  kernelVersion: string;
  kernelSha256: string;
  /** SHA-256 of the canonical kernel JSON: the model, not its layout. */
  modelHash: string;
  method: string;
  t_start: number;
  t_end: number;
  dt: number;
  steps: number;
  samples: number;
  /** The kernel RNG seed: jitter forcing draws from it, so it is part of the run's identity. */
  seed: string;
  /** Inputs the assistant set that nobody has replaced: how much of the result rests on guesses (ADR 0016). */
  assumedInputs: number;
  /**
   * How many inputs rest on cited data, calibration or assumption, and how
   * many have no source at all (ADR 0017).
   */
  inputSources?: SourceCounts;
  /**
   * Steps whose result came from RK4 because auto mode's cross-check failed:
   * which method produced the numbers (NFR-HON-001). 0 outside auto mode.
   */
  rk4FallbackSteps: number;
  /** Steps actually taken: fewer than `steps` when the run blew up. */
  stepsTaken: number;
  /** Device streams the model's observations hold (issue #103); absent when none. */
  streams?: StreamRef[];
  /** Inputs and observations set from data-source series, with each response's hash (issue #52). */
  bindings?: ManifestBinding[];
  /** Groups' roll-ups: members, rule, weights, and the check against a macro series (issue #54). */
  rollups?: Record<string, unknown>[];
}

/** A run that stopped on NaN or Inf (GSSK_ERR_DIVERGENCE). */
export interface BlowUp {
  /** The step that failed (1-based) and its end time. */
  step: number;
  t: number;
  /** Studio nodes whose level went to NaN/Inf (for a composite, its instance id). */
  nodes: string[];
  /** Studio flows whose rate went to NaN/Inf. */
  flows: string[];
  /** Time of the last sample kept: results run up to here. */
  lastGoodT: number;
}

export interface RunDiagnostics {
  /** False if the auto-mode cross-check failed at any step, or the run blew up. */
  solverConfident: boolean;
  /**
   * Steps where auto mode's matrix-exponential and RK4 disagreed beyond
   * solver_tolerance, so the kernel kept RK4's result
   * (GSSK_WARN_SOLVER_DIVERGENCE). Not a failure: the run continued.
   */
  fallbackSteps: number;
  /** Time at the end of the first such step; null if none. */
  firstFallbackT: number | null;
  /** [from, to] time spans covered by fallback steps, merged when consecutive. */
  fallbackSpans: [number, number][];
  /** Set when the run stopped on NaN/Inf; the result holds what came before. */
  blowUp: BlowUp | null;
  maxConservationError: number;
}

export interface RunResult {
  manifest: RunManifest;
  times: Float64Array;
  nodes: NodeSeries[];
  flows: FlowSeries[];
  /** Final value per studio node id. */
  final: Record<string, number>;
  /**
   * For each hard-capped storage, the inflow it has refused so far (issue #84):
   * the level of its hidden refusal sink. Empty when no storage has a hard cap.
   */
  refused?: { id: string; values: Float64Array }[];
  /**
   * For each billed transaction (issue #79), by its money flow: the amount
   * owed and not yet billed, and the bill due and not yet paid, at each sample.
   */
  bills?: { id: string; owed: Float64Array; due: Float64Array }[];
  diagnostics: RunDiagnostics;
  elapsedMs: number;
}

/**
 * The kernel column that represents each studio node. A composite expands at
 * init into members; it is represented by its body (or its only member).
 */
export function columnsFor(model: StudioModel, inst: GsskInstance): Map<string, number> {
  const cols = new Map<string, number>();
  const members = new Map<string, { index: number; role: string }[]>();
  inst.nodeIds.forEach((id, i) => {
    const owner = inst.nodeComposite(i);
    if (owner) {
      const list = members.get(owner) ?? [];
      list.push({ index: i, role: inst.nodeRole(i) });
      members.set(owner, list);
    } else {
      cols.set(id, i);
    }
  });
  for (const n of model.nodes) {
    const list = members.get(n.id);
    if (!list?.length) continue;
    const body = list.find((m) => m.role === 'body') ?? list[0];
    if (body) cols.set(n.id, body.index);
  }
  return cols;
}

/**
 * A run in progress (FR-SIM-005). It owns its kernel instance and advances
 * in time-boxed chunks, so the worker can report progress between chunks and
 * a cancel takes effect at the next one. `close()` frees the instance; it is
 * safe to call twice.
 */
export class RunSession {
  readonly steps: number;
  private readonly started = performance.now();
  private readonly kernel: GsskKernel;
  private readonly model: StudioModel;
  private readonly modelHash: string;
  private readonly seed: string;
  private inst: GsskInstance | null;
  private readonly t0: number;
  private readonly dt: number;
  private readonly tEnd: number;
  private readonly stride: number;
  private readonly nodes: NodeSeries[];
  private readonly flows: FlowSeries[];
  private readonly flowCols: number[];
  private readonly refused: { id: string; column: number; values: Float64Array }[];
  private readonly bills: {
    id: string;
    owedCol: number;
    dueCol: number;
    owed: Float64Array;
    due: Float64Array;
  }[];
  private readonly times: Float64Array;
  private readonly state: Float64Array;
  private readonly flowBuf: Float64Array;
  /** Each kernel edge's rate at the end of the last step, and its total since the start. */
  private readonly prevFlow: Float64Array;
  private readonly flowTotal: Float64Array;
  private sample = 0;
  private step = 0;
  private confident = true;
  private fallbackSteps = 0;
  private firstFallbackT: number | null = null;
  private readonly fallbackSpans: [number, number][] = [];
  private blowUp: BlowUp | null = null;
  private maxCons = 0;

  private constructor(kernel: GsskKernel, model: StudioModel, json: string, modelHash: string) {
    this.kernel = kernel;
    this.model = model;
    this.modelHash = modelHash;
    const inst = kernel.init(json);
    this.inst = inst;
    this.seed = inst.seed;
    this.t0 = inst.tStart;
    this.tEnd = inst.tEnd;
    this.dt = inst.dt;
    this.steps = Math.max(1, Math.round((this.tEnd - this.t0) / this.dt));
    this.stride = Math.max(1, Math.ceil(this.steps / (MAX_SAMPLES - 1)));
    const samples = Math.floor(this.steps / this.stride) + 1 + (this.steps % this.stride ? 1 : 0);

    const cols = columnsFor(model, inst);
    this.nodes = model.nodes.flatMap((n) => {
      const column = cols.get(n.id);
      if (column === undefined) return [];
      return [
        {
          id: n.id,
          label: n.visual.label ?? n.id,
          type: n.type,
          holdsState: symbolFor(n.type).holdsState,
          ...(outsideBoundaries(model._diagram.boundaries, n.visual) ? { outside: true } : {}),
          column,
          values: new Float64Array(samples),
        },
      ];
    });
    const edgeCols = model.edges
      .map((e) => ({
        id: e.id,
        origin: e.origin,
        target: e.target,
        sensed: e.visual?.sensor === true,
        column: inst.edgeIds.indexOf(e.id),
      }))
      .filter((e) => e.column >= 0);
    this.flows = edgeCols.map((e) => ({
      id: e.id,
      origin: e.origin,
      target: e.target,
      sensed: e.sensed,
      values: new Float64Array(samples),
      total: new Float64Array(samples),
    }));
    this.flowCols = edgeCols.map((e) => e.column);
    this.refused = model.nodes.flatMap((n) => {
      if (n._capacity_kind !== 'hard' || ceilingOf(n) === undefined) return [];
      const column = inst.nodeIds.indexOf(refusedNodeId(n.id));
      return column < 0 ? [] : [{ id: n.id, column, values: new Float64Array(samples) }];
    });
    this.bills = billedTransactions(model).flatMap((b) => {
      const owedCol = inst.nodeIds.indexOf(owedNodeId(b.money.id));
      const dueCol = inst.nodeIds.indexOf(dueNodeId(b.money.id));
      if (owedCol < 0 || dueCol < 0) return [];
      return [
        {
          id: b.money.id,
          owedCol,
          dueCol,
          owed: new Float64Array(samples),
          due: new Float64Array(samples),
        },
      ];
    });
    this.times = new Float64Array(samples);
    this.state = new Float64Array(inst.nodeIds.length);
    this.flowBuf = new Float64Array(inst.edgeIds.length);
    this.prevFlow = new Float64Array(inst.edgeIds.length);
    this.flowTotal = new Float64Array(inst.edgeIds.length);
    this.record(this.t0);
  }

  static async start(kernel: GsskKernel, model: StudioModel): Promise<RunSession> {
    const json = canonicalJson(toKernelModel(model));
    return new RunSession(kernel, model, json, await sha256Hex(json));
  }

  /** Finished: every step taken, or stopped by a blow-up. */
  get done(): boolean {
    return this.step >= this.steps || this.blowUp !== null;
  }

  /** Steps taken so far. */
  get progress(): number {
    return this.step;
  }

  private get live(): GsskInstance {
    if (!this.inst) throw new Error('Run already closed');
    return this.inst;
  }

  private record(t: number): void {
    const inst = this.live;
    inst.stateInto(this.state);
    inst.flowsInto(this.flowBuf);
    this.times[this.sample] = t;
    for (const s of this.nodes) s.values[this.sample] = this.state[s.column] ?? NaN;
    for (const s of this.refused) s.values[this.sample] = this.state[s.column] ?? NaN;
    for (const b of this.bills) {
      b.owed[this.sample] = this.state[b.owedCol] ?? NaN;
      b.due[this.sample] = this.state[b.dueCol] ?? NaN;
    }
    this.flows.forEach((f, i) => {
      const c = this.flowCols[i] ?? -1;
      f.values[this.sample] = this.flowBuf[c] ?? NaN;
      f.total[this.sample] = this.flowTotal[c] ?? NaN;
    });
    this.sample++;
  }

  /** Step until done or about `budgetMs` has passed; returns steps taken so far. */
  advance(budgetMs = Infinity): number {
    const inst = this.live;
    const deadline = performance.now() + budgetMs;
    while (!this.done) {
      // Check the clock every 64 steps: reading it costs more than a small step.
      for (let k = 0; k < 64 && this.step < this.steps; k++) {
        const s = ++this.step;
        let fellBack: boolean;
        try {
          fellBack = inst.step(this.dt);
        } catch (err) {
          if (!(err instanceof GsskError) || err.status !== ERR_DIVERGENCE) throw err;
          this.stopOnBlowUp(s);
          return this.step;
        }
        if (fellBack) this.noteFallback(s);
        this.accumulate();
        this.confident &&= inst.solverConfident();
        const ce = Math.abs(inst.conservationError());
        if (Number.isFinite(ce)) this.maxCons = Math.max(this.maxCons, ce);
        if (s % this.stride === 0 || s === this.steps) this.record(this.t0 + s * this.dt);
      }
      if (performance.now() >= deadline) break;
    }
    return this.step;
  }

  /**
   * Add this step's movement along each flow: the mean of its rates at either
   * end, × dt. The kernel reports no rates before the first step, so that one
   * uses the rate at its end.
   */
  private accumulate(): void {
    const now = this.live.flowsInto(this.flowBuf);
    const first = this.step === 1;
    for (let i = 0; i < now.length; i++) {
      const a = first ? (now[i] ?? 0) : (this.prevFlow[i] ?? 0);
      const b = now[i] ?? 0;
      this.flowTotal[i] = (this.flowTotal[i] ?? 0) + 0.5 * (a + b) * this.dt;
      this.prevFlow[i] = b;
    }
  }

  private noteFallback(s: number): void {
    this.fallbackSteps++;
    const from = this.t0 + (s - 1) * this.dt;
    const to = this.t0 + s * this.dt;
    this.firstFallbackT ??= to;
    const last = this.fallbackSpans.at(-1);
    // Consecutive steps share a span; past the cap, later ones stretch the last.
    if (
      last &&
      (Math.abs(last[1] - from) < this.dt * 1e-6 || this.fallbackSpans.length >= MAX_FALLBACK_SPANS)
    )
      last[1] = to;
    else this.fallbackSpans.push([from, to]);
  }

  /**
   * GSSK_ERR_DIVERGENCE: name what went to NaN/Inf, then stop. The samples
   * recorded so far are kept, so the run shows how it got there (issue #36).
   */
  private stopOnBlowUp(s: number): void {
    const inst = this.live;
    inst.stateInto(this.state);
    inst.flowsInto(this.flowBuf);
    const bad = (v: number | undefined) => v === undefined || !Number.isFinite(v);
    const studioNode = new Map<number, string>();
    for (const n of this.nodes) studioNode.set(n.column, n.id);
    const nodes = new Set<string>();
    inst.nodeIds.forEach((id, i) => {
      if (!bad(this.state[i])) return;
      nodes.add(studioNode.get(i) ?? (inst.nodeComposite(i) || id));
    });
    // Everything downstream goes non-finite in the same step, so lead with the
    // storages that were already largest: the likeliest source of the blow-up.
    const last = this.sample - 1;
    const rank = (id: string): [number, number] => {
      const n = this.nodes.find((x) => x.id === id);
      const v = Math.abs(n?.values[last] ?? 0);
      return [n?.holdsState ? 1 : 0, Number.isFinite(v) ? v : 0];
    };
    const ranked = [...nodes].sort((a, b) => {
      const [sa, va] = rank(a);
      const [sb, vb] = rank(b);
      return sb - sa || vb - va;
    });
    const flows = this.flows.flatMap((f, i) =>
      bad(this.flowBuf[this.flowCols[i] ?? -1]) ? [f.id] : []
    );
    this.blowUp = {
      step: s,
      t: this.t0 + s * this.dt,
      nodes: ranked,
      flows,
      lastGoodT: this.times[this.sample - 1] ?? this.t0,
    };
    this.confident = false;
  }

  /** The finished run. Closes the session. */
  result(): RunResult {
    if (!this.done) throw new Error('Run not finished');
    const n = this.sample;
    const final: Record<string, number> = {};
    for (const s of this.nodes) final[s.id] = s.values[n - 1] ?? NaN;
    const result: RunResult = {
      manifest: {
        kernelVersion: this.kernel.info.version,
        kernelSha256: this.kernel.info.sha256,
        modelHash: this.modelHash,
        method: this.model.config.method,
        t_start: this.t0,
        t_end: this.tEnd,
        dt: this.dt,
        steps: this.steps,
        samples: n,
        seed: this.seed,
        assumedInputs: assumedCount(this.model),
        inputSources: sourceCounts(this.model),
        rk4FallbackSteps: this.fallbackSteps,
        stepsTaken: this.blowUp ? this.blowUp.step - 1 : this.step,
        ...(streamsOf(this.model).length ? { streams: streamsOf(this.model) } : {}),
        ...(bindingsInManifest(this.model).length
          ? { bindings: bindingsInManifest(this.model) }
          : {}),
        ...(rollupsInManifest(this.model).length ? { rollups: rollupsInManifest(this.model) } : {}),
      },
      times: this.times.subarray(0, n),
      nodes: this.nodes.map((x) => ({ ...x, values: x.values.subarray(0, n) })),
      flows: this.flows.map((x) => ({
        ...x,
        values: x.values.subarray(0, n),
        total: x.total.subarray(0, n),
      })),
      final,
      refused: this.refused.map((x) => ({ id: x.id, values: x.values.subarray(0, n) })),
      ...(this.bills.length
        ? {
            bills: this.bills.map((b) => ({
              id: b.id,
              owed: b.owed.subarray(0, n),
              due: b.due.subarray(0, n),
            })),
          }
        : {}),
      diagnostics: {
        solverConfident: this.confident && this.fallbackSteps === 0,
        fallbackSteps: this.fallbackSteps,
        firstFallbackT: this.firstFallbackT,
        fallbackSpans: this.fallbackSpans,
        blowUp: this.blowUp,
        maxConservationError: this.maxCons,
      },
      elapsedMs: performance.now() - this.started,
    };
    this.close();
    return result;
  }

  close(): void {
    this.inst?.free();
    this.inst = null;
  }
}

/** A whole run in one call: for tests, the self-test and small models. */
export async function runModel(kernel: GsskKernel, model: StudioModel): Promise<RunResult> {
  const session = await RunSession.start(kernel, model);
  try {
    session.advance();
    return session.result();
  } finally {
    session.close();
  }
}

/** Index of the sample nearest time t (times ascending). */
export function sampleAt(times: Float64Array, t: number): number {
  let lo = 0;
  let hi = times.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((times[mid] ?? 0) < t) lo = mid + 1;
    else hi = mid;
  }
  if (lo > 0 && Math.abs((times[lo - 1] ?? 0) - t) <= Math.abs((times[lo] ?? 0) - t)) return lo - 1;
  return lo;
}

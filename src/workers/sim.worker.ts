/**
 * The `sim` worker (SPEC §4). Verifies the pinned kernel against its SHA-256
 * before instantiating it (NFR-KER-001) and runs models off the UI thread.
 */
import wasmUrl from '../../vendor/gssk/gssk.wasm?url';
import pinJson from '../../vendor/gssk/GSSK_PIN.json' with { type: 'json' };
import { GsskKernel, type GsskPin, type KernelInfo } from '../sim/gssk.ts';
import { RunSession, runModel, type RunResult } from '../sim/run.ts';
import type { StudioModel } from '../model/types.ts';
import {
  CalibrationSession,
  type CalibrationOptions,
  type CalibrationResult,
} from '../fit/calibrate.ts';
import type { FitParamSpec } from '../fit/parameters.ts';
import { ShapeSession, type ShapeComparison, type ShapeOptions } from '../fit/shapes.ts';
import { elasticities, type Elasticity } from '../fit/sensitivity.ts';
import {
  PosteriorSession,
  priorPredictive,
  type BandSeries,
  type PosteriorOptions,
  type PosteriorResult,
} from '../fit/posterior.ts';
import type { Prior } from '../fit/bayes.ts';
import { ensembleModel, type EnsembleOptions, type EnsembleResult } from '../sim/ensemble.ts';
import { expose, type Endpoint } from './rpc.ts';

const pin = pinJson as GsskPin;
let kernel: Promise<GsskKernel> | null = null;

function getKernel(): Promise<GsskKernel> {
  kernel ??= (async () => {
    const res = await fetch(wasmUrl);
    if (!res.ok) throw new Error(`gssk.wasm: HTTP ${res.status}`);
    return GsskKernel.load(await res.arrayBuffer(), pin);
  })();
  // A failed load is not cached, so a retry fetches again.
  kernel.catch(() => (kernel = null));
  return kernel;
}

/**
 * The run in progress (FR-SIM-005). One at a time: starting a run closes any
 * other, so a run abandoned by a closed screen cannot leak its instance.
 */
let session: { token: number; run: RunSession } | null = null;
let nextToken = 1;

function current(token: number): RunSession {
  if (!session || session.token !== token) throw new Error('That run was cancelled or replaced.');
  return session.run;
}

/** The calibration in progress (FR-CAL-001); one at a time, like runs. */
let calibration: { token: number; cal: CalibrationSession } | null = null;

function currentCalibration(token: number): CalibrationSession {
  if (!calibration || calibration.token !== token)
    throw new Error('That calibration was cancelled or replaced.');
  return calibration.cal;
}

/** The posterior sampling in progress (#66); one at a time. */
let posterior: { token: number; s: PosteriorSession } | null = null;

function currentPosterior(token: number): PosteriorSession {
  if (!posterior || posterior.token !== token)
    throw new Error('That sampling was cancelled or replaced.');
  return posterior.s;
}

/** The shape comparison in progress (issue #32); one at a time. */
let shapes: { token: number; s: ShapeSession } | null = null;

function currentShapes(token: number): ShapeSession {
  if (!shapes || shapes.token !== token)
    throw new Error('That shape comparison was cancelled or replaced.');
  return shapes.s;
}

export interface ShapeProgress {
  done: number;
  total: number;
  finished: boolean;
}

export interface CalibrationProgress {
  iteration: number;
  maxIterations: number;
  sse: number;
  done: boolean;
}

export interface RunProgress {
  step: number;
  steps: number;
  done: boolean;
}

const api = {
  async kernelInfo(): Promise<KernelInfo> {
    return (await getKernel()).info;
  },
  async run(model: StudioModel): Promise<RunResult> {
    return runModel(await getKernel(), model);
  },
  /** Start a run to advance in chunks; returns its token and step count. */
  async begin(model: StudioModel): Promise<{ token: number; steps: number }> {
    const run = await RunSession.start(await getKernel(), model);
    session?.run.close();
    session = { token: nextToken++, run };
    return { token: session.token, steps: run.steps };
  },
  /** Step for about `budgetMs`, then report where the run is. */
  advance(token: number, budgetMs: number): RunProgress {
    const run = current(token);
    const step = run.advance(budgetMs);
    return { step, steps: run.steps, done: run.done };
  },
  finish(token: number): RunResult {
    const result = current(token).result();
    session = null;
    return result;
  },
  async calibrateBegin(
    model: StudioModel,
    specs: FitParamSpec[],
    maxIterations: number,
    options: CalibrationOptions = {}
  ): Promise<number> {
    const cal = new CalibrationSession(await getKernel(), model, specs, maxIterations, options);
    calibration = { token: nextToken++, cal };
    return calibration.token;
  },
  calibrateAdvance(token: number, budgetMs: number): CalibrationProgress {
    const cal = currentCalibration(token);
    cal.advance(budgetMs);
    return { ...cal.progress, done: cal.done };
  },
  calibrateFinish(token: number): CalibrationResult {
    const result = currentCalibration(token).result();
    calibration = null;
    return result;
  },
  /** Prior predictive check (#66): runs from the priors, banded against the data. */
  async priorPredictive(
    model: StudioModel,
    specs: FitParamSpec[],
    options: PosteriorOptions & { samples?: number }
  ): Promise<{ bands: BandSeries[]; samples: number; failed: number; priors: Prior[] }> {
    return priorPredictive(await getKernel(), model, specs, options);
  },
  async posteriorBegin(
    model: StudioModel,
    specs: FitParamSpec[],
    options: PosteriorOptions
  ): Promise<number> {
    const s = new PosteriorSession(await getKernel(), model, specs, options);
    posterior = { token: nextToken++, s };
    return posterior.token;
  },
  posteriorAdvance(
    token: number,
    budgetMs: number
  ): { step: number; total: number; done: boolean } {
    const s = currentPosterior(token);
    s.advance(budgetMs);
    return { ...s.progress, done: s.done };
  },
  posteriorFinish(token: number): PosteriorResult {
    const r = currentPosterior(token).result();
    posterior = null;
    return r;
  },
  posteriorCancel(token: number): void {
    if (posterior?.token === token) posterior = null;
  },
  calibrateCancel(token: number): void {
    if (calibration?.token === token) calibration = null;
  },
  async shapesBegin(
    model: StudioModel,
    nodeId: string,
    options: ShapeOptions = {}
  ): Promise<number> {
    const s = new ShapeSession(await getKernel(), model, nodeId, options);
    shapes = { token: nextToken++, s };
    return shapes.token;
  },
  shapesAdvance(token: number, budgetMs: number): ShapeProgress {
    const s = currentShapes(token);
    s.advance(budgetMs);
    return { ...s.progress, finished: s.done };
  },
  shapesFinish(token: number): ShapeComparison {
    const result = currentShapes(token).result();
    shapes = null;
    return result;
  },
  shapesCancel(token: number): void {
    if (shapes?.token === token) shapes = null;
  },
  async sensitivity(model: StudioModel, targets: string[]): Promise<Elasticity[]> {
    return elasticities(await getKernel(), model, targets);
  },
  /** One kernel call: every run, then the envelope (FR-ENS-001). */
  async ensemble(model: StudioModel, opts: EnsembleOptions): Promise<EnsembleResult> {
    return ensembleModel(await getKernel(), model, opts);
  },
  cancel(token: number): void {
    if (session?.token === token) {
      session.run.close();
      session = null;
    }
  },
};

export type SimApi = typeof api;

expose(api, self as unknown as Endpoint);

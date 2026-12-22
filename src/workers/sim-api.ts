/**
 * The sim worker's API (SPEC §4), given a way to get the pinned kernel. The
 * browser worker (`sim.worker.ts`) fetches and verifies the wasm; a Node
 * worker (benchmarks, kernel tests of the pool, #59) reads it from disk.
 */
import { GsskKernel, type KernelInfo } from '../sim/gssk.ts';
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
import type { IdentifiabilityReport } from '../fit/identifiability.ts';
import { profileParam, type Profile, type ProfileOptions } from '../fit/profile.ts';
import { forecastModel, type ForecastOptions, type ForecastResult } from '../fit/forecast.ts';
import { ensembleModel, type EnsembleOptions, type EnsembleResult } from '../sim/ensemble.ts';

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

export function createSimApi(getKernel: () => Promise<GsskKernel>) {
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
    /** A forecast with bands from a calibration's result (#64). */
    async forecast(
      calibration: Pick<
        CalibrationResult,
        'params' | 'uncertainty' | 'fits' | 'holdoutFrom' | 'model'
      >,
      options: ForecastOptions
    ): Promise<ForecastResult> {
      return forecastModel(await getKernel(), calibration, options);
    },
    /** Identifiability of the chosen values at their starting point (#63). */
    async calibrateScreen(
      model: StudioModel,
      specs: FitParamSpec[],
      options: CalibrationOptions = {}
    ): Promise<IdentifiabilityReport> {
      return new CalibrationSession(await getKernel(), model, specs, 0, options).screen();
    },
    /** Profile likelihood of one value, the others refitted (#63). */
    async profile(
      model: StudioModel,
      specs: FitParamSpec[],
      spec: FitParamSpec,
      options: ProfileOptions = {}
    ): Promise<Profile> {
      return profileParam(await getKernel(), model, specs, spec, options);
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
    async sensitivity(
      model: StudioModel,
      targets: string[],
      edgeIds?: string[]
    ): Promise<Elasticity[]> {
      return elasticities(await getKernel(), model, targets, edgeIds);
    },
    /** A whole calibration in one call: a pool's start (#59). */
    async calibrate(
      model: StudioModel,
      specs: FitParamSpec[],
      maxIterations: number,
      options: CalibrationOptions = {}
    ): Promise<CalibrationResult> {
      const cal = new CalibrationSession(await getKernel(), model, specs, maxIterations, options);
      cal.advance(Infinity);
      while (!cal.done) cal.advance(Infinity);
      return cal.result();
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
  return api;
}

export type SimApiOf = ReturnType<typeof createSimApi>;

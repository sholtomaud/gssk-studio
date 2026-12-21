/**
 * Profile likelihood (#63, deferred in #45/ADR 0020): is a parameter bounded
 * by the data at all? Fix it at values around its fitted one, refit every
 * other chosen parameter at each (real kernel runs), and record the misfit.
 *
 * With Gaussian residuals and the variance estimated, the profile deviance is
 * D(x) = n ln(SSE(x) / SSE_min). A side is **bounded** when D rises above the
 * χ²₁ 95 % point (3.84) within the range; the 95 % profile interval is where
 * D stays below it (Venzon & Moolgavkar 1988; Raue et al. 2009). A parameter
 * whose D never reaches it in the whole range is **flat**: the data do not
 * pin it down, whatever the linearised standard error says.
 */
import type { StudioModel } from '../model/types.ts';
import { cloneModel } from '../model/types.ts';
import type { GsskKernel } from '../sim/gssk.ts';
import { CalibrationSession, type CalibrationOptions } from './calibrate.ts';
import { clamp, getParam, keyOf, resolveParam, setParam, type FitParamSpec } from './parameters.ts';

/** χ²₁ at 95 %. */
export const CHI2_1_95 = 3.841458820694124;

export interface ProfileOptions extends CalibrationOptions {
  /** Range: × and ÷ this factor on a log scale; ± (factor − 1)·max(|x|, 1) on a linear one. Default 10. */
  factor?: number;
  /** Points, odd so the fitted value is one. Default 9. */
  points?: number;
  /** Iterations of each refit. Default 30. */
  maxIterations?: number;
}

export interface ProfilePoint {
  value: number;
  /** NaN when the kernel could not run there. */
  sse: number;
  deviance: number;
}

export interface Profile {
  key: string;
  label: string;
  /** The others refitted at each point. */
  refitted: string[];
  n: number;
  points: ProfilePoint[];
  threshold: number;
  bounded: { lo: boolean; hi: boolean };
  flat: boolean;
  /** The 95 % profile interval, by linear interpolation; null where a side is unbounded. */
  interval: [number | null, number | null];
  /** Kernel runs used. */
  runs: number;
}

export function profileParam(
  kernel: GsskKernel,
  model: StudioModel,
  specs: readonly FitParamSpec[],
  spec: FitParamSpec,
  options: ProfileOptions = {}
): Profile {
  const key = keyOf(spec);
  const p = resolveParam(model, spec);
  if (!p) throw new Error(`“${key}” is not something calibration can fit in this model.`);
  const x0 = getParam(model, key) ?? NaN;
  const others = specs.filter((s) => keyOf(s) !== key);
  const factor = options.factor ?? 10;
  const count = Math.max(3, Math.round(options.points ?? 9) | 1);
  const maxIterations = options.maxIterations ?? 30;
  const { factor: _f, points: _p, maxIterations: _m, ...calOptions } = options;
  const values = Array.from({ length: count }, (_, i) => {
    const t = (2 * i) / (count - 1) - 1;
    const v =
      p.scale === 'log' ? x0 * factor ** t : x0 + t * (factor - 1) * Math.max(Math.abs(x0), 1);
    return clamp(p, v);
  });
  let runs = 0;
  let n = 0;
  const sses = values.map((v) => {
    const m = cloneModel(model);
    setParam(m, key, v);
    try {
      if (others.length === 0) {
        const cal = new CalibrationSession(kernel, m, [spec], 0, calOptions);
        runs += 1;
        n = cal.residualCount;
        return cal.progress.sse;
      }
      const cal = new CalibrationSession(kernel, m, others, maxIterations, calOptions);
      cal.advance(Infinity);
      while (!cal.done) cal.advance(Infinity);
      const r = cal.result();
      runs += r.runs;
      n = cal.residualCount;
      return r.sseAfter;
    } catch {
      return NaN;
    }
  });
  const finite = sses.filter(Number.isFinite);
  const best = Math.min(...finite);
  const points = values.map((value, i) => {
    const sse = sses[i]!;
    return { value, sse, deviance: Number.isFinite(sse) ? n * Math.log(sse / best) : NaN };
  });
  const mid = (count - 1) / 2;
  const centre = points.reduce(
    (b, q, i) => (Number.isFinite(q.deviance) && q.deviance < points[b]!.deviance ? i : b),
    mid
  );
  const crossing = (dir: -1 | 1): number | null => {
    for (let i = centre; i + dir >= 0 && i + dir < count; i += dir) {
      const a = points[i]!;
      const b = points[i + dir]!;
      if (!Number.isFinite(b.deviance)) return null;
      if (b.deviance > CHI2_1_95) {
        const f = (CHI2_1_95 - a.deviance) / (b.deviance - a.deviance);
        return a.value + f * (b.value - a.value);
      }
    }
    return null;
  };
  const lo = crossing(-1);
  const hi = crossing(1);
  return {
    key,
    label: p.label,
    refitted: others.map(keyOf),
    n,
    points,
    threshold: CHI2_1_95,
    bounded: { lo: lo !== null, hi: hi !== null },
    flat: points.every((q) => !(q.deviance > CHI2_1_95)),
    interval: [lo, hi],
    runs,
  };
}

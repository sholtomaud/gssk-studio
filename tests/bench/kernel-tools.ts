/**
 * The assistant's kernel tools outside the browser (issue #61): runs and
 * calibration on the pinned kernel, as the studio's worker does them, and the
 * fit a `fit` criterion checks. Used by the replay test and scripts/bench.ts.
 */
import type { RunOptions } from '../../src/assistant/bench.ts';
import { CalibrationSession, trajectories } from '../../src/fit/calibrate.ts';
import { fitSeries } from '../../src/fit/stats.ts';
import type { StudioModel } from '../../src/model/types.ts';
import { explainRun } from '../../src/sim/explain.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel } from '../../src/sim/run.ts';

export function kernelTools(kernel: GsskKernel): Pick<RunOptions, 'tools' | 'nse'> {
  return {
    tools: {
      run: async (m) => {
        const r = await runModel(kernel, m);
        return {
          runId: r.manifest.modelHash.slice(0, 12),
          steps: r.manifest.steps,
          method: r.manifest.method,
          assumedInputs: r.manifest.assumedInputs,
          solverConfident: r.diagnostics.solverConfident,
          solver: explainRun(r, m).summary,
          final: Object.fromEntries(
            Object.entries(r.final).map(([k, v]) => [k, Number(v.toPrecision(6))])
          ),
        };
      },
      calibrate: async (m, ids, iterations) => {
        const cal = new CalibrationSession(kernel, m, ids, iterations);
        while (!cal.done) cal.advance(0);
        return cal.result();
      },
    },
    nse: (m: StudioModel, observation: string) => {
      const obs = m._observations?.find((o) => o.id === observation);
      const target = obs?.target;
      if (!obs || !target) return undefined;
      try {
        const run = trajectories(kernel, m, [target]);
        return fitSeries(run.times, run.series.get(target)!, obs.times, obs.values).nse;
      } catch {
        return undefined;
      }
    },
  };
}

/**
 * Two synthetic repeats of the toilet cistern (issue #101): each calibrated on
 * its own readings, compared in one spread table. Repeat 1 is the example's
 * own synthetic ruler readings; repeat 2 is the model itself with a faster
 * float valve, read to the nearest 0.5 cm, so its calibration should find
 * that faster valve.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CalibrationSession } from '../../src/fit/calibrate.ts';
import { interpolate } from '../../src/fit/stats.ts';
import {
  addRepeat,
  modelForRepeat,
  recordCalibration,
  spreadTable,
  spreadTableLatex,
  startExperiment,
} from '../../src/measure/experiment.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
let m: StudioModel;
const FAST_REFILL = 0.05;

beforeAll(async () => {
  kernel = await loadKernel();
  const cistern = cloneModel(EXAMPLES.find((e) => e.id === 'cistern')!.model);
  m = startExperiment(cistern, { when: '2026-12-01', site: 'Household A' }, 'Cistern worksheet');
  m = { ...m, _experiment: { ...m._experiment!, fit: { params: ['refill'], holdoutFrom: 175 } } };

  // Repeat 2: the model's own run with a faster float valve, read off a ruler.
  const truth = cloneModel(cistern);
  truth.edges.find((e) => e.id === 'refill')!.params.k = FAST_REFILL;
  const run = await runModel(kernel, truth);
  const level = run.nodes.find((n) => n.id === 'tank')!.values;
  const times = cistern._observations![0]!.times;
  const values = times.map((t) => Math.round(interpolate(run.times, level, t) / 0.3) * 0.3);
  m = addRepeat(m, { when: '2026-12-08', site: 'Household A' }, [
    { id: 'ruler', name: 'Ruler (repeat 2)', target: 'tank', unit: 'L', times, values },
  ]);

  for (const n of [1, 2]) {
    const e = m._experiment!;
    const cal = new CalibrationSession(kernel, modelForRepeat(m, n), e.fit.params, 80, {
      holdoutFrom: e.fit.holdoutFrom!,
    });
    while (!cal.done) cal.advance(0);
    m = recordCalibration(m, n, cal.result(), `2026-12-0${n}T10:00:00Z`);
  }
});

describe('two repeats of the cistern (issue #101)', () => {
  it('calibrates each repeat on its own readings', () => {
    const [r1, r2] = m._experiment!.repeats;
    expect(r1!.calibration!.params[0]!.key).toBe('edge:refill:params.k');
    expect(r2!.calibration!.params[0]!.after).toBeCloseTo(FAST_REFILL, 2);
    expect(r1!.calibration!.params[0]!.after).not.toBeCloseTo(FAST_REFILL, 2);
    expect(r2!.calibration!.nse!).toBeGreaterThan(0.95);
  });

  it('compares them in one table, with the mean and SD across repeats', () => {
    const t = spreadTable(m._experiment!);
    const refill = t.rows.find((r) => r.key === 'edge:refill:params.k')!;
    expect(refill.n).toBe(2);
    const [a, b] = refill.values as number[];
    expect(refill.mean).toBeCloseTo((a! + b!) / 2, 12);
    expect(refill.sd).toBeCloseTo(Math.abs(a! - b!) / Math.SQRT2, 12);
    expect(spreadTableLatex(m._experiment!)).toContain('\\label{tab:repeats}');
  });

  it('leaves the model’s own rates alone', () => {
    expect(m.edges.find((e) => e.id === 'refill')!.params.k).toBe(0.02);
  });
});

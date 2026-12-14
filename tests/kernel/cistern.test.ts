/**
 * The toilet cistern (issue #92): validation, where tests/kernel/verification.test.ts
 * is verification. Its readings are synthetic, from a cistern that drains by
 * Torricelli's law and fills at a steady rate, which this model can't state
 * (K-17), so the fit carries honest model error.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CalibrationSession, type CalibrationResult } from '../../src/fit/calibrate.ts';
import { candidateParams } from '../../src/fit/parameters.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { cloneModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
let fitted: CalibrationResult;
const cistern = () => cloneModel(EXAMPLES.find((e) => e.id === 'cistern')!.model);

/** The full flush and its refill end before this; the half flush after it is held out. */
const HOLD_OUT_FROM = 175;

beforeAll(async () => {
  kernel = await loadKernel();
  const cal = new CalibrationSession(
    kernel,
    cistern(),
    ['refill', 'node:flush_valve:params.k'],
    80,
    { holdoutFrom: HOLD_OUT_FROM }
  );
  while (!cal.done) cal.advance(0);
  fitted = cal.result();
});

describe('toilet cistern example (issue #92)', () => {
  it('a switch’s rate is something calibration can fit', () => {
    const p = candidateParams(cistern()).find((c) => c.key === 'node:flush_valve:params.k');
    expect(p).toMatchObject({ group: 'rates', scale: 'log', label: 'rate k of Flush valve' });
  });

  it('flushes when the handle is pressed, and the float valve refills it to its setting', async () => {
    const r = await runModel(kernel, cistern());
    const level = r.nodes.find((n) => n.id === 'tank')!.values;
    const bowl = r.nodes.find((n) => n.id === 'bowl')!.values;
    const at = (t: number) => r.times.findIndex((x) => x >= t - 1e-9);
    // Nothing moves before the handle is pressed: a full cistern draws nothing from the mains.
    expect(level[at(9)]).toBeCloseTo(6, 9);
    expect(bowl[at(9)]).toBe(0);
    // A full flush empties most of it; a half flush less.
    const full = bowl[at(14)]!;
    const half = bowl[at(182)]! - bowl[at(179)]!;
    expect(full).toBeGreaterThan(3.5);
    expect(half).toBeGreaterThan(0.5);
    expect(half).toBeLessThan(full);
    // Feedback: the refill slows as the level rises and never passes the setting.
    for (const v of level) expect(v).toBeLessThanOrEqual(6 + 1e-9);
    const rise = (a: number, b: number) => level[at(b)]! - level[at(a)]!;
    expect(rise(20, 40)).toBeGreaterThan(rise(80, 100));
    expect(r.diagnostics.solverConfident).toBe(true);
  });

  it('calibrates the two rates nobody can measure with a ruler, and both are well informed', () => {
    const after = Object.fromEntries(fitted.params!.map((p) => [p.key, p]));
    const refill = after['edge:refill:params.k']!;
    const flush = after['node:flush_valve:params.k']!;
    // A fill valve closing over about 30 s, and a flush valve emptying in a few seconds.
    expect(refill.after).toBeGreaterThan(0.025);
    expect(refill.after).toBeLessThan(0.05);
    expect(flush.after).toBeGreaterThan(0.5);
    expect(flush.after).toBeLessThan(1.2);
    for (const p of [refill, flush]) {
      expect(p.informed, p.key).toBe(true);
      expect(p.se! / p.after, p.key).toBeLessThan(0.15);
    }
    expect(fitted.comparison?.preferredByAic).toBe('calibrated rates');
  });

  it('predicts the held-out half flush better than the starting guesses, but not perfectly', () => {
    const f = fitted.fits[0]!;
    expect(f.after.n).toBe(31);
    expect(f.holdout!.after.n).toBe(23);
    expect(f.after.nse).toBeGreaterThan(0.9);
    expect(f.holdout!.after.nse).toBeGreaterThan(f.holdout!.before.nse);
    expect(f.holdout!.after.nse).toBeGreaterThan(0.5);
    // The model's laws are not the cistern's (linear outflow and a proportional
    // fill valve, where the readings follow √h and a steady valve, K-17): it
    // underpredicts the refill it never saw, which is the point of holding out.
    expect(f.holdout!.after.bias).toBeLessThan(-0.3);
  });
});

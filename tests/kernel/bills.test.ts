import { beforeAll, describe, expect, it } from 'vitest';
import { CalibrationSession } from '../../src/fit/calibrate.ts';
import { ShapeSession, withShape } from '../../src/fit/shapes.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

/**
 * The truth behind the example's synthetic observations (issue #32): a
 * winter-peaking electricity bill, $820 a month on groceries and a $3,000
 * opening balance, observed monthly with noise (±4 % on bills, ±1 % on the
 * balance).
 */
const TRUTH = {
  bill: { mean: 160, amplitude: 70, period: 12, phase: 3 },
  groceries: 820,
  opening: 3000,
};

const HOLDOUT = 24;

describe('the household bills example, calibrated end to end (issue #32)', () => {
  it('starts from guesses, then the data choose the bill’s shape and fit the rest', () => {
    const start = cloneModel(exampleById('bills')!.model);
    // 1. Which shape is the electricity bill? Fitted on two years, the third held out.
    const shapes = new ShapeSession(kernel, start, 'retailer', { holdoutFrom: HOLDOUT });
    while (!shapes.done) shapes.advance();
    const compared = shapes.result();
    expect(compared.preferredByAic).toBe('sine');
    expect(compared.preferredByBic).toBe('sine');
    const sine = compared.shapes[0]!.forcing;
    expect(sine.period).toBeCloseTo(TRUTH.bill.period, 0);
    expect(sine.mean).toBeGreaterThan(TRUTH.bill.mean * 0.9);
    expect(sine.mean).toBeLessThan(TRUTH.bill.mean * 1.1);
    expect(sine.amplitude).toBeGreaterThan(TRUTH.bill.amplitude * 0.8);
    expect(sine.amplitude).toBeLessThan(TRUTH.bill.amplitude * 1.2);
    const shaped: StudioModel = withShape(start, 'retailer', sine);
    expect(shaped._provenance?.['node:retailer:forcing']?.by).toBe('calibration');

    // 2. With the bill's shape in place, fit groceries and the opening balance.
    const cal = new CalibrationSession(
      kernel,
      shaped,
      ['groceries_bill', { key: 'node:bank:value', lo: 0, hi: 10_000 }],
      80,
      { holdoutFrom: HOLDOUT }
    );
    while (!cal.done) cal.advance();
    const r = cal.result();
    const after = (key: string) => r.params!.find((p) => p.key === key)!.after;
    expect(after('edge:groceries_bill:params.k')).toBeGreaterThan(TRUTH.groceries * 0.95);
    expect(after('edge:groceries_bill:params.k')).toBeLessThan(TRUTH.groceries * 1.05);
    expect(after('node:bank:value')).toBeGreaterThan(TRUTH.opening * 0.9);
    expect(after('node:bank:value')).toBeLessThan(TRUTH.opening * 1.1);
    // 3. The third year, never fitted, is now predicted well.
    const bank = r.fits.find((f) => f.target === 'bank')!;
    const bill = r.fits.find((f) => f.target === 'retailer')!;
    expect(bank.holdout!.after.nse).toBeGreaterThan(bank.holdout!.before.nse);
    expect(bill.holdout!.after.nse).toBeGreaterThan(0.8);
    expect(r.model._provenance?.['edge:groceries_bill:params.k']?.by).toBe('calibration');
    expect(r.model._provenance?.['node:bank:value']?.by).toBe('calibration');
  }, 120_000);
});

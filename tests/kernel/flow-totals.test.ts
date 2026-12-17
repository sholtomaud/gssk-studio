import { beforeAll, describe, expect, it } from 'vitest';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

describe('what each flow has moved so far (pulses on the chart)', () => {
  it('keeps a running total per flow that matches the sink it fills', async () => {
    const budget = EXAMPLES.find((e) => e.id === 'budget')!.model;
    const r = await runModel(kernel, budget);
    const rentBill = r.flows.find((f) => f.id === 'rent_bill')!;
    const rent = r.nodes.find((n) => n.id === 'rent')!;
    expect(rentBill.total.length).toBe(r.times.length);
    expect(rentBill.total[0]).toBe(0);
    // 1800 a month for 36 months, into a sink that starts empty.
    expect(rentBill.total.at(-1)).toBeCloseTo(1800 * 36, 3);
    expect(rentBill.total.at(-1)).toBeCloseTo(rent.values.at(-1)!, 3);
  });

  it('totals a renewal paid as a lump once a year', async () => {
    const budget = EXAMPLES.find((e) => e.id === 'budget')!.model;
    const r = await runModel(kernel, budget);
    const ins = r.flows.find((f) => f.id === 'car_insurance_bill')!;
    const sink = r.nodes.find((n) => n.id === 'car_insurance')!;
    // Three years: 1200 each year. The bill steps on again at t = 36, the
    // run's last instant: the trapezoid counts half a step of it, the kernel's
    // RK4 less. Within one step's worth either way; the chart reads a heat
    // sink from its own level, so this only matters for a source's pulses.
    expect(sink.values.at(-1)).toBeCloseTo(3600, 0);
    expect(Math.abs(ins.total.at(-1)! - 3600)).toBeLessThanOrEqual(1200 * budget.config.dt);
  });

  it('totals what a source supplies', async () => {
    const budget = EXAMPLES.find((e) => e.id === 'budget')!.model;
    const r = await runModel(kernel, budget);
    const pay = r.flows.find((f) => f.id === 'pay')!;
    expect(pay.total.at(-1)).toBeCloseTo(5200 * 36, 3);
  });
});

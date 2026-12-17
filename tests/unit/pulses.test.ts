import { describe, expect, it } from 'vitest';
import {
  amountsPerPeriod,
  chartRole,
  defaultPeriod,
  outflowTotal,
  periodAt,
  periodChoices,
} from '../../src/viz/pulses.ts';

const DAY = 86_400;
const MONTH = 2_629_800;

describe('expenses and income as amounts per period (issue: pulses and two axes)', () => {
  it('turns a running total into what was added in each period', () => {
    // A bill of 30 per time unit, accumulated: 0, 30, 60 … 300 over t = 0…10.
    const times = Float64Array.from({ length: 11 }, (_, i) => i);
    const total = Float64Array.from(times, (t) => 30 * t);
    const p = amountsPerPeriod(times, total, 5);
    expect(Array.from(p.starts)).toEqual([0, 5]);
    expect(Array.from(p.ends)).toEqual([5, 10]);
    expect(Array.from(p.amounts)).toEqual([150, 150]);
  });

  it('shows a lump paid once a month as a pulse, not a ramp', () => {
    // 1800 paid at the start of each month, sampled ten times a month.
    const times = Float64Array.from({ length: 31 }, (_, i) => i / 10);
    const total = Float64Array.from(times, (t) => 1800 * Math.min(3, Math.floor(t + 1e-9) + 1));
    const p = amountsPerPeriod(times, total, 1);
    expect(Array.from(p.amounts).map((v) => Math.round(v))).toEqual([1800, 1800, 0]);
  });

  it('keeps a last, shorter period and interpolates between samples', () => {
    const times = Float64Array.from([0, 2, 4, 7]);
    const total = Float64Array.from([0, 20, 40, 70]);
    const p = amountsPerPeriod(times, total, 3);
    expect(Array.from(p.starts)).toEqual([0, 3, 6]);
    expect(Array.from(p.ends)).toEqual([3, 6, 7]);
    expect(Array.from(p.amounts)).toEqual([30, 30, 10]);
  });

  it('starts at the run’s own start time and skips non-finite samples', () => {
    const times = Float64Array.from([10, 11, 12, 13]);
    const total = Float64Array.from([5, NaN, 25, 35]);
    const p = amountsPerPeriod(times, total, 2);
    expect(Array.from(p.starts)).toEqual([10, 12]);
    expect(Array.from(p.amounts)).toEqual([20, 10]);
    expect(amountsPerPeriod(new Float64Array(), new Float64Array(), 1).amounts.length).toBe(0);
    expect(amountsPerPeriod(times, total, 0).amounts.length).toBe(0);
  });

  it('finds the period a time falls in', () => {
    const p = amountsPerPeriod(Float64Array.from([0, 10]), Float64Array.from([0, 100]), 4);
    expect(periodAt(p, 0)).toBe(0);
    expect(periodAt(p, 3.99)).toBe(0);
    expect(periodAt(p, 4)).toBe(1);
    expect(periodAt(p, 10)).toBe(2);
    expect(periodAt(p, -1)).toBe(-1);
    expect(periodAt(p, 11)).toBe(-1);
  });

  it('offers calendar periods in the run’s time unit', () => {
    const days = periodChoices(DAY, 720);
    expect(days.map((c) => c.label)).toEqual([
      'day',
      'week',
      'fortnight',
      'month',
      'quarter',
      'year',
    ]);
    expect(days.find((c) => c.label === 'fortnight')?.value).toBe(14);
    expect(days.find((c) => c.label === 'month')?.value).toBeCloseTo(30.4375, 6);
    const months = periodChoices(MONTH, 36);
    expect(months.map((c) => c.label)).toEqual(['month', 'quarter', 'year']);
    expect(months.find((c) => c.label === 'year')?.value).toBe(12);
    // Periods longer than the run are not offered.
    expect(periodChoices(MONTH, 6).map((c) => c.label)).toEqual(['month', 'quarter']);
  });

  it('offers whole multiples of the time unit when the run has none', () => {
    const c = periodChoices(undefined, 720);
    expect(c[0]).toEqual({ value: 1, label: '1 time unit' });
    expect(c.map((x) => x.value)).toEqual([1, 2, 5, 10, 20, 50, 100, 200, 500]);
    expect(c[1]?.label).toBe('2 time units');
  });

  it('picks the shortest period that keeps the pulses readable', () => {
    expect(defaultPeriod(periodChoices(MONTH, 36), 36).label).toBe('month');
    expect(defaultPeriod(periodChoices(DAY, 720), 720).label).toBe('fortnight');
    expect(defaultPeriod(periodChoices(undefined, 720), 720).value).toBe(20);
    expect(defaultPeriod([], 10)).toEqual({ value: 10, label: 'the whole run' });
  });

  it('puts storages and other levels on the left axis and flows in and out on the per-period axis', () => {
    expect(chartRole({ type: 'storage', holdsState: true })).toBe('level');
    expect(chartRole({ type: 'consumer', holdsState: true })).toBe('level');
    expect(chartRole({ type: 'sink', holdsState: true })).toBe('pulse');
    expect(chartRole({ type: 'source', holdsState: false }, true)).toBe('pulse');
    // A source that feeds nothing (a price, a forcing read by a gate) is a level.
    expect(chartRole({ type: 'source', holdsState: false }, false)).toBe('level');
    expect(chartRole({ type: 'constant', holdsState: false })).toBe('level');
  });

  it('adds up what a source supplies along every flow it feeds', () => {
    const flows = [
      { origin: 'salary', total: Float64Array.from([0, 10, 20]) },
      { origin: 'bank', total: Float64Array.from([0, 1, 2]) },
      { origin: 'salary', total: Float64Array.from([0, 5, 5]) },
    ];
    expect(Array.from(outflowTotal(flows, 'salary')!)).toEqual([0, 15, 25]);
    expect(outflowTotal(flows, 'rent')).toBeNull();
  });
});

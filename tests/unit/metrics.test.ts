/**
 * Financial and sustainability metrics (issue #67): each pure function
 * against a worked example whose source is named, so a reader can check the
 * figure without trusting this code (NFR-HON-001).
 */
import { describe, expect, it } from 'vitest';
import { discountedPayback, irr, npv, payback, roi } from '../../src/metrics/financial.ts';
import {
  alphaBeta,
  calmar,
  cagr,
  expectancy,
  maxDrawdown,
  profitFactor,
  sharpe,
  simpleReturns,
  sortino,
} from '../../src/metrics/returns.ts';
import {
  addMetric,
  evaluateMetric,
  evaluateMetrics,
  removeMetric,
  updateMetric,
} from '../../src/metrics/evaluate.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { canonicalJson, toKernelModel } from '../../src/model/kernel-json.ts';
import { emptyModel } from '../../src/model/types.ts';
import {
  emergyIndices,
  emergyMoneyRatio,
  specificEmergy,
  transformity,
} from '../../src/metrics/emergy.ts';

describe('NPV and IRR (Microsoft Excel’s documented examples)', () => {
  it('NPV at 10 % of −10,000 then 3,000, 4,200 and 6,800 is 1,188.44', () => {
    // Excel's NPV discounts its first value one period; ours starts at t = 0,
    // so the same example starts with a zero (support.microsoft.com, NPV function).
    expect(npv(0.1, [0, -10_000, 3_000, 4_200, 6_800])).toBeCloseTo(1188.44, 2);
  });

  it('NPV of a flow at t = 0 is not discounted', () => {
    expect(npv(0.1, [-100, 110])).toBeCloseTo(0, 10);
  });

  it('IRR matches Excel’s IRR examples: −2.1 %, 8.7 % and −44.4 %', () => {
    const flows = [-70_000, 12_000, 15_000, 18_000, 21_000, 26_000];
    expect(irr(flows.slice(0, 5))!).toBeCloseTo(-0.0212, 4);
    expect(irr(flows)!).toBeCloseTo(0.0866, 4);
    expect(irr(flows.slice(0, 3), -0.1)!).toBeCloseTo(-0.4435, 4);
  });

  it('IRR is undefined when the flows never change sign', () => {
    expect(irr([100, 10, 10])).toBeUndefined();
    expect(irr([])).toBeUndefined();
  });

  it('IRR makes NPV zero', () => {
    const flows = [-1000, 300, 400, 500];
    expect(npv(irr(flows)!, flows)).toBeCloseTo(0, 6);
  });
});

describe('ROI and payback (worked by hand)', () => {
  it('ROI is gain over cost', () => {
    expect(roi(1_250, 1_000)).toBeCloseTo(0.25, 12);
    expect(roi(1, 0)).toBeUndefined();
  });

  it('payback interpolates within the period it is reached', () => {
    // −1000 then 400 a year: 400, 800 after two years, 1200 after three → 2.5 years.
    expect(payback([-1000, 400, 400, 400])).toBeCloseTo(2.5, 12);
    expect(payback([-1000, 100, 100])).toBeUndefined();
    expect(payback([50, 10])).toBe(0);
  });

  it('discounted payback uses present values', () => {
    // At 10 %: 400/1.1 = 363.64, 400/1.21 = 330.58, 400/1.331 = 300.53 → cumulative
    // 363.64, 694.21, 994.74 < 1000: never within three years; a fourth (273.21) reaches it
    // 5.26/273.21 of the way through.
    expect(discountedPayback(0.1, [-1000, 400, 400, 400])).toBeUndefined();
    expect(discountedPayback(0.1, [-1000, 400, 400, 400, 400])!).toBeCloseTo(3.0193, 4);
  });
});

describe('return series', () => {
  it('Sharpe: mean excess return over its sample standard deviation', () => {
    // Excess 0.04, 0.01, −0.02, 0.02: mean 0.0125, sample s.d. 0.025 → 0.5 per period.
    const r = [0.05, 0.02, -0.01, 0.03];
    expect(sharpe(r, { riskFree: 0.01, periodsPerYear: 1 })!).toBeCloseTo(0.5, 12);
    // Annualised from quarterly returns: × √4.
    expect(sharpe(r, { riskFree: 0.01, periodsPerYear: 4 })!).toBeCloseTo(1, 12);
  });

  it('Sortino: downside deviation below the target, over every period (Sortino & Price 1994)', () => {
    // Below a 1 % target only −0.02: √(0.0004 / 4) = 0.01 → 0.0125 / 0.01.
    const r = [0.05, 0.02, -0.01, 0.03];
    expect(sortino(r, { target: 0.01, periodsPerYear: 1 })!).toBeCloseTo(1.25, 12);
    expect(sortino([0.02, 0.03], { target: 0, periodsPerYear: 1 })).toBeUndefined();
  });

  it('maximum drawdown: Investopedia’s 500k → 750k → 400k → 600k → 350k → 800k is −53.3 %', () => {
    const d = maxDrawdown([500_000, 750_000, 400_000, 600_000, 350_000, 800_000]);
    expect(d.drawdown).toBeCloseTo(-0.5333, 4);
    expect(d.peak).toBe(1);
    expect(d.trough).toBe(4);
  });

  it('simple returns between consecutive values', () => {
    expect(simpleReturns([100, 110, 99])).toEqual([0.1, -0.1].map((x) => expect.closeTo(x, 12)));
  });

  it('CAGR and Calmar: annual growth over the worst drawdown', () => {
    // 100 → 121 over 8 quarters: 10 % a year.
    const v = [100, 90, 95, 100, 105, 110, 112, 118, 121];
    expect(cagr(v, 4)!).toBeCloseTo(0.1, 12);
    expect(calmar(v, 4)!).toBeCloseTo(0.1 / 0.1, 12);
  });

  it('Jensen’s alpha and beta against a benchmark', () => {
    const b = [0.04, 0.01, -0.02, 0.03];
    const r = b.map((x) => 1.5 * x + 0.002);
    const ab = alphaBeta(r, b, { riskFree: 0, periodsPerYear: 1 })!;
    expect(ab.beta).toBeCloseTo(1.5, 12);
    expect(ab.alpha).toBeCloseTo(0.002, 12);
    // With a risk-free rate, alpha = mean(r − rf) − β·mean(b − rf).
    const withRf = alphaBeta(r, b, { riskFree: 0.01, periodsPerYear: 1 })!;
    expect(withRf.alpha).toBeCloseTo(0.002 + 0.01 * (1.5 - 1), 12);
    expect(alphaBeta([0.1], [0.1], { riskFree: 0, periodsPerYear: 1 })).toBeUndefined();
  });

  it('profit factor and expectancy of a sequence of trades', () => {
    const trades = [100, -50, 200, -100, 50];
    expect(profitFactor(trades)!).toBeCloseTo(350 / 150, 12);
    expect(expectancy(trades)!).toBeCloseTo(40, 12);
    expect(profitFactor([10, 20])).toBeUndefined();
  });
});

describe('emergy indices (Brown & Ulgiati 1997, worked by hand)', () => {
  it('EYR, ELR, ESI, EIR and renewable share from R, N and F', () => {
    // R = 60, N = 20, F = 20 (sej per year): Y = 100.
    const x = emergyIndices({ renewable: 60, nonRenewable: 20, purchased: 20 });
    expect(x.yield).toBe(100);
    expect(x.eyr).toBeCloseTo(5, 12); // Y / F
    expect(x.elr).toBeCloseTo(40 / 60, 12); // (N + F) / R
    expect(x.esi).toBeCloseTo(5 / (40 / 60), 12); // EYR / ELR
    expect(x.eir).toBeCloseTo(20 / 80, 12); // F / (R + N)
    expect(x.renewableShare).toBeCloseTo(0.6, 12); // R / Y
  });

  it('indices that divide by zero are undefined, not infinite', () => {
    const x = emergyIndices({ renewable: 0, nonRenewable: 10, purchased: 0 });
    expect(x.eyr).toBeUndefined();
    expect(x.elr).toBeUndefined();
    expect(x.esi).toBeUndefined();
  });

  it('transformity, specific emergy and the emergy money ratio', () => {
    expect(transformity(1e15, 1e10)).toBe(1e5);
    expect(specificEmergy(1e15, 1e3)).toBe(1e12);
    expect(emergyMoneyRatio(2e24, 1e12)).toBe(2e12);
    expect(transformity(1, 0)).toBeUndefined();
  });
});

describe('metrics on a run (FR-MET-001)', () => {
  // A synthetic run sampled every half period: a bank balance growing 10 % a period, a
  // flow paying 100 a period, and three emergy inflows.
  const times = [0, 0.5, 1, 1.5, 2, 2.5, 3];
  const bank = times.map((t) => 1000 * 1.1 ** t);
  const run = {
    times,
    nodes: [
      { id: 'bank', values: bank },
      { id: 'index', values: times.map((t) => 1000 * 1.05 ** t) },
      { id: 'sun', values: times.map((t) => 60 * t) },
      { id: 'fuel', values: times.map((t) => 20 * t) },
      { id: 'bought', values: times.map((t) => 20 * t) },
    ],
    flows: [{ id: 'rent', total: times.map((t) => 100 * t) }],
  };
  let m = emptyModel('metrics');

  it('reads a flow as what it moved per period, with an initial outlay as c₀', () => {
    const v = evaluateMetric(
      {
        id: 'n',
        metric: 'npv',
        target: 'flow:rent',
        period: 1,
        params: { rate: 0.1, initial: 250 },
      },
      run
    );
    expect(v.value).toBeCloseTo(-250 + 100 / 1.1 + 100 / 1.21 + 100 / 1.331, 9);
    expect(v.periods).toBe(3);
    expect(v.inputs).toContain('rate = 0.1');
    expect(v.source).toContain('Excel');
  });

  it('reads a storage as its value at each period end', () => {
    const dd = evaluateMetric({ id: 'd', metric: 'max_drawdown', target: 'bank', period: 1 }, run);
    expect(dd.value).toBe(0);
    const beta = evaluateMetric(
      { id: 'b', metric: 'beta', target: 'bank', benchmark: 'index', period: 1 },
      run
    );
    // Both grow at a constant rate: the benchmark does not vary, so beta has no value.
    expect(beta.value).toBeUndefined();
    expect(beta.problem).toContain('benchmark');
  });

  it('computes emergy indices from the totals of R, N and F', () => {
    const esi = evaluateMetric(
      {
        id: 'e',
        metric: 'esi',
        period: 1,
        emergy: { renewable: 'sun', nonRenewable: 'fuel', purchased: 'bought' },
      },
      run
    );
    expect(esi.value).toBeCloseTo(5 / (40 / 60), 9);
  });

  it('says why when there is no value', () => {
    expect(evaluateMetric({ id: 'x', metric: 'npv', period: 1 }, run).problem).toBe(
      'No series chosen'
    );
    expect(
      evaluateMetric({ id: 'x', metric: 'npv', target: 'nope', period: 1 }, run).problem
    ).toContain('No series');
    expect(
      evaluateMetric({ id: 'x', metric: 'irr', target: 'flow:rent', period: 1 }, run).problem
    ).toContain('never change sign');
    expect(
      evaluateMetric({ id: 'x', metric: 'npv', target: 'bank', period: 10 }, run).problem
    ).toContain('shorter than one period');
    expect(evaluateMetric({ id: 'x', metric: 'magic', period: 1 }, run).problem).toContain(
      'Unknown'
    );
  });

  it('is kept in the model document and survives a save and load', () => {
    const added = addMetric(m, {
      metric: 'npv',
      target: 'bank',
      period: 1,
      params: { rate: 0.05 },
    });
    m = updateMetric(added.model, added.id, { label: 'Savings NPV' });
    const back = parseModel(serialiseModel(m)).model;
    expect(back._metrics).toEqual([
      {
        id: 'npv',
        metric: 'npv',
        label: 'Savings NPV',
        target: 'bank',
        period: 1,
        params: { rate: 0.05 },
      },
    ]);
    expect(evaluateMetrics(back, run)[0]!.label).toBe('Savings NPV');
    expect(removeMetric(back, 'npv')._metrics).toBeUndefined();
    // Metrics never reach the kernel, so the model hash is unchanged.
    expect(canonicalJson(toKernelModel(back))).toBe(
      canonicalJson(toKernelModel(emptyModel('metrics')))
    );
  });
});

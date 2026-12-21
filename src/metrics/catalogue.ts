/**
 * The metrics a model can define (issue #67, FR-MET-001): what each takes,
 * its formula in words and where the formula comes from (NFR-HON-001).
 * The Metrics view, the model document and the assistant's `compute_metric`
 * all read this one table.
 */

export const METRIC_KINDS = [
  'npv',
  'irr',
  'roi',
  'payback',
  'discounted_payback',
  'sharpe',
  'sortino',
  'max_drawdown',
  'calmar',
  'alpha',
  'beta',
  'profit_factor',
  'expectancy',
  'eyr',
  'elr',
  'esi',
  'eir',
  'renewable_share',
] as const;
export type MetricKind = (typeof METRIC_KINDS)[number];

/** What a metric reads from a run. */
export type MetricInput =
  /** One series, read as the amount it gains in each period (cash flows, trades). */
  | 'amounts'
  /** One series, read as its value at each period's end (a portfolio, a bank balance). */
  | 'values'
  /** A series and a benchmark series, both as values. */
  | 'values+benchmark'
  /** Three series whose totals over the run are emergy flows R, N and F. */
  | 'emergy';

export const METRIC_PARAMS = ['rate', 'riskFree', 'target', 'periodsPerYear', 'initial'] as const;
export type MetricParam = (typeof METRIC_PARAMS)[number];

export const PARAM_LABELS: Record<MetricParam, string> = {
  rate: 'Discount rate per period',
  riskFree: 'Risk-free return per period',
  target: 'Target return per period',
  periodsPerYear: 'Periods per year',
  initial: 'Initial outlay at the start',
};

export const PARAM_DEFAULTS: Record<MetricParam, number> = {
  rate: 0.05,
  riskFree: 0,
  target: 0,
  periodsPerYear: 12,
  initial: 0,
};

export interface MetricInfo {
  label: string;
  group: 'Investment' | 'Returns' | 'Trades' | 'Emergy';
  input: MetricInput;
  params: readonly MetricParam[];
  /** The formula, in the symbols the inspector shows. */
  formula: string;
  /** How the value reads: a ratio, a fraction shown as a percentage, periods, or the series' units. */
  unit: 'ratio' | 'fraction' | 'periods' | 'amount';
  source: string;
}

const EXCEL = 'Microsoft Excel’s NPV and IRR functions';
const BU = 'Brown & Ulgiati (1997), Ecological Engineering 9:51–69; Odum (1996)';

export const METRICS: Record<MetricKind, MetricInfo> = {
  npv: {
    label: 'Net present value (NPV)',
    group: 'Investment',
    input: 'amounts',
    params: ['rate', 'initial'],
    formula: 'Σ c_t / (1 + r)^t, with c_0 = −initial outlay',
    unit: 'amount',
    source: EXCEL,
  },
  irr: {
    label: 'Internal rate of return (IRR)',
    group: 'Investment',
    input: 'amounts',
    params: ['initial'],
    formula: 'the r per period at which NPV = 0',
    unit: 'fraction',
    source: EXCEL,
  },
  roi: {
    label: 'Return on investment (ROI)',
    group: 'Investment',
    input: 'amounts',
    params: ['initial'],
    formula:
      '(gain − cost) / cost: what the series gained over the initial outlay (or its start level)',
    unit: 'fraction',
    source: 'Standard definition',
  },
  payback: {
    label: 'Payback period',
    group: 'Investment',
    input: 'amounts',
    params: ['initial'],
    formula: 'periods until Σ c_t ≥ 0, linear within the period',
    unit: 'periods',
    source: 'Standard definition',
  },
  discounted_payback: {
    label: 'Discounted payback period',
    group: 'Investment',
    input: 'amounts',
    params: ['rate', 'initial'],
    formula: 'periods until Σ c_t / (1 + r)^t ≥ 0',
    unit: 'periods',
    source: 'Standard definition',
  },
  sharpe: {
    label: 'Sharpe ratio',
    group: 'Returns',
    input: 'values',
    params: ['riskFree', 'periodsPerYear'],
    formula: 'mean(r − r_f) / s.d.(r − r_f) × √(periods per year)',
    unit: 'ratio',
    source: 'Sharpe (1994), J. Portfolio Management 21(1):49–58',
  },
  sortino: {
    label: 'Sortino ratio',
    group: 'Returns',
    input: 'values',
    params: ['target', 'periodsPerYear'],
    formula: 'mean(r − T) / √(Σ min(0, r − T)² / n) × √(periods per year)',
    unit: 'ratio',
    source: 'Sortino & Price (1994), J. Investing 3(3):59–64',
  },
  max_drawdown: {
    label: 'Maximum drawdown',
    group: 'Returns',
    input: 'values',
    params: [],
    formula: 'min over t of v_t / max(v_0…v_t) − 1',
    unit: 'fraction',
    source: 'Standard definition',
  },
  calmar: {
    label: 'Calmar ratio',
    group: 'Returns',
    input: 'values',
    params: ['periodsPerYear'],
    formula: 'compound annual growth / |maximum drawdown|',
    unit: 'ratio',
    source: 'Young (1991), Futures 20(15)',
  },
  alpha: {
    label: 'Alpha (Jensen’s, annual)',
    group: 'Returns',
    input: 'values+benchmark',
    params: ['riskFree', 'periodsPerYear'],
    formula: '(mean(r − r_f) − β·mean(b − r_f)) × periods per year',
    unit: 'fraction',
    source: 'Jensen (1968), J. Finance 23(2):389–416',
  },
  beta: {
    label: 'Beta',
    group: 'Returns',
    input: 'values+benchmark',
    params: [],
    formula: 'cov(r, b) / var(b)',
    unit: 'ratio',
    source: 'Standard definition (CAPM)',
  },
  profit_factor: {
    label: 'Profit factor',
    group: 'Trades',
    input: 'amounts',
    params: [],
    formula: 'Σ gains / |Σ losses|, each period’s change a trade',
    unit: 'ratio',
    source: 'Standard definition',
  },
  expectancy: {
    label: 'Expectancy',
    group: 'Trades',
    input: 'amounts',
    params: [],
    formula: 'mean change per period (win rate × mean win − loss rate × mean loss)',
    unit: 'amount',
    source: 'Standard definition',
  },
  eyr: {
    label: 'Emergy yield ratio (EYR)',
    group: 'Emergy',
    input: 'emergy',
    params: [],
    formula: 'Y / F, Y = R + N + F',
    unit: 'ratio',
    source: BU,
  },
  elr: {
    label: 'Environmental loading ratio (ELR)',
    group: 'Emergy',
    input: 'emergy',
    params: [],
    formula: '(N + F) / R',
    unit: 'ratio',
    source: BU,
  },
  esi: {
    label: 'Emergy sustainability index (ESI)',
    group: 'Emergy',
    input: 'emergy',
    params: [],
    formula: 'EYR / ELR',
    unit: 'ratio',
    source: BU,
  },
  eir: {
    label: 'Emergy investment ratio (EIR)',
    group: 'Emergy',
    input: 'emergy',
    params: [],
    formula: 'F / (R + N)',
    unit: 'ratio',
    source: BU,
  },
  renewable_share: {
    label: 'Percent renewable',
    group: 'Emergy',
    input: 'emergy',
    params: [],
    formula: 'R / Y',
    unit: 'fraction',
    source: BU,
  },
};

export function isMetricKind(x: unknown): x is MetricKind {
  return typeof x === 'string' && (METRIC_KINDS as readonly string[]).includes(x);
}

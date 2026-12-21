/**
 * Printable worksheets (issue #99, ADR 0043). A worksheet is a LaTeX article
 * a household or class prints, fills in by hand while measuring, and types
 * back into the studio: a header box (name, date, site), a safety box, the
 * numbered protocol with a box to tick per step, the constants to measure
 * first, the model's prediction from a run, and a blank reading table whose
 * columns and units come from the measurement method (ADR 0041).
 *
 * Column widths are in cm, inside article's 11pt A4 text width (360pt,
 * size11.clo), since the emulator does not read \textwidth in a column spec.
 * It keeps to the commands latex-emulator renders today (tabular with rules,
 * booktabs, sections, size changes), so it prints from the studio through
 * the emulator, and compiles unchanged in pdflatex. Boxes and answer lines
 * are ruled table cells until the emulator has `\square` and `\rule`.
 */
import { latexEscape } from './experiment.ts';
import { methodById, type MeasurementMethod } from './methods.ts';
import type { StudioModel } from '../model/types.ts';

export class WorksheetError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WorksheetError';
  }
}

/** A column of the printed reading table, and of the grid it is typed back into. */
export interface TableColumn {
  id: string;
  heading: string;
  unit: string;
}

export function tableColumns(
  method: MeasurementMethod,
  units: Record<string, string> = {}
): TableColumn[] {
  return [method.time, ...method.readings].map((f) => ({
    id: f.id,
    heading: f.label,
    unit: units[f.id] ?? f.unit,
  }));
}

/** A UCUM code as LaTeX: exponents raised, annotations as words. */
export function unitLatex(code: string): string {
  if (code === '1') return '';
  if (/^\{[^{}]+\}$/.test(code)) return `${code.slice(1, -1)}s`;
  return code
    .replace(/\{([^{}]+)\}/g, '$1')
    .replace(/%/g, '\\%')
    .replace(/([A-Za-z\]])(-?\d+)/g, '$1$$^{$2}$$');
}

const withUnit = (label: string, unit: string) => {
  const u = unitLatex(unit);
  return u ? `${latexEscape(label)} (${u})` : latexEscape(label);
};

/** A run's values at the planned times (linear between samples), null outside the run. */
export function predictionAt(
  times: ArrayLike<number>,
  values: ArrayLike<number>,
  at: readonly number[]
): (number | null)[] {
  const n = times.length;
  return at.map((t) => {
    if (n === 0 || t < times[0]! - 1e-9 || t > times[n - 1]! + 1e-9) return null;
    let i = 0;
    while (i < n - 1 && times[i + 1]! < t) i++;
    const t0 = times[i]!;
    const t1 = times[Math.min(i + 1, n - 1)]!;
    const v0 = values[i]!;
    const v1 = values[Math.min(i + 1, n - 1)]!;
    return t1 === t0 ? v0 : v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
  });
}

const MAINS =
  /\b(power ?points?|wall sockets?|electrical outlets?|mains (power|electricity|wiring|voltage|supply)|rewir\w*|\d{3}\s?V(AC)?)\b/i;

/** Why a protocol is refused, or null: no worksheet asks anyone to work on mains electricity. */
export function checkProtocol(steps: readonly string[]): string | null {
  const i = steps.findIndex((s) => MAINS.test(s));
  return i < 0
    ? null
    : `Step ${i + 1} (“${steps[i]}”) involves mains electricity. No worksheet asks anyone to work on mains wiring; use a battery or USB power.`;
}

const GENERAL_SAFETY = [
  'No step involves mains electricity or wiring.',
  'Ask an adult before you start, and wash your hands afterwards.',
];

/** Safety for each method, printed with the general points. */
const METHOD_SAFETY: Record<string, string[]> = {
  'ruler-clock': [
    'Don’t bend the float arm or the flush mechanism.',
    'Put the cistern lid down flat where it can’t fall.',
  ],
  stopwatch: [
    'Don’t bend the float arm or the flush mechanism.',
    'Put the cistern lid down flat where it can’t fall.',
  ],
  jug: ['Mop up spills straight away: a wet floor is slippery.'],
  ultrasonic: [
    'Power the sensor from USB or a battery only.',
    'Keep the electronics above the water, and the lid off while it is fitted.',
  ],
  'flow-meter': [
    'Fit the meter to a tap or hose outlet with hand-tight fittings only.',
    'Power it from USB or a battery only.',
  ],
};

export interface WorksheetOptions {
  title: string;
  subtitle?: string;
  method: MeasurementMethod;
  /** Planned clock times, in the method's clock unit: one table row each. */
  times: readonly number[];
  /** The protocol, one step per entry. */
  steps: readonly string[];
  /** Units the readings are taken in, where not the method's default. */
  units?: Record<string, string>;
  /** Extra blank rows for readings off the plan. */
  blankRows?: number;
  /** The model's prediction at each planned time, from a run. */
  prediction?: {
    values: readonly (number | null)[];
    unit: string;
    /** What is predicted, e.g. the storage's label. */
    quantity: string;
    /** Where the numbers came from: the run, model and kernel. */
    source: string;
  };
  /** Extra measurements to take first, e.g. a tank's inside length and width. */
  measureFirst?: readonly { label: string; unit: string }[];
}

const BLANK = '{\\Large ~}';
const num = (v: number) => String(Number(v.toPrecision(4)));

/** A ruled table: the column spec, a heading row (or none), and body rows. */
function ruled(cols: string, head: string[] | null, rows: string[][]): string[] {
  return [
    '\\noindent',
    `\\begin{tabular}{${cols}}`,
    '\\hline',
    ...(head ? [`${head.join(' & ')} \\\\`, '\\hline'] : []),
    ...rows.flatMap((r) => [`${r.join(' & ')} \\\\`, '\\hline']),
    '\\end{tabular}',
    '',
  ];
}

export function worksheetLatex(o: WorksheetOptions): string {
  const bad = checkProtocol(o.steps);
  if (bad) throw new WorksheetError(bad);
  const m = o.method;
  const cols = tableColumns(m, o.units);
  const clock = cols[0]!;
  const safety = [...GENERAL_SAFETY, ...(METHOD_SAFETY[m.id] ?? [])];
  const first = [
    ...(o.measureFirst ?? []),
    ...m.constants.map((c) => ({ label: c.label, unit: c.unit })),
  ];
  const p = o.prediction;
  const out = [
    `% Worksheet: ${m.title} (GSSK Studio, issue #99). Plain LaTeX, standard packages only.`,
    '\\documentclass[11pt,a4paper]{article}',
    '\\usepackage{booktabs}',
    `\\title{${latexEscape(o.title)}${o.subtitle ? `\\\\ \\large ${latexEscape(o.subtitle)}` : ''}}`,
    '\\author{GSSK Studio worksheet}',
    '\\date{}',
    '',
    '\\begin{document}',
    '\\maketitle',
    '',
    ...ruled('|p{3.7cm}|p{3.7cm}|p{3.7cm}|', ['Name:', 'Date:', 'Site:'], [[BLANK, BLANK, BLANK]]),
    '\\section*{Safety}',
    '',
    ...ruled('|p{11.9cm}|', null, [[safety.map(latexEscape).join(' ')]]),
    '\\section*{What you will do}',
    '',
    `\\textbf{Method:} ${latexEscape(m.title)}. ${latexEscape(m.summary)} Uncertainty in each reading: ${latexEscape(m.uncertaintyFrom)}.`,
    '',
    ...ruled(
      '|c|r|p{9.4cm}|',
      ['Done', '', 'Step'],
      o.steps.map((s, i) => [BLANK, `${i + 1}.`, latexEscape(s)])
    ),
    '\\section*{Measure first}',
    '',
    ...ruled(
      '|p{7.5cm}|p{4cm}|',
      null,
      first.map((f) => [withUnit(f.label, f.unit), BLANK])
    ),
  ];
  if (p) {
    out.push(
      '\\section*{The model predicts}',
      '',
      `From ${latexEscape(p.source)}. Write your readings beside these afterwards and see how close it came.`,
      '',
      '\\begin{tabular}{@{}rr@{}}',
      '\\toprule',
      `${withUnit(clock.heading, clock.unit)} & ${withUnit(`${p.quantity}, predicted`, p.unit)} \\\\`,
      '\\midrule',
      ...o.times.map((t, i) => {
        const v = p.values[i];
        return `${num(t)} & ${v === null || v === undefined ? '--' : num(v)} \\\\`;
      }),
      '\\bottomrule',
      '\\end{tabular}',
      ''
    );
  }
  const readings = cols.slice(1);
  out.push(
    '\\section*{Your readings}',
    '',
    ...ruled(
      `|${'c|'.repeat(cols.length)}`,
      cols.map((c) => withUnit(c.heading, c.unit)),
      [
        ...o.times.map((t) => [num(t), ...readings.map(() => BLANK)]),
        ...Array.from({ length: o.blankRows ?? 0 }, () => cols.map(() => BLANK)),
      ]
    ),
    'Type these readings into the studio (Observations, then Enter readings) to compare them with the model.',
    '',
    '\\end{document}',
    ''
  );
  return out.join('\n');
}

/** The cistern's protocol (docs/verification/cistern-worksheet.tex), for the ruler and clock. */
const CISTERN_STEPS = [
  'Lift the cistern lid off and put it down flat where it cannot fall.',
  'Measure the inside length and width of the tank at the water line, and the full depth above the flush valve’s opening.',
  'Tape the ruler upright inside the tank, with 0 at the top of the flush valve’s opening.',
  'Start the stopwatch. One person calls the time; the other reads the ruler at each time in the table.',
  'Press the full flush at 10 s. Note when the flush valve closes (you will hear it).',
  'Keep reading as the float valve refills the tank, until the level stops rising.',
  'Press the half flush at 180 s, and read on to the end of the table.',
  'Put the lid back on, and wash your hands.',
];

/**
 * The cistern worksheet (issue #99): ruler and clock, at the example's own
 * reading times, with the model's prediction when a run is given.
 */
export function cisternWorksheet(
  model: StudioModel,
  prediction?: WorksheetOptions['prediction'],
  method?: MeasurementMethod
): string {
  const obs = model._observations?.find((o) => o.target === 'tank') ?? model._observations?.[0];
  const times =
    obs?.times ??
    Array.from(
      { length: Math.floor((model.config.t_end - model.config.t_start) / 10) + 1 },
      (_, i) => model.config.t_start + i * 10
    );
  return worksheetLatex({
    title: 'Can a model predict your toilet?',
    subtitle: 'Measuring a cistern, and testing a model on a flush it has never seen',
    method: method ?? methodById('ruler-clock'),
    times,
    steps: CISTERN_STEPS,
    measureFirst: [
      { label: 'Inside length', unit: 'cm' },
      { label: 'Inside width', unit: 'cm' },
      { label: 'Full depth above the flush valve', unit: 'cm' },
    ],
    blankRows: 4,
    ...(prediction ? { prediction } : {}),
  });
}

/** A general protocol for each method, where the model has no worksheet of its own. */
const METHOD_STEPS: Record<string, string[]> = {
  'ruler-clock': [
    'Fix a ruler upright in the tank, with 0 at the lowest level the water reaches.',
    'One person calls the times in the table; the other reads the depth on the ruler at each.',
  ],
  stopwatch: [
    'Start the stopwatch at the moment of each flush, and stop it when the float valve shuts.',
    'Write the clock time of the flush and the stopwatch reading.',
  ],
  jug: [
    'Hold a measuring jug under the inflow for a timed interval.',
    'Write when you started, for how long, and how much you collected.',
  ],
  ultrasonic: [
    'Fix the sensor above the water, facing straight down, and measure its height above zero depth.',
    'Record its distance readings at the times in the table, or let it log them.',
  ],
  'flow-meter': [
    'Fit the flow meter to the supply outlet with hand-tight fittings.',
    'Count its pulses over each interval: when you started, for how long, and how many.',
  ],
};

/**
 * A worksheet for any model: the cistern's own protocol for the cistern
 * example with a ruler, otherwise the method's general one. Planned times are
 * the target's observation times, or eleven across the run.
 */
export function worksheetFor(
  model: StudioModel,
  method: MeasurementMethod,
  opts: {
    target?: string | null;
    units?: Record<string, string>;
    prediction?: WorksheetPrediction;
  } = {}
): { tex: string; times: number[] } {
  const times = plannedTimes(model, opts.target);
  const isCistern =
    model.nodes.some((n) => n.id === 'flush_valve') && model.nodes.some((n) => n.id === 'tank');
  const p = opts.prediction;
  const prediction = p
    ? { values: p.at(times), unit: p.unit, quantity: p.quantity, source: p.source }
    : undefined;
  const tex =
    isCistern && opts.target === 'tank' && method.id === 'ruler-clock' && !opts.units?.t
      ? cisternWorksheet(model, prediction, method)
      : worksheetLatex({
          title: `${model.metadata.name}: ${method.title.toLowerCase()} worksheet`,
          method,
          times,
          steps: [
            ...(METHOD_STEPS[method.id] ?? []),
            'Type the readings into the studio: Observations, then Enter readings.',
          ],
          ...(opts.units ? { units: opts.units } : {}),
          ...(method.geometry
            ? {
                measureFirst: [
                  { label: 'Inside length', unit: 'cm' },
                  { label: 'Inside width', unit: 'cm' },
                ],
              }
            : {}),
          blankRows: 4,
          ...(prediction ? { prediction } : {}),
        });
  return { tex, times };
}

/** A run's prediction, read at whatever times the worksheet plans. */
export type WorksheetPrediction = Omit<NonNullable<WorksheetOptions['prediction']>, 'values'> & {
  at: (times: readonly number[]) => (number | null)[];
};

/** The target's observation times, or eleven evenly across the run. */
export function plannedTimes(model: StudioModel, target?: string | null): number[] {
  const obs = model._observations?.find((o) => o.target === target);
  if (obs) return [...obs.times];
  const { t_start, t_end } = model.config;
  return Array.from({ length: 11 }, (_, i) =>
    Number((t_start + ((t_end - t_start) * i) / 10).toPrecision(6))
  );
}

/**
 * Repeatable experiments (issue #101, ADR 0042). An experiment is a protocol
 * (a worksheet) and its repeats: each repeat keeps its own observations and
 * its own calibration, so the spread of a fitted parameter across repeats is
 * visible and citable. Repeats at the same site are the M9 ladder's
 * "repeatable"; repeats at another site are "replicable"
 * (docs/architecture.md §6).
 *
 * Every function returns a new model and never mutates its input. Nothing
 * here runs the kernel: the caller calibrates `modelForRepeat(m, n)` and
 * records the result.
 */
import type { CalibrationResult } from '../fit/calibrate.ts';
import { parseCsv } from '../fit/csv.ts';
import {
  cloneModel,
  type Experiment,
  type ObservationSeries,
  type Repeat,
  type RepeatCalibration,
  type RepeatInfo,
  type StudioModel,
} from '../model/types.ts';

export const EXPERIMENT_SCHEMA = 1;

export class ExperimentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ExperimentError';
  }
}

const STREET =
  /\b(st|street|rd|road|ave|avenue|lane|ln|dr|drive|ct|court|pl|place|cres|crescent|way|pde|parade|tce|terrace|blvd|boulevard|hwy|highway|close|cl)\b\.?/i;

/**
 * Why a region is refused, or null. A region is a suburb or a town; a house
 * number before a street name is an address, and an address is never kept
 * (NFR-PRIV-002). A postcode alone is coarse enough.
 */
export function checkRegion(region: string): string | null {
  if (/\d+[a-z]?\s*(\/\s*\d+[a-z]?)?\s+[a-z][a-z'-]*\s+/i.test(region) && STREET.test(region))
    return `“${region}” looks like an address. Give a suburb or town instead; an address is never kept.`;
  return null;
}

function checkInfo(info: RepeatInfo): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(info.when) || Number.isNaN(Date.parse(info.when)))
    throw new ExperimentError(`“${info.when}” is not a date (YYYY-MM-DD).`);
  const bad = info.region ? checkRegion(info.region) : null;
  if (bad) throw new ExperimentError(bad);
}

/** Only the fields a repeat's info has, without empty strings. */
function cleanInfo(info: RepeatInfo): RepeatInfo {
  const out: RepeatInfo = { when: info.when };
  for (const k of ['who', 'site', 'region', 'equipment', 'notes'] as const) {
    const v = info[k]?.trim();
    if (v) out[k] = v;
  }
  return out;
}

/** The rates of flows into or out of an observed symbol, as the Calibrate dialog pre-selects them. */
export function defaultFitParams(m: StudioModel): string[] {
  const targets = new Set(
    (m._observations ?? []).flatMap((o) => (o.target ? [o.target.replace(/^flow:/, '')] : []))
  );
  return m.edges
    .filter((e) => e.params.k > 0 && !e.forcing)
    .filter((e) => targets.has(e.origin) || targets.has(e.target) || targets.has(e.id))
    .map((e) => e.id);
}

/** Start an experiment: the model's observations become repeat 1. */
export function startExperiment(m: StudioModel, info: RepeatInfo, protocol?: string): StudioModel {
  if (m._experiment) throw new ExperimentError('This model already has an experiment.');
  if (!m._observations?.length)
    throw new ExperimentError('Import observations first: they become repeat 1.');
  checkInfo(info);
  const next = cloneModel(m);
  next._experiment = {
    schema: EXPERIMENT_SCHEMA,
    ...(protocol ? { protocol } : {}),
    fit: { params: defaultFitParams(m) },
    repeats: [{ n: 1, ...cleanInfo(info), observations: structuredClone(m._observations) }],
  };
  return next;
}

/** Add a repeat with its own observations, numbered after the last. */
export function addRepeat(
  m: StudioModel,
  info: RepeatInfo,
  observations: readonly ObservationSeries[]
): StudioModel {
  if (!m._experiment) throw new ExperimentError('Start an experiment first.');
  if (!observations.length) throw new ExperimentError('A repeat needs observations.');
  checkInfo(info);
  const next = cloneModel(m);
  const e = next._experiment!;
  const n = Math.max(0, ...e.repeats.map((r) => r.n)) + 1;
  e.repeats.push({ n, ...cleanInfo(info), observations: structuredClone([...observations]) });
  return next;
}

function repeatOf(e: Experiment | undefined, n: number): Repeat {
  const r = e?.repeats.find((x) => x.n === n);
  if (!r) throw new ExperimentError(`Repeat ${n} is not in this experiment.`);
  return r;
}

/** The model with a repeat's observations in place: what to calibrate, or to compare in Fit. */
export function modelForRepeat(m: StudioModel, n: number): StudioModel {
  const r = repeatOf(m._experiment, n);
  const next = cloneModel(m);
  next._observations = structuredClone(r.observations);
  return next;
}

/** Keep a repeat's calibration with the repeat; the model's own values are not changed. */
export function recordCalibration(
  m: StudioModel,
  n: number,
  result: CalibrationResult,
  at: string = new Date().toISOString()
): StudioModel {
  const next = cloneModel(m);
  const r = repeatOf(next._experiment, n);
  const nses = result.fits.map((f) => f.after.nse).filter((x) => Number.isFinite(x));
  const cal: RepeatCalibration = {
    at,
    params: (result.params ?? []).map((p) => ({
      key: p.key,
      label: p.label,
      before: p.before,
      after: p.after,
      se: p.se,
    })),
    nse: nses.length ? nses.reduce((a, b) => a + b, 0) / nses.length : null,
    runs: result.runs,
    stop: String(result.stop),
    ...(result.holdoutFrom !== undefined ? { holdoutFrom: result.holdoutFrom } : {}),
  };
  r.calibration = cal;
  return next;
}

/** Where the repeats sit on M9's ladder: one, again at the same site, or at another. */
export function ladderStep(e: Experiment): 'single' | 'repeatable' | 'replicable' {
  if (e.repeats.length < 2) return 'single';
  const sites = new Set(e.repeats.map((r) => r.site ?? ''));
  return sites.size > 1 ? 'replicable' : 'repeatable';
}

export interface SpreadRow {
  key: string;
  label: string;
  /** One per repeat, in `repeats` order; null where it was not calibrated. */
  values: (number | null)[];
  n: number;
  mean: number | null;
  /** Sample standard deviation (n − 1), or null with fewer than two values. */
  sd: number | null;
}

export interface SpreadTable {
  repeats: number[];
  rows: SpreadRow[];
  /** Each repeat's NSE after calibration. */
  nse: (number | null)[];
}

/** Each fitted parameter across repeats, with its mean and SD. */
export function spreadTable(e: Experiment): SpreadTable {
  const repeats = e.repeats.map((r) => r.n);
  const keys: { key: string; label: string }[] = [];
  for (const r of e.repeats)
    for (const p of r.calibration?.params ?? [])
      if (!keys.some((k) => k.key === p.key)) keys.push({ key: p.key, label: p.label });
  const rows = keys.map(({ key, label }) => {
    const values = e.repeats.map(
      (r) => r.calibration?.params.find((p) => p.key === key)?.after ?? null
    );
    const xs = values.filter((v): v is number => v !== null);
    const mean = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
    const sd =
      xs.length > 1 && mean !== null
        ? Math.sqrt(xs.reduce((a, x) => a + (x - mean) ** 2, 0) / (xs.length - 1))
        : null;
    return { key, label, values, n: xs.length, mean, sd };
  });
  return { repeats, rows, nse: e.repeats.map((r) => r.calibration?.nse ?? null) };
}

/** Text safe inside a LaTeX paragraph. */
export function latexEscape(s: string): string {
  return s.replace(/[\\{}&%$#_^~]/g, (c) =>
    c === '\\'
      ? '\\textbackslash{}'
      : c === '^'
        ? '\\textasciicircum{}'
        : c === '~'
          ? '\\textasciitilde{}'
          : `\\${c}`
  );
}

/** Three significant figures, without trailing zeros; blank for none. */
function sig3(x: number | null): string {
  return x === null ? '' : String(Number(x.toPrecision(3)));
}

/**
 * The spread table as a `booktabs` table a paper or a worksheet can cite with
 * `\ref{tab:repeats}`. Within latex-emulator's subset (tabular, booktabs, table float).
 */
export function spreadTableLatex(
  e: Experiment,
  opts: { label?: string; caption?: string } = {}
): string {
  const t = spreadTable(e);
  const label = opts.label ?? 'tab:repeats';
  const caption =
    opts.caption ??
    `Fitted parameters across ${t.repeats.length} repeat${t.repeats.length === 1 ? '' : 's'}${e.protocol ? ` of ${e.protocol}` : ''}: mean and sample standard deviation.`;
  const cols = `@{}l${'r'.repeat(t.repeats.length + 2)}@{}`;
  const row = (cells: string[]) => `    ${cells.join(' & ')} \\\\`;
  return [
    '\\begin{table}[h]',
    '  \\centering',
    `  \\caption{${latexEscape(caption)}}`,
    `  \\label{${label}}`,
    `  \\begin{tabular}{${cols}}`,
    '    \\toprule',
    row(['Parameter', ...t.repeats.map((n) => `Repeat ${n}`), 'Mean', 'SD']),
    '    \\midrule',
    ...t.rows.map((r) =>
      row([latexEscape(r.label), ...r.values.map(sig3), sig3(r.mean), sig3(r.sd)])
    ),
    '    \\midrule',
    row(['NSE', ...t.nse.map(sig3), '', '']),
    '    \\bottomrule',
    '  \\end{tabular}',
    '\\end{table}',
    '',
  ].join('\n');
}

const csvCell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

/**
 * The capsule layout (#95): `experiment.json` (protocol, fit, each repeat's
 * details and its series' metadata), `data/repeat-<n>.csv` (every reading, in
 * long form) and `calibrations/repeat-<n>.json`.
 */
export function experimentFiles(e: Experiment): Record<string, string> {
  const files: Record<string, string> = {};
  const repeats = e.repeats.map((r) => {
    const { observations, calibration, ...info } = r;
    const timed = observations.some((o) => o.timeSigma);
    const lines = [
      `series,target,unit,time,value,sigma${timed ? ',time_sigma' : ''}`,
      ...observations.flatMap((o) =>
        o.times.map((t, i) =>
          [
            o.id,
            o.target ?? '',
            o.unit ?? '',
            String(t),
            String(o.values[i]),
            o.sigma ? String(o.sigma[i]) : '',
            ...(timed ? [o.timeSigma ? String(o.timeSigma[i]) : ''] : []),
          ]
            .map(csvCell)
            .join(',')
        )
      ),
    ];
    files[`data/repeat-${r.n}.csv`] = lines.join('\n') + '\n';
    if (calibration)
      files[`calibrations/repeat-${r.n}.json`] = JSON.stringify(calibration, null, 2) + '\n';
    return {
      ...info,
      series: observations.map(
        ({ times: _t, values: _v, sigma: _s, timeSigma: _ts, ...meta }) => meta
      ),
    };
  });
  files['experiment.json'] =
    JSON.stringify({ schema: e.schema, protocol: e.protocol, fit: e.fit, repeats }, null, 2) + '\n';
  return files;
}

/** Read an experiment back from its capsule files. */
export function experimentFromFiles(files: Record<string, string>): Experiment {
  const head = files['experiment.json'];
  if (!head) throw new ExperimentError('No experiment.json.');
  type SeriesMeta = Omit<ObservationSeries, 'times' | 'values'>;
  const raw = JSON.parse(head) as {
    schema: number;
    protocol?: string;
    fit: Experiment['fit'];
    repeats: (RepeatInfo & { n: number; series: SeriesMeta[] })[];
  };
  if (raw.schema !== EXPERIMENT_SCHEMA)
    throw new ExperimentError(
      `experiment.json is schema ${String(raw.schema)}; this studio reads ${EXPERIMENT_SCHEMA}.`
    );
  const repeats: Repeat[] = raw.repeats.map(({ series, ...info }) => {
    const data = files[`data/repeat-${info.n}.csv`];
    if (data === undefined) throw new ExperimentError(`data/repeat-${info.n}.csv is missing.`);
    const { headers, rows } = parseCsv(data);
    const col = (h: string) => headers.indexOf(h);
    const observations = series.map((meta) => {
      const mine = rows.filter((r) => r[col('series')] === meta.id);
      const nums = (h: string) => mine.map((r) => Number(r[col(h)]));
      const has = (h: string) => col(h) >= 0 && mine.some((r) => (r[col(h)] ?? '') !== '');
      const o: ObservationSeries = { ...meta, times: nums('time'), values: nums('value') };
      if (has('sigma')) o.sigma = nums('sigma');
      if (has('time_sigma')) o.timeSigma = nums('time_sigma');
      return o;
    });
    const cal = files[`calibrations/repeat-${info.n}.json`];
    return {
      ...info,
      observations,
      ...(cal ? { calibration: JSON.parse(cal) as RepeatCalibration } : {}),
    };
  });
  return {
    schema: EXPERIMENT_SCHEMA,
    ...(raw.protocol ? { protocol: raw.protocol } : {}),
    fit: raw.fit,
    repeats,
  };
}

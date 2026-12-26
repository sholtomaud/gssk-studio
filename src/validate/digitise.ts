/**
 * Digitising a published plot by hand (FR-VAL-013, ADR 0054): two marks of
 * known value on each axis, then points along each curve, read as times and
 * values and added to the case's model as observations to compare a run
 * with. Points are kept as places on the photo, so moving an axis mark
 * corrects every reading. DOM-free.
 */
import { guessTarget, observationTargets } from '../fit/observations.ts';
import { uniqueId } from '../model/ids.ts';
import { cloneModel, type ObservationSeries, type StudioModel } from '../model/types.ts';
import type { Pt } from './straighten.ts';

export interface PlotAxis {
  /** Two marks on the photo whose values the person reads off the axis. */
  at: [Pt, Pt];
  values: [number | null, number | null];
  log: boolean;
}

export interface DigitisedCurve {
  id: string;
  name: string;
  /** What it measures in the model, as an observation's target; null to go by its name. */
  target: string | null;
  unit: string;
  points: Pt[];
  /** The observation series it was last added as, so adding again replaces it. */
  added?: { modelId: string; id: string };
}

export interface Digitisation {
  x: PlotAxis;
  y: PlotAxis;
  series: DigitisedCurve[];
}

/** As many curves as there are validated chart colours. */
export const MAX_CURVES = 8;

/** How a digitised series' source begins; only such a series is ever replaced. */
export const DIGITISED = 'Digitised by hand from ';

export function newCurve(id: string): DigitisedCurve {
  return { id, name: '', target: null, unit: '', points: [] };
}

/** A fresh start: axis marks near the left and bottom edges, waiting for their values. */
export function startDigitisation(width: number, height: number): Digitisation {
  const at = (x: number, y: number): Pt => [Math.round(width * x), Math.round(height * y)];
  return {
    x: { at: [at(0.15, 0.92), at(0.9, 0.92)], values: [null, null], log: false },
    y: { at: [at(0.08, 0.85), at(0.08, 0.1)], values: [null, null], log: false },
    series: [newCurve('c1')],
  };
}

const minus = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0];

/** What keeps the axes from being read, in words, or null when they can be. */
export function calibrationProblem(d: Digitisation): string | null {
  for (const [axis, name] of [
    [d.x, 'time axis'],
    [d.y, 'value axis'],
  ] as const) {
    const [a, b] = axis.values;
    if (a === null || b === null) return `Give the values at both marks on the ${name}.`;
    if (a === b) return `The two marks on the ${name} need different values.`;
    if (axis.log && (a <= 0 || b <= 0)) return `A log ${name} needs values above zero.`;
    if (Math.hypot(...minus(axis.at[1], axis.at[0])) < 10)
      return `Move the two marks on the ${name} apart.`;
  }
  const u = minus(d.x.at[1], d.x.at[0]);
  const v = minus(d.y.at[1], d.y.at[0]);
  if (Math.abs(cross(u, v)) < 0.2 * Math.hypot(...u) * Math.hypot(...v))
    return 'The two axes run in the same direction. Put the time marks along one and the value marks along the other.';
  return null;
}

function along(axis: PlotAxis, f: number): number {
  const [a, b] = axis.values as [number, number];
  const v = axis.log ? a * (b / a) ** f : a + (b - a) * f;
  // A photo's pixels carry no more than this; it also drops floating-point noise.
  return Number(v.toPrecision(6));
}

/** A place on the photo as a time and value. Throws, saying why, when the axes cannot be read. */
export function readPoint(d: Digitisation, p: Pt): { t: number; v: number } {
  const problem = calibrationProblem(d);
  if (problem) throw new Error(problem);
  // Each axis is read along lines parallel to the other, so a turned or skewed plot reads true.
  const u = minus(d.x.at[1], d.x.at[0]);
  const v = minus(d.y.at[1], d.y.at[0]);
  const det = cross(u, v);
  return {
    t: along(d.x, cross(minus(p, d.x.at[0]), v) / det),
    v: along(d.y, cross(u, minus(p, d.y.at[0])) / det),
  };
}

/** A curve's readings in time order. */
export function readSeries(
  d: Digitisation,
  s: DigitisedCurve
): { times: number[]; values: number[] } {
  const pts = s.points.map((p) => readPoint(d, p)).sort((a, b) => a.t - b.t);
  return { times: pts.map((p) => p.t), values: pts.map((p) => p.v) };
}

const curveName = (d: Digitisation, s: DigitisedCurve) =>
  s.name.trim() || `Curve ${d.series.indexOf(s) + 1}`;

function withPoints(d: Digitisation): DigitisedCurve[] {
  const out = d.series.filter((s) => s.points.length);
  if (!out.length) throw new Error('Click along a curve to add at least one point.');
  return out;
}

/**
 * Add each curve to a copy of the model as an observed series, replacing the
 * one it was added as before if the model still has it.
 */
export function addToModel(
  model: StudioModel,
  modelId: string,
  d: Digitisation,
  source: string
): { model: StudioModel; digitisation: Digitisation; count: number } {
  const next = cloneModel(model);
  const all = [...(next._observations ?? [])];
  const taken = new Set(all.map((o) => o.id));
  const targets = new Set(observationTargets(next).map((t) => t.value));
  const links = new Map<string, string>();
  const curves = withPoints(d);
  for (const s of curves) {
    const name = curveName(d, s);
    const at =
      s.added?.modelId === modelId
        ? all.findIndex((o) => o.id === s.added!.id && o.source?.startsWith(DIGITISED))
        : -1;
    const id = at >= 0 ? all[at]!.id : uniqueId(name, taken);
    taken.add(id);
    const series: ObservationSeries = {
      id,
      name,
      // Its own choice, else what the model was told since, else by its name.
      target:
        s.target && targets.has(s.target)
          ? s.target
          : at >= 0
            ? all[at]!.target
            : guessTarget(next, name),
      ...readSeries(d, s),
      ...(s.unit.trim() ? { unit: s.unit.trim() } : {}),
      source,
    };
    if (at >= 0) all[at] = series;
    else all.push(series);
    links.set(s.id, id);
  }
  next._observations = all;
  return {
    model: next,
    digitisation: {
      ...d,
      series: d.series.map((s) =>
        links.has(s.id) ? { ...s, added: { modelId, id: links.get(s.id)! } } : s
      ),
    },
    count: curves.length,
  };
}

const cell = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);

/** The readings as a CSV that Observations → Import reads back (FR-OBS-001). */
export function digitisedCsv(d: Digitisation): string {
  const curves = withPoints(d);
  const head = curves.map((s) =>
    cell(curveName(d, s) + (s.unit.trim() ? ` (${s.unit.trim()})` : ''))
  );
  const rows = curves.flatMap((s, j) => {
    const r = readSeries(d, s);
    return r.times.map((t, i) => ({ t, j, v: r.values[i]! }));
  });
  rows.sort((a, b) => a.t - b.t);
  return [
    ['time', ...head].join(','),
    ...rows.map((r) => [r.t, ...curves.map((_, j) => (j === r.j ? r.v : ''))].join(',')),
    '',
  ].join('\n');
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const str = (v: unknown) => (typeof v === 'string' ? v : '');

export function normalisePt(v: unknown): Pt | null {
  return Array.isArray(v) && finite(v[0]) && finite(v[1]) ? [v[0], v[1]] : null;
}

function normaliseAxis(raw: unknown): PlotAxis | null {
  if (!isObj(raw) || !Array.isArray(raw.at) || !Array.isArray(raw.values)) return null;
  const a = normalisePt(raw.at[0]);
  const b = normalisePt(raw.at[1]);
  if (!a || !b) return null;
  const value = (v: unknown) => (finite(v) ? v : null);
  return {
    at: [a, b],
    values: [value(raw.values[0]), value(raw.values[1])],
    log: raw.log === true,
  };
}

/** Read a stored digitisation; null when its axes are unreadable. */
export function normaliseDigitisation(raw: unknown): Digitisation | null {
  if (!isObj(raw)) return null;
  const x = normaliseAxis(raw.x);
  const y = normaliseAxis(raw.y);
  if (!x || !y) return null;
  const series = (Array.isArray(raw.series) ? raw.series : []).flatMap((s): DigitisedCurve[] => {
    if (!isObj(s) || !str(s.id)) return [];
    const added = isObj(s.added) ? s.added : {};
    return [
      {
        id: str(s.id),
        name: str(s.name),
        target: str(s.target) || null,
        unit: str(s.unit),
        points: (Array.isArray(s.points) ? s.points : []).flatMap((p) => {
          const pt = normalisePt(p);
          return pt ? [pt] : [];
        }),
        ...(str(added.modelId) && str(added.id)
          ? { added: { modelId: str(added.modelId), id: str(added.id) } }
          : {}),
      },
    ];
  });
  return { x, y, series: series.length ? series : [newCurve('c1')] };
}

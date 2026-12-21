/**
 * Geometry for the Bayesian workflow's small charts (#66): a predictive band
 * against observations, and a trace plot of chains. Pure path strings.
 */
import { linear, niceTicks, type Scale } from './scale.ts';

const fmt = (v: number) => (Math.round(v * 10) / 10).toString();

export function polyline(x: Scale, y: Scale, xs: readonly number[], ys: readonly number[]): string {
  return xs.length ? `M${xs.map((t, i) => `${fmt(x(t))},${fmt(y(ys[i]!))}`).join('L')}` : '';
}

export function area(
  x: Scale,
  y: Scale,
  xs: readonly number[],
  lo: readonly number[],
  hi: readonly number[]
): string {
  if (!xs.length) return '';
  const up = xs.map((t, i) => `${fmt(x(t))},${fmt(y(hi[i]!))}`);
  const down = xs.map((t, i) => `${fmt(x(t))},${fmt(y(lo[i]!))}`).reverse();
  return `M${up.join('L')}L${down.join('L')}Z`;
}

export interface BandInput {
  times: readonly number[];
  p05: readonly number[];
  p25: readonly number[];
  median: readonly number[];
  p75: readonly number[];
  p95: readonly number[];
  observed: { times: readonly number[]; values: readonly number[] };
  /** A vertical line (the hold-out time), if any. */
  cutoff?: number;
}

export interface BandGeometry {
  width: number;
  height: number;
  x: Scale;
  y: Scale;
  band90: string;
  band50: string;
  median: string;
  points: { cx: number; cy: number; held: boolean }[];
  cutoff?: number;
  xTicks: number[];
  yTicks: number[];
}

const PAD = { l: 48, r: 12, t: 10, b: 24 };

export function bandChart(d: BandInput, width = 560, height = 180): BandGeometry {
  const t0 = d.times[0] ?? 0;
  const t1 = d.times[d.times.length - 1] ?? 1;
  const vals = [...d.p05, ...d.p95, ...d.observed.values].filter(Number.isFinite);
  const yt = niceTicks(Math.min(...vals), Math.max(...vals), 4);
  const xt = niceTicks(t0, t1, 6);
  const x = linear([t0, t1], [PAD.l, width - PAD.r]);
  const y = linear(yt.domain, [height - PAD.b, PAD.t]);
  return {
    width,
    height,
    x,
    y,
    band90: area(x, y, d.times, d.p05, d.p95),
    band50: area(x, y, d.times, d.p25, d.p75),
    median: polyline(x, y, d.times, d.median),
    points: d.observed.times.flatMap((t, i) =>
      t >= t0 && t <= t1 && Number.isFinite(d.observed.values[i])
        ? [
            {
              cx: x(t),
              cy: y(d.observed.values[i]!),
              held: d.cutoff !== undefined && t >= d.cutoff,
            },
          ]
        : []
    ),
    ...(d.cutoff !== undefined ? { cutoff: x(d.cutoff) } : {}),
    xTicks: xt.ticks.filter((v) => v >= t0 && v <= t1),
    yTicks: yt.ticks,
  };
}

/** A trace plot: one path per chain, draw index across. */
export function traceChart(
  chains: readonly (readonly number[])[],
  width = 260,
  height = 70
): { paths: string[]; width: number; height: number; lo: number; hi: number } {
  const all = chains.flat().filter(Number.isFinite);
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const n = Math.max(...chains.map((c) => c.length), 2);
  const x = linear([0, n - 1], [2, width - 2]);
  const y = linear([lo, hi], [height - 2, 2]);
  return {
    paths: chains.map((c) =>
      polyline(
        x,
        y,
        c.map((_, i) => i),
        c
      )
    ),
    width,
    height,
    lo,
    hi,
  };
}

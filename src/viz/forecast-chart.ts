/**
 * Geometry of a forecast chart (#64): bands as closed areas, the median as a
 * line, observations as points, and the data cut-off as a vertical line.
 * Pure (path strings and ticks), so the dialog only places them.
 */
import { linear, niceTicks, type Scale } from './scale.ts';

export interface ForecastChartInput {
  times: readonly number[];
  lo90: readonly number[];
  hi90: readonly number[];
  lo50: readonly number[];
  hi50: readonly number[];
  median: readonly number[];
  observed: { times: readonly number[]; values: readonly number[] };
  dataEnd: number;
}

export interface ForecastChartGeometry {
  width: number;
  height: number;
  x: Scale;
  y: Scale;
  band90: string;
  band50: string;
  median: string;
  points: { cx: number; cy: number; after: boolean }[];
  cutoff: number;
  xTicks: number[];
  yTicks: number[];
}

const fmt = (v: number) => (Math.round(v * 10) / 10).toString();

/** A closed area between two series, upper edge forward and lower edge back. */
export function areaPath(
  x: Scale,
  y: Scale,
  times: readonly number[],
  lo: readonly number[],
  hi: readonly number[]
): string {
  const up = times.map((t, i) => `${fmt(x(t))},${fmt(y(hi[i]!))}`);
  const down = times.map((t, i) => `${fmt(x(t))},${fmt(y(lo[i]!))}`).reverse();
  return up.length ? `M${up.join('L')}L${down.join('L')}Z` : '';
}

export function linePath(
  x: Scale,
  y: Scale,
  times: readonly number[],
  v: readonly number[]
): string {
  return times.length ? `M${times.map((t, i) => `${fmt(x(t))},${fmt(y(v[i]!))}`).join('L')}` : '';
}

export function forecastChart(
  d: ForecastChartInput,
  width = 560,
  height = 200,
  pad = { l: 48, r: 12, t: 10, b: 24 }
): ForecastChartGeometry {
  const t0 = d.times[0] ?? 0;
  const t1 = d.times[d.times.length - 1] ?? 1;
  const all = [...d.lo90, ...d.hi90, ...d.observed.values].filter(Number.isFinite);
  const yt = niceTicks(Math.min(...all), Math.max(...all), 4);
  const xt = niceTicks(t0, t1, 6);
  const x = linear([t0, t1], [pad.l, width - pad.r]);
  const y = linear(yt.domain, [height - pad.b, pad.t]);
  return {
    width,
    height,
    x,
    y,
    band90: areaPath(x, y, d.times, d.lo90, d.hi90),
    band50: areaPath(x, y, d.times, d.lo50, d.hi50),
    median: linePath(x, y, d.times, d.median),
    points: d.observed.times.flatMap((t, i) =>
      t >= t0 && t <= t1 && Number.isFinite(d.observed.values[i])
        ? [{ cx: x(t), cy: y(d.observed.values[i]!), after: t >= d.dataEnd }]
        : []
    ),
    cutoff: x(Math.min(Math.max(d.dataEnd, t0), t1)),
    xTicks: xt.ticks.filter((v) => v >= t0 && v <= t1),
    yTicks: yt.ticks,
  };
}

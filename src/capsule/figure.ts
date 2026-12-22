/**
 * A run's levels as a standalone SVG figure for a capsule (issue #95): every
 * symbol that holds a state, over model time, in the eight validated series
 * colours (light theme). Text is escaped, never taken as markup, and no CSS
 * variable is used, so the file draws the same anywhere.
 */
import type { RunResult } from '../sim/run.ts';
import { extent, linear, niceTicks, tickLabel } from '../viz/scale.ts';

/** `--series-1` … `--series-8` in `src/styles/global.css`, light theme. */
const COLOURS = [
  '#2a78d6',
  '#eb6834',
  '#1baf7a',
  '#eda100',
  '#e87ba4',
  '#008300',
  '#6250d6',
  '#e34948',
];

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const W = 720;
const H = 420;
const M = { l: 64, r: 180, t: 24, b: 48 };

/** Coordinates to two decimals: enough for a figure, stable across runs. */
const c = (v: number) => (Math.round(v * 100) / 100).toString();

export function levelsChartSvg(r: RunResult, timeUnit?: string): string {
  const series = r.nodes.filter((n) => n.holdsState);
  const t0 = r.times[0] ?? 0;
  const t1 = r.times[r.times.length - 1] ?? 1;
  const x = linear([t0, t1 === t0 ? t0 + 1 : t1], [M.l, W - M.r]);
  const [lo, hi] = extent(series.map((s) => s.values));
  const yt = niceTicks(Math.min(0, lo), hi);
  const y = linear(yt.domain, [H - M.b, M.t]);
  const xt = niceTicks(t0, t1);
  const out: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Helvetica, Arial, sans-serif" font-size="12">`,
    `<rect width="${W}" height="${H}" fill="#ffffff"/>`,
  ];
  for (const v of yt.ticks) {
    out.push(
      `<line x1="${M.l}" x2="${W - M.r}" y1="${c(y(v))}" y2="${c(y(v))}" stroke="#e6e6e6"/>`,
      `<text x="${M.l - 8}" y="${c(y(v) + 4)}" text-anchor="end" fill="#444444">${escapeXml(tickLabel(v))}</text>`
    );
  }
  for (const v of xt.ticks) {
    if (v < t0 || v > t1) continue;
    out.push(
      `<text x="${c(x(v))}" y="${H - M.b + 18}" text-anchor="middle" fill="#444444">${escapeXml(tickLabel(v))}</text>`
    );
  }
  out.push(
    `<line x1="${M.l}" x2="${W - M.r}" y1="${H - M.b}" y2="${H - M.b}" stroke="#444444"/>`,
    `<text x="${(M.l + W - M.r) / 2}" y="${H - 10}" text-anchor="middle" fill="#444444">${escapeXml(timeUnit ? `time (${timeUnit})` : 'time')}</text>`
  );
  series.forEach((s, i) => {
    const colour = COLOURS[i % COLOURS.length]!;
    const d: string[] = [];
    let pen = 'M';
    for (let k = 0; k < r.times.length; k++) {
      const v = s.values[k] ?? NaN;
      if (!Number.isFinite(v)) {
        pen = 'M';
        continue;
      }
      d.push(`${pen}${c(x(r.times[k]!))} ${c(y(v))}`);
      pen = 'L';
    }
    out.push(
      `<path class="series" d="${d.join(' ')}" fill="none" stroke="${colour}" stroke-width="2"/>`,
      `<rect x="${W - M.r + 16}" y="${M.t + i * 20}" width="12" height="3" fill="${colour}"/>`,
      `<text x="${W - M.r + 34}" y="${M.t + i * 20 + 5}" fill="#222222">${escapeXml(s.label)}</text>`
    );
  });
  out.push('</svg>');
  return `${out.join('\n')}\n`;
}

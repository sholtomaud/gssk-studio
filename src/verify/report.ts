/**
 * The kernel verification report (issue #102): one row per check the
 * verification suite makes (`tests/kernel/verification.test.ts`), with what
 * was expected and where that answer comes from, what the pinned kernel gave,
 * the tolerance and the verdict, plus a header naming the kernel and the
 * studio commit. Pure: the suite writes the JSON, `scripts/report.ts` turns it
 * into `report.tex` (article + booktabs + pgfplots) and a CSV a capsule's
 * `tables/` can hold (ADR 0034).
 */

export const REPORT_VERSION = 1;

/** How an observed value is judged. */
export type Bound =
  | { op: '<'; limit: number }
  | { op: '<='; limit: number }
  | { op: '>'; limit: number }
  | { op: 'between'; lo: number; hi: number }
  | { op: '='; want: number };

export interface CheckRow {
  /** Stable id: `<case>/<method>/<quantity>`. */
  id: string;
  /** What it verifies: an NFR/FR id or an open kernel request (K-15, K-16). */
  requirement: string;
  case: string;
  method: string;
  /** The step, or null when the check spans several. */
  dt: number | null;
  /** What was measured, in words: "relative error at t = 1", "order (dt 0.1 → 0.05)". */
  quantity: string;
  /** The expected value, when there is one number to expect. */
  expected: number | null;
  /** Where the expected answer comes from: a closed form, an invariant, a published solver. */
  source: string;
  observed: number;
  tolerance: string;
  pass: boolean;
}

/** A kernel trajectory beside the exact one, for a figure. */
export interface Comparison {
  id: string;
  label: string;
  method: string;
  dt: number;
  t: number[];
  observed: number[];
  exact: number[];
}

export interface VerificationReport {
  report_version: typeof REPORT_VERSION;
  kernel: { version: string; sha256: string; repo: string; commit: string };
  studio: { commit: string };
  date: string;
  node: string;
  rows: CheckRow[];
  comparisons: Comparison[];
}

export function judge(observed: number, b: Bound): boolean {
  if (!Number.isFinite(observed)) return false;
  switch (b.op) {
    case '<':
      return observed < b.limit;
    case '<=':
      return observed <= b.limit;
    case '>':
      return observed > b.limit;
    case 'between':
      return observed > b.lo && observed < b.hi;
    case '=':
      return observed === b.want;
  }
}

export function describeBound(b: Bound): string {
  switch (b.op) {
    case '<':
    case '<=':
    case '>':
      return `${b.op} ${fmt(b.limit)}`;
    case 'between':
      return `${fmt(b.lo)} to ${fmt(b.hi)}`;
    case '=':
      return `= ${fmt(b.want)}`;
  }
}

/** A number for a table: six significant digits, exponent form when small or large. */
export function fmt(v: number | null): string {
  if (v === null) return '';
  if (!Number.isFinite(v)) return String(v);
  if (v === 0) return '0';
  const a = Math.abs(v);
  return a < 1e-3 || a >= 1e6 ? v.toExponential(3) : String(+v.toPrecision(6));
}

export type RowInput = Omit<CheckRow, 'pass' | 'tolerance'> & { bound: Bound };

export function makeRow(r: RowInput): CheckRow {
  const { bound, ...rest } = r;
  return { ...rest, tolerance: describeBound(bound), pass: judge(r.observed, bound) };
}

const TEX: Record<string, string> = {
  '\\': '\\textbackslash{}',
  '{': '\\{',
  '}': '\\}',
  $: '\\$',
  '&': '\\&',
  '#': '\\#',
  '%': '\\%',
  _: '\\_',
  '^': '\\textasciicircum{}',
  '~': '\\textasciitilde{}',
};

const GREEK: Record<string, string> = { α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta' };

/** Text for LaTeX: special characters escaped, the few non-ASCII symbols the suite uses mapped. */
export function texEscape(s: string): string {
  return s
    .replace(/[\\{}$&#%_^~]/g, (c) => TEX[c]!)
    .replace(/→/g, '$\\to$')
    .replace(/−/g, '$-$')
    .replace(/×/g, '$\\times$')
    .replace(/≤/g, '$\\le$')
    .replace(/≥/g, '$\\ge$')
    .replace(/–/g, '--')
    .replace(/·/g, '$\\cdot$')
    .replace(/[αβγδ]/g, (c) => `$\\${GREEK[c]}$`)
    .replace(/[^\x20-\x7e]/g, '?');
}

/** A number in a table cell: exponents as \num-free math so pdflatex needs no siunitx. */
function texNum(v: number | null): string {
  const s = fmt(v);
  const m = /^(-?[\d.]+)e([+-]\d+)$/.exec(s);
  return m ? `$${m[1]}\\times10^{${Number(m[2])}}$` : s.replace(/^-/, '$-$');
}

function texTolerance(t: string): string {
  return t
    .split(' ')
    .map((w) => (/^-?[\d.]+(e[+-]\d+)?$/.test(w) ? texNum(Number(w)) : texEscape(w)))
    .join(' ')
    .replace(/^</, '$<$')
    .replace(/^>/, '$>$')
    .replace(/^<=/, '$\\le$');
}

/** Downsample a series for a figure, keeping both ends. */
function thin(n: number, max = 80): number[] {
  if (n <= max) return Array.from({ length: n }, (_, i) => i);
  return Array.from({ length: max }, (_, i) => Math.round((i * (n - 1)) / (max - 1)));
}

function plot(c: Comparison): string {
  const idx = thin(c.t.length);
  const coords = (ys: number[]) => idx.map((i) => `(${c.t[i]},${ys[i]})`).join(' ');
  return [
    '\\begin{figure}[h]',
    '\\centering',
    '\\begin{tikzpicture}',
    `\\begin{axis}[width=0.8\\linewidth,height=5cm,xlabel={$t$},ylabel={level},legend pos=outer north east,legend cell align=left]`,
    `\\addplot[thick,black] coordinates {${coords(c.exact)}};`,
    '\\addlegendentry{exact}',
    `\\addplot[only marks,mark=o,mark size=1.2pt,blue] coordinates {${coords(c.observed)}};`,
    `\\addlegendentry{kernel (${texEscape(c.method)}, $\\Delta t=${c.dt}$)}`,
    '\\end{axis}',
    '\\end{tikzpicture}',
    `\\caption{${texEscape(c.label)}}`,
    '\\end{figure}',
  ].join('\n');
}

/** `report.tex`: compiles with pdflatex and the `booktabs` and `pgfplots` packages. */
export function reportTex(r: VerificationReport): string {
  const passed = r.rows.filter((x) => x.pass).length;
  const rows = r.rows.map(
    (x) =>
      `${texEscape(x.case)} & ${texEscape(x.requirement)} & ${texEscape(x.method)} & ${texNum(x.dt)} & ${texEscape(x.quantity)} & ${texNum(x.expected)} & ${texNum(x.observed)} & ${texTolerance(x.tolerance)} & ${x.pass ? 'pass' : '\\textbf{FAIL}'} \\\\`
  );
  const sources = [...new Set(r.rows.map((x) => `${x.case}: ${x.source}`))];
  return `${[
    '\\documentclass[10pt,a4paper]{article}',
    '\\usepackage[margin=2cm,landscape]{geometry}',
    '\\usepackage{booktabs}',
    '\\usepackage{longtable}',
    '\\usepackage{pgfplots}',
    '\\pgfplotsset{compat=1.16}',
    `\\title{GSSK kernel verification report}`,
    `\\author{GSSK Studio verification suite}`,
    `\\date{${texEscape(r.date)}}`,
    '\\begin{document}',
    '\\maketitle',
    '',
    '\\section*{What was run}',
    '\\begin{tabular}{@{}ll@{}}',
    '\\toprule',
    `Kernel & GSSK ${texEscape(r.kernel.version)} (${texEscape(r.kernel.repo)} at \\texttt{${texEscape(r.kernel.commit.slice(0, 12))}}) \\\\`,
    `Kernel SHA-256 & \\texttt{${texEscape(r.kernel.sha256)}} \\\\`,
    `Studio commit & \\texttt{${texEscape(r.studio.commit)}} \\\\`,
    `Node.js & ${texEscape(r.node)} \\\\`,
    `Checks & ${passed} of ${r.rows.length} pass \\\\`,
    '\\bottomrule',
    '\\end{tabular}',
    '',
    '\\section*{Checks}',
    '{\\small',
    '\\begin{longtable}{@{}lllllllll@{}}',
    '\\toprule',
    'Case & Req. & Method & $\\Delta t$ & Quantity & Expected & Observed & Tolerance & Result \\\\',
    '\\midrule',
    '\\endhead',
    ...rows,
    '\\bottomrule',
    '\\end{longtable}',
    '}',
    '',
    '\\section*{Where each expected answer comes from}',
    '\\begin{itemize}',
    ...sources.map((s) => `\\item ${texEscape(s)}`),
    '\\end{itemize}',
    '',
    r.comparisons.length ? '\\section*{Analytic comparisons}' : '',
    ...r.comparisons.map(plot),
    '\\end{document}',
  ].join('\n')}\n`;
}

function csvCell(s: string): string {
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** The rows as CSV, for a capsule's `tables/`. */
export function reportCsv(r: VerificationReport): string {
  const head = 'id,requirement,case,method,dt,quantity,expected,source,observed,tolerance,pass';
  const lines = r.rows.map((x) =>
    [
      x.id,
      x.requirement,
      x.case,
      x.method,
      x.dt ?? '',
      x.quantity,
      x.expected ?? '',
      x.source,
      x.observed,
      x.tolerance,
      x.pass,
    ]
      .map((c) => csvCell(String(c)))
      .join(',')
  );
  return `${head}\n${lines.join('\n')}\n`;
}

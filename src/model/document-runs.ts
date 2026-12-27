/**
 * Figures and tables in a model's paper bound to runs (issue #97, ADR 0035).
 * The `.tex` stays standard LaTeX: a figure is a plain `\includegraphics` in
 * a `figure` float, a table is `tabular` with booktabs rules, and each is
 * marked with a comment naming its run (`% gssk run <id>`). The binding
 * lives with the document, not in new LaTeX: each cited run's manifest
 * (model hash, method, span) and each figure's SVG, so a figure whose run
 * is of an older model can be marked stale (FR-RES-005) and moved to a new
 * run. The model's diagram is a figure too, drawn from the model as it is.
 * Pure: no DOM; the studio draws the SVGs.
 */
import type { BoundRun, ModelDocument } from './types.ts';

export type { BoundRun } from './types.ts';

/** A run is cited by its mark, or by its figure's path (as a chosen suggestion writes it). */
const RUN_CITED = /(?:% gssk run |figures\/)(run-[0-9a-f]{12})(?:\b(?!-)|(?=-levels))/g;

/** The model's diagram in the paper, without its extension. Drawn from the model, never stored. */
export const DIAGRAM_PATH = 'figures/diagram';

/** Where a run's levels figure sits in a project folder, without its extension. */
export function figurePath(id: string): string {
  return `figures/${id}-levels`;
}

/** A figure float for a run's levels, with a caption to finish. */
export function figureLatex(id: string): string {
  return `\\begin{figure}[htbp]
\\centering
% gssk run ${id}
\\includegraphics[width=\\linewidth]{${figurePath(id)}}
\\caption{Levels over time.}
\\label{fig:${id}-levels}
\\end{figure}
`;
}

/** A figure float for the model's diagram. */
export function diagramLatex(modelName: string): string {
  return `\\begin{figure}[htbp]
\\centering
\\includegraphics[width=\\linewidth]{${DIAGRAM_PATH}}
\\caption{${texText(diagramCaption(modelName))}}
\\label{fig:diagram}
\\end{figure}
`;
}

const diagramCaption = (modelName: string) =>
  `Energy systems diagram of ${modelName.trim() || 'the model'}.`;

/** A figure the editor offers while \\includegraphics{ is typed (emulator ADR 0033). */
export interface OfferedFigure {
  name: string;
  title: string;
  caption: string;
}

/** The diagram, the current run's levels, then those of the paper's other runs. */
export function offeredFigures(
  doc: ModelDocument,
  currentRun: string | null,
  modelName: string
): OfferedFigure[] {
  const levels = (id: string, title: string) => ({
    name: `${figurePath(id)}.svg`,
    title,
    caption: 'Levels over time.',
  });
  return [
    { name: `${DIAGRAM_PATH}.svg`, title: 'Model diagram', caption: diagramCaption(modelName) },
    ...(currentRun ? [levels(currentRun, 'Levels, current run')] : []),
    ...Object.keys(doc.figures ?? {})
      .filter((id) => id !== currentRun)
      .map((id) => levels(id, 'Levels, earlier run')),
  ];
}

/** LaTeX-safe text for a caption or a table cell. */
function texText(s: string): string {
  return s.replace(/[\\{}_&%$#^~]/g, (c) =>
    c === '\\' ? '\\textbackslash{}' : c === '~' || c === '^' ? `\\${c}{}` : `\\${c}`
  );
}

/** A statistic to three significant figures, as a table shows it; `--` when there is none. */
function num(text: string | undefined): string {
  const v = Number(text);
  if (text === undefined || text === '' || !Number.isFinite(v)) return '--';
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1000) return String(Math.round(v));
  if (a < 1e-3) {
    const [m, e] = v.toExponential(2).split('e');
    return `$${m}\\times10^{${Number(e)}}$`;
  }
  return v.toPrecision(3);
}

/** One CSV row's cells (RFC 4180 quoting, as the capsule writes them). */
function csvRow(line: string): string[] {
  const cells: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      cells.push(cell);
      cell = '';
    } else cell += ch;
  }
  cells.push(cell);
  return cells;
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * A table float of a run's fit statistics from its capsule CSV
 * (`tables/<id>-fit.csv`, FR-FIT-001), naming that file and its SHA-256.
 * Null when the CSV has no rows.
 */
export async function fitTableLatex(id: string, csv: string): Promise<string | null> {
  const [head, ...lines] = csv.split('\n').filter((l) => l.trim() !== '');
  if (!head || !lines.length) return null;
  const cols = csvRow(head);
  const at = (row: string[], name: string) => row[cols.indexOf(name)];
  const rows = lines.map((l) => {
    const r = csvRow(l);
    return `${texText(at(r, 'series') ?? '')} & ${texText(at(r, 'target') ?? '')} & ${at(r, 'n') ?? '--'} & ${num(at(r, 'rmse'))} & ${num(at(r, 'nse'))} & ${num(at(r, 'kge'))} & ${num(at(r, 'r2'))} \\\\`;
  });
  return `\\begin{table}[htbp]
\\centering
% gssk run ${id}: tables/${id}-fit.csv, sha256 ${await sha256Hex(csv)}
\\caption{Fit of the run to the observations.}
\\label{tab:${id}-fit}
\\begin{tabular}{llrrrrr}
\\toprule
Series & Symbol & $n$ & RMSE & NSE & KGE & $R^2$ \\\\
\\midrule
${rows.join('\n')}
\\bottomrule
\\end{tabular}
\\end{table}
`;
}

/** The runs a document's text cites, once each, in order. */
export function boundRunIds(tex: string): string[] {
  return [...new Set(Array.from(tex.matchAll(RUN_CITED), (m) => m[1]!))];
}

export interface Binding {
  id: string;
  /** current: its run is of the model as it is; stale: of an older model; missing: unknown run. */
  state: 'current' | 'stale' | 'missing';
  /** Whether the document holds this run's levels figure. */
  figure: boolean;
  run?: BoundRun;
}

/** Each cited run's state against the model's current hash. */
export function bindings(doc: ModelDocument, modelHash: string): Binding[] {
  return boundRunIds(doc.tex).map((id) => {
    const run = doc.runs?.[id];
    const figure = doc.figures?.[id] !== undefined;
    if (!run) return { id, state: 'missing', figure };
    return { id, state: run.modelHash === modelHash ? 'current' : 'stale', figure, run };
  });
}

/** The document with a run's manifest (and its levels figure's SVG) kept; the text is unchanged. */
export function withRun(
  doc: ModelDocument,
  id: string,
  run: BoundRun,
  svg?: string
): ModelDocument {
  return {
    ...doc,
    runs: { ...doc.runs, [id]: run },
    ...(svg !== undefined || doc.figures
      ? { figures: { ...doc.figures, ...(svg !== undefined ? { [id]: svg } : {}) } }
      : {}),
  };
}

/** Keep the run and its figure's SVG once the text includes that figure; else the same document. */
export function bindCited(
  doc: ModelDocument,
  id: string,
  run: BoundRun,
  svg: string
): ModelDocument {
  return doc.figures?.[id] === undefined && doc.tex.includes(figurePath(id))
    ? withRun(doc, id, run, svg)
    : doc;
}

/** Keep only the runs and figures the text still cites. */
export function pruneRuns(doc: ModelDocument): ModelDocument {
  const cited = new Set(boundRunIds(doc.tex));
  const keep = <T>(r: Record<string, T> | undefined) => {
    if (!r) return undefined;
    const out = Object.fromEntries(Object.entries(r).filter(([id]) => cited.has(id)));
    return Object.keys(out).length ? out : undefined;
  };
  const runs = keep(doc.runs);
  const figures = keep(doc.figures);
  const { runs: _r, figures: _f, ...rest } = doc;
  return { ...rest, ...(runs ? { runs } : {}), ...(figures ? { figures } : {}) };
}

/**
 * Move a figure from one run to another: its mark, path, label and the
 * references to it, and its files. A table of the old run keeps its numbers,
 * its mark and so its run, until it is inserted again.
 */
export function updateFigure(
  doc: ModelDocument,
  from: string,
  to: string,
  run: BoundRun,
  svg: string
): ModelDocument {
  const tex = doc.tex
    .replace(new RegExp(`% gssk run ${from}(?!:)\\b`, 'g'), `% gssk run ${to}`)
    .split(figurePath(from))
    .join(figurePath(to))
    .split(`fig:${from}-levels`)
    .join(`fig:${to}-levels`);
  const { [from]: _old, ...figures } = doc.figures ?? {};
  return pruneRuns(withRun({ ...doc, tex, figures }, to, run, svg));
}

/** A run in one line, for a tooltip. */
export function manifestText(id: string, run: BoundRun): string {
  return `${id} · model ${run.modelHash.slice(0, 12)} · ${run.method}, t ${run.t_start} to ${run.t_end}, dt ${run.dt} · GSSK ${run.kernelVersion}`;
}

/**
 * A model's document (issue #96, ADR 0035): the paper or worksheet written
 * about it in the Write pane. Standard LaTeX that latex-emulator lays out
 * and pdflatex compiles, kept with the model as editor-only data, so it is
 * saved, backed up and exported with it and never reaches the kernel (the
 * model hash is unchanged).
 */
import { pruneRuns } from './document-runs.ts';
import type { BoundRun, ModelDocument, StudioModel } from './types.ts';

/** LaTeX-safe text for a title or author line. */
export function texText(s: string): string {
  return s.replace(/[\\{}_&%$#^~]/g, (c) =>
    c === '\\' ? '\\textbackslash{}' : c === '~' || c === '^' ? `\\${c}{}` : `\\${c}`
  );
}

/**
 * A new document: an elsarticle preprint, which latex-emulator lays out
 * and checks against pdflatex (emulator ADR 0018), titled after the model.
 */
export function starterDocument(m: StudioModel): ModelDocument {
  const title = texText(m.metadata.name || 'Untitled model');
  const about = m.metadata.description ? texText(m.metadata.description) : 'What the model is for.';
  return {
    tex: `\\documentclass[preprint,12pt]{elsarticle}
\\usepackage{amsmath}
\\usepackage{booktabs}
\\usepackage{graphicx}

\\journal{a journal}

\\begin{document}

\\begin{frontmatter}
\\title{${title}}
\\author{Author name}
\\address{Affiliation}

\\begin{abstract}
${about}
\\end{abstract}

\\begin{keyword}
energy systems \\sep simulation
\\end{keyword}
\\end{frontmatter}

\\section{Introduction}

\\section{Model}

\\section{Results}

\\section{Model and data availability}

\\end{document}
`,
  };
}

/** The model's document, or the starter when it has none yet. */
export function documentOf(m: StudioModel): ModelDocument {
  return m._document ?? starterDocument(m);
}

/** A new model with this document; the input is left as it is. */
export function setDocument(m: StudioModel, doc: ModelDocument): StudioModel {
  return {
    ...m,
    _document: {
      tex: doc.tex,
      ...(doc.bib ? { bib: { ...doc.bib } } : {}),
      ...(doc.runs ? { runs: { ...doc.runs } } : {}),
      ...(doc.figures ? { figures: { ...doc.figures } } : {}),
    },
  };
}

/** A document read from a file, or undefined when it is not one. */
export function parseDocument(raw: unknown): ModelDocument | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const r = raw as Record<string, unknown>;
  if (typeof r.tex !== 'string') return undefined;
  const bib = strings(r.bib);
  const figures = strings(r.figures);
  const runs =
    typeof r.runs === 'object' && r.runs !== null
      ? Object.fromEntries(
          Object.entries(r.runs as Record<string, unknown>).filter((e): e is [string, BoundRun] =>
            isBoundRun(e[1])
          )
        )
      : undefined;
  return {
    tex: r.tex,
    ...(bib && Object.keys(bib).length ? { bib } : {}),
    ...(runs && Object.keys(runs).length ? { runs } : {}),
    ...(figures && Object.keys(figures).length ? { figures } : {}),
  };
}

function strings(raw: unknown): Record<string, string> | undefined {
  return typeof raw === 'object' && raw !== null
    ? Object.fromEntries(
        Object.entries(raw as Record<string, unknown>).filter(
          (e): e is [string, string] => typeof e[1] === 'string'
        )
      )
    : undefined;
}

function isBoundRun(raw: unknown): raw is BoundRun {
  if (typeof raw !== 'object' || raw === null) return false;
  const r = raw as Record<string, unknown>;
  return (
    typeof r.modelHash === 'string' &&
    typeof r.method === 'string' &&
    typeof r.kernelVersion === 'string' &&
    ['t_start', 't_end', 'dt'].every((k) => typeof r[k] === 'number')
  );
}

/** The model with its document's text replaced, or null when the text is what it already has. */
export function withTex(m: StudioModel, tex: string): StudioModel | null {
  const d = documentOf(m);
  // Runs and figures the text no longer cites go with it (issue #97).
  return d.tex === tex ? null : setDocument(m, pruneRuns({ ...d, tex }));
}

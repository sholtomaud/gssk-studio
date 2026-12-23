/**
 * The paper template (issue #98, ADR 0035): a one-column elsarticle
 * preprint about a model, with its run's levels figure and fit table in
 * Results and a "Model and data availability" section that names the
 * capsule, the model hash, the kernel's version and SHA-256, the run and
 * the repeatability step (M9). Standard LaTeX that latex-emulator lays out
 * and pdflatex compiles; the figure and table are bound to the run like
 * any inserted ones (document-runs.ts). Two-column `5p` waits on the
 * emulator laying it out.
 */
import { texText } from './document.ts';
import { figureLatex, withRun } from './document-runs.ts';
import { ladderStep } from '../measure/experiment.ts';
import type { BoundRun, ModelDocument, StudioModel } from './types.ts';

export interface TemplateRun {
  id: string;
  run: BoundRun;
  /** The run's levels chart. */
  svg: string;
  /** The run's fit table (fitTableLatex), or null without observations. */
  fitTable: string | null;
  /** The kernel's SHA-256, from the run's manifest. */
  kernelSha256: string;
}

function repeatability(m: StudioModel): string {
  const e = m._experiment;
  if (!e) return 'a single run';
  const n = e.repeats.length;
  const step = ladderStep(e);
  return step === 'single'
    ? 'a single run'
    : step === 'repeatable'
      ? `repeatable at one site (${n} repeats)`
      : `replicable across sites (${n} repeats)`;
}

export function paperTemplate(m: StudioModel, r: TemplateRun): ModelDocument {
  const title = texText(m.metadata.name || 'Untitled model');
  const about = m.metadata.description ? texText(m.metadata.description) : 'What the model is for.';
  const fig = `fig:${r.id}-levels`;
  const tab = `tab:${r.id}-fit`;
  const results = r.fitTable
    ? `Figure~\\ref{${fig}} shows the levels of the run, and Table~\\ref{${tab}} its fit to the observations.`
    : `Figure~\\ref{${fig}} shows the levels of the run.`;
  const x = r.run;
  const tex = `\\documentclass[preprint,12pt]{elsarticle}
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
energy systems \\sep simulation \\sep energy systems language
\\end{keyword}
\\end{frontmatter}

\\section{Introduction}

What the model is for, and the question it answers.

\\section{Model}

The model's symbols and flows, and where each input's value comes from.

\\section{Results}

${results}

${figureLatex(r.id)}
${r.fitTable ?? ''}
\\section{Model and data availability}

The model, its runs and its data are in its GSSK Studio capsule. Its
manifest, \\texttt{capsule.json}, lists every file with its SHA-256.
\\begin{itemize}
\\item Model hash:\\\\ {\\footnotesize\\texttt{${x.modelHash}}}
\\item Kernel: GSSK ${texText(x.kernelVersion)}, SHA-256:\\\\ {\\footnotesize\\texttt{${r.kernelSha256}}}
\\item Run: \\texttt{${r.id}}, ${texText(x.method)}, $t$ from ${x.t_start} to ${x.t_end}, $\\Delta t = ${x.dt}$
\\item Repeatability: ${repeatability(m)}
\\end{itemize}

\\end{document}
`;
  return withRun({ tex }, r.id, r.run, r.svg);
}

/**
 * A paper's project folder (issues #97, #98; ADR 0035): what pdflatex needs
 * to compile it. `main.tex`, each `.bib` file, each bound figure's SVG (the
 * studio adds its PNG, which the `.tex` includes) and a README naming the
 * runs its figures and tables come from. Pure: the browser zips it, CI
 * compiles it.
 */
import { documentOf } from './document.ts';
import { bindings, figurePath, manifestText } from './document-runs.ts';
import type { StudioModel } from './types.ts';

/** The folder's name: the model's, made safe for a file name. */
export function paperFolderName(m: StudioModel): string {
  const base = m.metadata.name
    .trim()
    .replace(/[^\w.-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base || 'model'}-paper`;
}

/** The folder's text files by path. */
export function paperFolder(m: StudioModel): Record<string, string> {
  const doc = documentOf(m);
  const files: Record<string, string> = { 'main.tex': doc.tex };
  for (const [name, text] of Object.entries(doc.bib ?? {})) files[`${name}.bib`] = text;
  for (const [id, svg] of Object.entries(doc.figures ?? {})) files[`${figurePath(id)}.svg`] = svg;
  const runs = bindings(doc, '').filter((b) => b.run);
  const figures = Object.keys(doc.figures ?? {});
  files['README.md'] = [
    `# ${m.metadata.name || 'Untitled model'}: paper`,
    '',
    'Written in GSSK Studio. Standard LaTeX: compile with',
    '',
    '```',
    'pdflatex main',
    ...(doc.bib && Object.keys(doc.bib).length ? ['bibtex main', 'pdflatex main'] : []),
    'pdflatex main',
    '```',
    '',
    ...(figures.length
      ? [
          'Figures (`main.tex` includes the PNG; the SVG is the same chart):',
          '',
          ...figures.map((id) => `- \`${figurePath(id)}.png\``),
          '',
        ]
      : []),
    ...(runs.length
      ? [
          'Runs its figures and tables come from (`% gssk run <id>` in `main.tex`):',
          '',
          ...runs.map((b) => `- ${manifestText(b.id, b.run!)}`),
          '',
        ]
      : []),
  ].join('\n');
  return files;
}

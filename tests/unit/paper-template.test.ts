import { describe, expect, it } from 'vitest';
import { bindings, type BoundRun } from '../../src/model/document-runs.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { paperTemplate } from '../../src/model/paper-template.ts';
import { cloneModel } from '../../src/model/types.ts';

const A = 'run-aaaaaaaaaaaa';
const run: BoundRun = {
  modelHash: 'a'.repeat(64),
  method: 'rk4',
  t_start: 0,
  t_end: 330,
  dt: 0.05,
  kernelVersion: '5.3.0',
};
const KERNEL = 'b'.repeat(64);
const TABLE = `\\begin{table}[htbp]\n% gssk run ${A}: tables/${A}-fit.csv, sha256 00\n\\end{table}\n`;

describe('the paper template (issue #98)', () => {
  const cistern = () => cloneModel(exampleById('cistern')!.model);
  const make = (table: string | null = TABLE) =>
    paperTemplate(cistern(), { id: A, run, svg: '<svg/>', fitTable: table, kernelSha256: KERNEL });

  it('is a one-column elsarticle preprint with front matter, abstract and keywords', () => {
    const { tex } = make();
    expect(tex).toMatch(/^\\documentclass\[preprint,12pt\]\{elsarticle\}/);
    expect(tex).toContain('\\title{Toilet cistern}');
    expect(tex).toMatch(/\\begin\{abstract\}\nA full flush/);
    expect(tex).toContain('\\begin{keyword}');
    expect(tex).not.toContain('twocolumn');
    expect(tex.trimEnd().endsWith('\\end{document}')).toBe(true);
  });

  it('puts the run’s levels figure and fit table in Results, bound to the run', () => {
    const doc = make();
    const results = doc.tex.slice(doc.tex.indexOf('\\section{Results}'));
    expect(results).toContain(`{figures/${A}-levels}`);
    expect(results).toContain(TABLE);
    expect(results).toContain(`Figure~\\ref{fig:${A}-levels}`);
    expect(results).toContain(`Table~\\ref{tab:${A}-fit}`);
    expect(bindings(doc, run.modelHash)).toEqual([{ id: A, state: 'current', figure: true, run }]);
    expect(doc.figures).toEqual({ [A]: '<svg/>' });
  });

  it('without observations it has the figure and no table', () => {
    const { tex } = make(null);
    expect(tex).toContain(`{figures/${A}-levels}`);
    expect(tex).not.toContain('\\ref{tab:');
  });

  it('says where the model and data are: capsule, model hash, kernel version and SHA-256, run, repeatability', () => {
    const { tex } = make();
    const avail = tex.slice(tex.indexOf('\\section{Model and data availability}'));
    expect(avail).toContain('capsule');
    expect(avail).toContain(`\\texttt{${'a'.repeat(64)}}`);
    expect(avail).toContain(`GSSK 5.3.0`);
    expect(avail).toContain(`\\texttt{${KERNEL}}`);
    expect(avail).toContain(`\\texttt{${A}}`);
    expect(avail).toContain('rk4');
    expect(avail).toMatch(/Repeatability: a single run/);
  });

  it('names the ladder step of a model with repeats', () => {
    const m = cistern();
    m._experiment = {
      schema: 1,
      repeats: [
        { n: 1, date: '2026-01-01', site: 'A', times: [], values: [] },
        { n: 2, date: '2026-01-02', site: 'B', times: [], values: [] },
      ],
    } as unknown as NonNullable<typeof m._experiment>;
    const { tex } = paperTemplate(m, { id: A, run, svg: '', fitTable: null, kernelSha256: KERNEL });
    expect(tex).toMatch(/Repeatability: replicable across sites \(2 repeats\)/);
  });
});

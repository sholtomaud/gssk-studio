import { describe, expect, it } from 'vitest';
import {
  bindings,
  boundRunIds,
  figureLatex,
  fitTableLatex,
  manifestText,
  updateFigure,
  withRun,
  type BoundRun,
} from '../../src/model/document-runs.ts';
import { parseDocument, withTex } from '../../src/model/document.ts';
import type { ModelDocument, StudioModel } from '../../src/model/types.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { cloneModel } from '../../src/model/types.ts';

const A = 'run-aaaaaaaaaaaa';
const B = 'run-bbbbbbbbbbbb';
const run = (modelHash: string): BoundRun => ({
  modelHash,
  method: 'rk4',
  t_start: 0,
  t_end: 330,
  dt: 0.05,
  kernelVersion: '5.3.0',
});
const SVG = '<svg xmlns="http://www.w3.org/2000/svg"/>';

describe('figures and tables bound to runs (issue #97)', () => {
  it('a figure is a plain includegraphics in a figure float, marked with its run', () => {
    const tex = figureLatex(A);
    expect(tex).toContain('\\begin{figure}');
    expect(tex).toContain(`% gssk run ${A}`);
    expect(tex).toContain(`\\includegraphics[width=\\linewidth]{figures/${A}-levels}`);
    expect(tex).toContain(`\\label{fig:${A}-levels}`);
    expect(tex).toContain('\\end{figure}');
    // Standard LaTeX: no commands of our own.
    expect(tex).not.toMatch(/\\gssk/);
  });

  it('a fit table is booktabs from the capsule CSV, naming its file and SHA-256', async () => {
    const csv =
      'series,target,n,excluded,rmse,mae,bias,r2,nse,kge\n' +
      'level_obs,tank,12,0,0.0123456,0.01,-0.002,0.98765,0.9512,0.9\n' +
      '"a,b",pump,3,1,NaN,1,1,1,1,1\n';
    const tex = (await fitTableLatex(A, csv))!;
    expect(tex).toContain('\\begin{table}');
    expect(tex).toMatch(new RegExp(`% gssk run ${A}: tables/${A}-fit\\.csv, sha256 [0-9a-f]{64}`));
    expect(tex).toContain('\\toprule');
    expect(tex).toContain('\\midrule');
    expect(tex).toContain('\\bottomrule');
    expect(tex).toContain('level\\_obs & tank & 12 & 0.0123 & 0.951 & 0.900 & 0.988 \\\\');
    // A comma inside a quoted cell stays in its cell; a missing number is a dash.
    expect(tex).toContain('a,b & pump & 3 & -- &');
    expect(tex).toContain(`\\label{tab:${A}-fit}`);
    expect(await fitTableLatex(A, 'series,target\n')).toBeNull();
  });

  it('finds every run a document cites, once, in order', () => {
    const tex = `${figureLatex(A)}\n${figureLatex(B)}\n% gssk run ${A}: tables/${A}-fit.csv, sha256 00`;
    expect(boundRunIds(tex)).toEqual([A, B]);
    expect(boundRunIds('no runs here')).toEqual([]);
  });

  it('a binding is current while the model is the one its run ran, stale after, missing when unknown', () => {
    let doc: ModelDocument = {
      tex: `${figureLatex(A)}\n${figureLatex(B)}\n% gssk run run-cccccccccccc`,
    };
    doc = withRun(doc, A, run('h1'), SVG);
    doc = withRun(doc, B, run('h0'), SVG);
    expect(bindings(doc, 'h1').map((b) => [b.id, b.state])).toEqual([
      [A, 'current'],
      [B, 'stale'],
      ['run-cccccccccccc', 'missing'],
    ]);
    expect(bindings(doc, 'h1')[0]!.figure).toBe(true);
  });

  it('withRun keeps the run and its figure without touching the text', () => {
    const doc = withRun({ tex: 'x' }, A, run('h1'), SVG);
    expect(doc).toEqual({ tex: 'x', runs: { [A]: run('h1') }, figures: { [A]: SVG } });
    expect(withRun({ tex: 'x' }, A, run('h1'))).toEqual({ tex: 'x', runs: { [A]: run('h1') } });
  });

  it('updating a stale figure moves it to the new run, in the text and its files', () => {
    let doc: ModelDocument = { tex: `See Fig.~\\ref{fig:${A}-levels}.\n${figureLatex(A)}` };
    doc = withRun(doc, A, run('h0'), SVG);
    const next = updateFigure(doc, A, B, run('h1'), '<svg/>');
    expect(next.tex).not.toContain(A);
    expect(next.tex).toContain(`\\ref{fig:${B}-levels}`);
    expect(next.tex).toContain(`{figures/${B}-levels}`);
    expect(next.runs).toEqual({ [B]: run('h1') });
    expect(next.figures).toEqual({ [B]: '<svg/>' });
  });

  it('a table of the old run keeps its numbers, its mark and its run when the figure moves', () => {
    const table = `% gssk run ${A}: tables/${A}-fit.csv, sha256 00\n\\label{tab:${A}-fit}`;
    let doc: ModelDocument = { tex: `${figureLatex(A)}\n${table}` };
    doc = withRun(doc, A, run('h0'), SVG);
    const next = updateFigure(doc, A, B, run('h1'), '<svg/>');
    expect(next.tex).toContain(table);
    expect(next.tex).toContain(`% gssk run ${B}\n`);
    expect(next.tex).toContain(`{figures/${B}-levels}`);
    expect(next.runs).toEqual({ [A]: run('h0'), [B]: run('h1') });
    expect(next.figures).toEqual({ [B]: '<svg/>' });
  });

  it('an edit that drops the last mention of a run drops its record and figure', () => {
    const m: StudioModel = cloneModel(exampleById('cistern')!.model);
    const doc = withRun({ tex: figureLatex(A) }, A, run('h1'), SVG);
    const bound = { ...m, _document: doc };
    const kept = withTex(bound, `${figureLatex(A)}\nMore text.`)!;
    expect(kept._document!.runs).toEqual({ [A]: run('h1') });
    const dropped = withTex(bound, 'Nothing bound.')!;
    expect(dropped._document).toEqual({ tex: 'Nothing bound.' });
  });

  it('describes a run for a tooltip: id, model hash, method and span', () => {
    expect(manifestText(A, run('abcdef0123456789'))).toBe(
      `${A} · model abcdef012345 · rk4, t 0 to 330, dt 0.05 · GSSK 5.3.0`
    );
  });

  it('a file keeps the runs and figures, and drops a malformed run', () => {
    const doc = withRun({ tex: figureLatex(A) }, A, run('h1'), SVG);
    const raw = JSON.parse(JSON.stringify({ ...doc, runs: { ...doc.runs, [B]: { method: 1 } } }));
    expect(parseDocument(raw)).toEqual(doc);
  });
});

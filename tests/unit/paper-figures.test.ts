import { describe, expect, it } from 'vitest';
import {
  bindCited,
  boundRunIds,
  DIAGRAM_PATH,
  diagramLatex,
  figurePath,
  offeredFigures,
  type BoundRun,
} from '../../src/model/document-runs.ts';

const A = 'run-aaaaaaaaaaaa';
const B = 'run-bbbbbbbbbbbb';
const SVG = '<svg xmlns="http://www.w3.org/2000/svg"/>';
const run = (modelHash: string): BoundRun => ({
  modelHash,
  method: 'rk4',
  t_start: 0,
  t_end: 330,
  dt: 0.05,
  kernelVersion: '5.3.0',
});
const include = (path: string) => `\\includegraphics[width=\\linewidth]{${path}}`;

describe('the figures a paper can use (ADR 0035)', () => {
  it('the diagram is a plain figure float, its caption safe for LaTeX', () => {
    const tex = diagramLatex('Grass & grazers_2');
    expect(tex).toContain(include(DIAGRAM_PATH));
    expect(tex).toContain('\\caption{Energy systems diagram of Grass \\& grazers\\_2.}');
    expect(tex).toContain('\\label{fig:diagram}');
    expect(tex).not.toMatch(/\\gssk/);
  });

  it('a run is cited by its figure’s path alone, as a chosen suggestion writes it', () => {
    expect(boundRunIds(include(figurePath(A)))).toEqual([A]);
    expect(boundRunIds(`${include(figurePath(A))}\n% gssk run ${B}\n% gssk run ${A}`)).toEqual([
      A,
      B,
    ]);
  });

  it('citing the current run’s figure keeps the run and its chart with the paper', () => {
    const tex = include(figurePath(A));
    expect(bindCited({ tex }, A, run('h1'), SVG)).toEqual({
      tex,
      runs: { [A]: run('h1') },
      figures: { [A]: SVG },
    });
  });

  it('a paper that does not cite the run’s figure is left as it is', () => {
    const plain = { tex: 'No figures.' };
    expect(bindCited(plain, A, run('h1'), SVG)).toBe(plain);
    const other = { tex: include(figurePath(B)) };
    expect(bindCited(other, A, run('h1'), SVG)).toBe(other);
    const bound = { tex: include(figurePath(A)), figures: { [A]: '<svg/>' } };
    expect(bindCited(bound, A, run('h1'), SVG)).toBe(bound);
  });

  it('offers the diagram, the current run, then the paper’s earlier runs, once each', () => {
    const doc = { tex: '', figures: { [A]: SVG, [B]: SVG } };
    expect(offeredFigures(doc, B, 'Cistern').map((f) => f.name)).toEqual([
      `${DIAGRAM_PATH}.svg`,
      `${figurePath(B)}.svg`,
      `${figurePath(A)}.svg`,
    ]);
    expect(offeredFigures({ tex: '' }, null, 'Cistern')).toHaveLength(1);
  });
});

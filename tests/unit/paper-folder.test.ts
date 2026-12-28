import { describe, expect, it } from 'vitest';
import { figureLatex, withRun, type BoundRun } from '../../src/model/document-runs.ts';
import { setDocument } from '../../src/model/document.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { paperFolder, paperFolderName } from '../../src/model/paper-folder.ts';
import { cloneModel, type ModelDocument } from '../../src/model/types.ts';

const A = 'run-aaaaaaaaaaaa';
const run: BoundRun = {
  modelHash: 'f'.repeat(64),
  method: 'rk4',
  t_start: 0,
  t_end: 330,
  dt: 0.05,
  kernelVersion: '5.3.0',
};

describe('a paper’s project folder (issue #97)', () => {
  const cistern = () => cloneModel(exampleById('cistern')!.model);

  it('is named after the model', () => {
    expect(paperFolderName(cistern())).toBe('Toilet-cistern-paper');
    const m = cistern();
    m.metadata.name = '  ';
    expect(paperFolderName(m)).toBe('model-paper');
  });

  it('a model without a paper exports its starter as main.tex, with a README', () => {
    const files = paperFolder(cistern());
    expect(Object.keys(files).sort()).toEqual(['README.md', 'main.tex']);
    expect(files['main.tex']).toMatch(/^\\documentclass\[preprint,12pt\]\{elsarticle\}/);
    expect(files['README.md']).toContain('pdflatex main');
  });

  it('holds each .bib file and each bound figure’s SVG, and lists the bound runs', () => {
    let doc: ModelDocument = {
      tex: `\\documentclass{article}\n${figureLatex(A)}`,
      bib: { refs: '@book{k,}' },
    };
    doc = withRun(doc, A, run, '<svg/>');
    const files = paperFolder(setDocument(cistern(), doc));
    expect(files['main.tex']).toBe(doc.tex);
    expect(files['refs.bib']).toBe('@book{k,}');
    expect(files[`figures/${A}-levels.svg`]).toBe('<svg/>');
    expect(files['README.md']).toContain(`figures/${A}-levels.png`);
    expect(files['README.md']).toContain(
      `${A} · model ffffffffffff · rk4, t 0 to 330, dt 0.05 · GSSK 5.3.0`
    );
  });
});

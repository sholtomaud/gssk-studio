import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { fitTableCsv, runId } from '../../src/capsule/capsule.ts';
import { levelsChartSvg } from '../../src/capsule/figure.ts';
import { documentOf, setDocument } from '../../src/model/document.ts';
import { bindings, figureLatex, fitTableLatex, withRun } from '../../src/model/document-runs.ts';
import { EXAMPLES, exampleById } from '../../src/model/examples/index.ts';
import { kernelHash } from '../../src/model/kernel-json.ts';
import { paperFolder, paperFolderName } from '../../src/model/paper-folder.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

/**
 * Papers' project folders (issues #97, #98, ADR 0035), built from real runs.
 * When PAPER_DIR names a folder, each paper is written there under its folder
 * name, for CI to compile in pdflatex (scripts/compile-papers.sh). Figures
 * are written as SVG; the script draws their PNGs, as the studio does.
 */
let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

function write(m: StudioModel): void {
  const out = process.env.PAPER_DIR;
  if (!out) return;
  for (const [path, text] of Object.entries(paperFolder(m))) {
    const file = join(out, paperFolderName(m), path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
}

/** The model with its starter paper, and a run's levels figure and fit table inserted before \end{document}. */
async function withRunFigures(m: StudioModel): Promise<StudioModel> {
  const r = await runModel(kernel, m);
  const id = await runId(r.manifest);
  const x = r.manifest;
  const bound = {
    modelHash: x.modelHash,
    method: x.method,
    t_start: x.t_start,
    t_end: x.t_end,
    dt: x.dt,
    kernelVersion: x.kernelVersion,
  };
  const csv = fitTableCsv(m, r);
  const table = csv ? await fitTableLatex(id, csv) : null;
  let doc = withRun(documentOf(m), id, bound, levelsChartSvg(r, m.metadata._time_unit));
  const blocks = `${figureLatex(id)}\n${table ?? ''}`;
  doc = { ...doc, tex: doc.tex.replace('\\end{document}', `${blocks}\n\\end{document}`) };
  return setDocument(m, doc);
}

describe('papers’ project folders', () => {
  it('the cistern paper binds its figure and fit table to a run of the model as it is', async () => {
    const m = await withRunFigures(cloneModel(exampleById('cistern')!.model));
    const doc = documentOf(m);
    const hash = await kernelHash(m);
    expect(bindings(doc, hash).map((b) => [b.state, b.figure])).toEqual([['current', true]]);
    expect(doc.tex).toContain('\\begin{tabular}{llrrrrr}');
    const files = paperFolder(m);
    const [id] = Object.keys(doc.figures!);
    expect(Object.keys(files).sort()).toEqual(
      ['README.md', 'main.tex', `figures/${id}-levels.svg`].sort()
    );
    write(m);
  });

  it('every other example has a starter paper in standard LaTeX', () => {
    for (const ex of EXAMPLES.filter((e) => e.id !== 'cistern')) {
      const m = cloneModel(ex.model);
      const files = paperFolder(m);
      expect(files['main.tex'], ex.id).toMatch(/\\begin\{document\}[\s\S]*\\end\{document\}\n$/);
      write(m);
    }
  });
});

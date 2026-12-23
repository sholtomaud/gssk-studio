import { readFileSync } from 'node:fs';
import { unzipFiles } from '../../src/store/zip.ts';
import { expect, test, type Page } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

/**
 * The Write pane (issue #96, ADR 0035): the model's paper, written in
 * latex-emulator's editor and laid out in its printable preview. The
 * emulator loads on demand, from this origin only.
 */
const LOADED = { timeout: 30_000 };

const preview = (page: Page) =>
  page.frameLocator('write-pane latex-document iframe').locator('.latex-page');
const editor = (page: Page) => page.locator('write-pane latex-source-editor .monaco-editor');

async function openWrite(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await expect(editor(page)).toBeVisible(LOADED);
  await expect(preview(page)).toBeVisible(LOADED);
}

/** Replace the editor's text, as a paste does. */
async function setTex(page: Page, text: string): Promise<void> {
  await editor(page).locator('.native-edit-context, textarea.inputarea').first().focus();
  await expect(editor(page)).toHaveClass(/\bfocused\b/);
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText(text);
}

const PAPER = `\\documentclass{article}
\\title{Grass and grazers}
\\author{A Modeller}
\\begin{document}
\\maketitle
\\section{Results}
The herbivores level off.
\\end{document}
`;

test('the Write pane lays out a starter paper about the model, offline', async ({
  page,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin;
  const foreign: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (!['data:', 'blob:', 'about:'].includes(url.protocol) && url.origin !== origin)
      foreign.push(req.url());
  });
  await openExample(page, 'grassland');
  await expect(page.locator('write-pane')).toHaveCount(0);
  await openWrite(page);
  await expect(preview(page)).toContainText('Grassland food chain', LOADED);
  await expect(editor(page).locator('.view-lines')).toContainText('\\documentclass');
  await expect(page.locator('studio-page .palette')).toBeHidden();
  await page.getByRole('button', { name: 'Diagram', exact: true }).click();
  await expect(page.locator('write-pane')).toBeHidden();
  await expect(page.locator('diagram-canvas [data-node]')).toHaveCount(4);
  expect(foreign).toEqual([]);
});

test('the paper is kept with the model: edits reach the preview, undo and survive a reload', async ({
  page,
}) => {
  await openExample(page, 'grassland');
  await openWrite(page);
  await expect(preview(page)).toContainText('Grassland food chain', LOADED);
  await setTex(page, PAPER);
  await expect(preview(page)).toContainText('Grass and grazers', LOADED);
  await expect(preview(page)).toContainText('The herbivores level off.');

  await page.getByRole('button', { name: /^Undo/ }).click();
  await expect(preview(page)).toContainText('Grassland food chain', LOADED);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (document.querySelector('write-pane latex-source-editor') as unknown as { value: string })
            .value
      )
    )
    .toMatch(/^\\documentclass\[preprint,12pt\]\{elsarticle\}/);
  await page.getByRole('button', { name: /^Redo/ }).click();
  await expect(preview(page)).toContainText('Grass and grazers', LOADED);
  await expect(page.locator('studio-page .saved')).toHaveText('Saved', LOADED);

  await page.reload();
  await expect(page.locator('studio-page .toolbar .name')).not.toBeEmpty();
  await openWrite(page);
  await expect(preview(page)).toContainText('Grass and grazers', LOADED);
});

test('Download PDF prints only the paper, named after its title', async ({ page }) => {
  await openExample(page, 'grassland');
  await openWrite(page);
  await setTex(page, PAPER);
  await expect(preview(page)).toContainText('Grass and grazers', LOADED);
  await page.evaluate(() => {
    const frame = document.querySelector<HTMLIFrameElement>('write-pane latex-document iframe')!;
    const w = window as unknown as { printed?: string };
    frame.contentWindow!.print = () => {
      w.printed = frame.contentDocument!.title;
    };
  });
  await page.getByRole('button', { name: 'Download PDF' }).click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { printed?: string }).printed))
    .toBe('Grass and grazers');
});

const pane = (page: Page) => page.locator('write-pane');
const binding = (page: Page) => pane(page).locator('.bindings li');

test('figures and tables come from runs, are marked stale when the model changes, and move to a new run (issue #97)', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  await openWrite(page);
  // No run yet: nothing to insert.
  await expect(pane(page).getByRole('button', { name: 'Insert levels figure' })).toBeDisabled();
  await run(page);
  await expect(pane(page).getByRole('button', { name: 'Insert levels figure' })).toBeEnabled(
    LOADED
  );

  await pane(page).getByRole('button', { name: 'Insert levels figure' }).click();
  await expect(preview(page).locator('.float.figure img.graphic')).toBeVisible(LOADED);
  await pane(page).getByRole('button', { name: 'Insert fit table' }).click();
  await expect(preview(page)).toContainText('RMSE', LOADED);
  const value = () =>
    page.evaluate(
      () =>
        (
          document.querySelector('write-pane latex-source-editor') as unknown as {
            value: string;
          }
        ).value
    );
  const tex = await value();
  const id = /% gssk run (run-[0-9a-f]{12})/.exec(tex)![1]!;
  expect(tex).toContain(`\\includegraphics[width=\\linewidth]{figures/${id}-levels}`);
  expect(tex).toMatch(new RegExp(`% gssk run ${id}: tables/${id}-fit\\.csv, sha256 [0-9a-f]{64}`));
  await expect(binding(page)).toHaveCount(1);
  await expect(binding(page)).toHaveAttribute('data-state', 'current');
  await expect(binding(page)).toHaveAttribute('title', new RegExp(`^${id} · model [0-9a-f]{12}`));

  // A changed model makes the run, and so the figure and table, stale.
  await page.getByLabel('End time').fill('300');
  await page.getByLabel('End time').blur();
  await expect(binding(page)).toHaveAttribute('data-state', 'stale');
  await expect(pane(page).getByRole('button', { name: 'Insert levels figure' })).toBeDisabled();

  // Run again; the stale figure moves to the new run.
  await run(page);
  await pane(page).getByRole('button', { name: 'Update figures' }).click();
  await expect.poll(value).not.toContain(`figures/${id}-levels`);
  const next = /figures\/(run-[0-9a-f]{12})-levels/.exec(await value())![1]!;
  expect(next).not.toBe(id);
  await expect(pane(page).locator(`.bindings li[data-run="${next}"]`)).toHaveAttribute(
    'data-state',
    'current'
  );
  // The table still names the old run: re-insert it to refresh it.
  await expect(pane(page).locator(`.bindings li[data-run="${id}"]`)).toHaveAttribute(
    'data-state',
    'stale'
  );
  await expect(preview(page).locator('.float.figure img.graphic')).toBeVisible();
});

test('Download project gives a folder pdflatex compiles: main.tex, the figure PNG and a README', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  await run(page);
  await openWrite(page);
  await expect(pane(page).getByRole('button', { name: 'Insert levels figure' })).toBeEnabled(
    LOADED
  );
  await pane(page).getByRole('button', { name: 'Insert levels figure' }).click();
  await expect(binding(page)).toHaveCount(1);
  const id = (await binding(page).getAttribute('data-run'))!;
  const download = page.waitForEvent('download');
  await pane(page).getByRole('button', { name: 'Download project (.zip)' }).click();
  const d = await download;
  expect(d.suggestedFilename()).toBe('Toilet-cistern-paper.zip');
  const files = await unzipFiles(new Uint8Array(readFileSync(await d.path())));
  expect([...files.keys()].sort()).toEqual(
    [
      'Toilet-cistern-paper/README.md',
      'Toilet-cistern-paper/main.tex',
      `Toilet-cistern-paper/figures/${id}-levels.png`,
      `Toilet-cistern-paper/figures/${id}-levels.svg`,
    ].sort()
  );
  const png = files.get(`Toilet-cistern-paper/figures/${id}-levels.png`)!;
  expect([...png.slice(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
  const tex = new TextDecoder().decode(files.get('Toilet-cistern-paper/main.tex'));
  expect(tex).toContain(`{figures/${id}-levels}`);
});

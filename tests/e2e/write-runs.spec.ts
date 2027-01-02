import { readFileSync } from 'node:fs';
import { unzipFiles } from '../../src/store/zip.ts';
import { expect, test, type Page } from './fixtures.ts';
import { openExample, run } from './helpers.ts';
import { bindings, figuresItem, figuresMenu } from './write-helpers.ts';

/**
 * Figures and tables in the Write pane's paper bound to runs (issue #97,
 * ADR 0035): inserted from the current run, marked stale when the model
 * changes, and moved to a new run; and the paper's project folder.
 */
const LOADED = { timeout: 30_000 };

const preview = (page: Page) =>
  page
    .frameLocator('write-pane iframe')
    .frameLocator('latex-preview iframe')
    .locator('.latex-page');
const editor = (page: Page) =>
  page.frameLocator('write-pane iframe').locator('latex-editor .monaco-editor');

async function openWrite(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await expect(editor(page)).toBeVisible(LOADED);
  await expect(preview(page)).toBeVisible(LOADED);
}

const pane = (page: Page) => page.locator('write-pane');

test('figures and tables come from runs, are marked stale when the model changes, and move to a new run (issue #97)', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  await openWrite(page);
  // No run yet: nothing to insert.
  await expect(await figuresItem(page, 'Insert levels figure')).toBeDisabled();
  await run(page);
  await expect(await figuresItem(page, 'Insert levels figure')).toBeEnabled(LOADED);

  await (await figuresItem(page, 'Insert levels figure')).click();
  await expect(preview(page).locator('.float.figure img.graphic')).toBeVisible(LOADED);
  await (await figuresItem(page, 'Insert fit table')).click();
  await expect(preview(page)).toContainText('RMSE', LOADED);
  const value = () =>
    pane(page).evaluate(
      (p) => (p as unknown as { model: { _document: { tex: string } } }).model._document.tex
    );
  await expect.poll(value).toContain('-fit.csv');
  const tex = await value();
  const id = /% gssk run (run-[0-9a-f]{12})/.exec(tex)![1]!;
  expect(tex).toContain(`\\includegraphics[width=\\linewidth]{figures/${id}-levels}`);
  expect(tex).toMatch(new RegExp(`% gssk run ${id}: tables/${id}-fit\\.csv, sha256 [0-9a-f]{64}`));
  await expect(bindings(page)).toHaveCount(1);
  await expect(bindings(page)).toHaveAttribute('data-state', 'current');
  await expect(bindings(page)).toHaveAttribute('title', new RegExp(`^${id} · model [0-9a-f]{12}`));

  // A changed model makes the run, and so the figure and table, stale.
  await page.getByText('Panels', { exact: true }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Inspector' }).click();
  await page.getByLabel('End time').fill('300');
  await page.getByLabel('End time').blur();
  await expect(bindings(page)).toHaveAttribute('data-state', 'stale');
  // The toolbar says so, without opening the menu.
  await expect(figuresMenu(page).locator('summary')).toContainText('1 stale');
  await expect(await figuresItem(page, 'Insert levels figure')).toBeDisabled();

  // Run again; the stale figure moves to the new run.
  await run(page);
  await (await figuresItem(page, 'Update figures')).click();
  await expect.poll(value).not.toContain(`figures/${id}-levels`);
  const next = /figures\/(run-[0-9a-f]{12})-levels/.exec(await value())![1]!;
  expect(next).not.toBe(id);
  await expect(figuresMenu(page).locator(`.bindings li[data-run=\"${next}\"]`)).toHaveAttribute(
    'data-state',
    'current'
  );
  // The table still names the old run: re-insert it to refresh it.
  await expect(figuresMenu(page).locator(`.bindings li[data-run=\"${id}\"]`)).toHaveAttribute(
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
  await expect(await figuresItem(page, 'Insert levels figure')).toBeEnabled(LOADED);
  await (await figuresItem(page, 'Insert levels figure')).click();
  await expect(bindings(page)).toHaveCount(1);
  const id = (await bindings(page).getAttribute('data-run'))!;
  const download = page.waitForEvent('download');
  await (await figuresItem(page, 'Download project (.zip)')).click();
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

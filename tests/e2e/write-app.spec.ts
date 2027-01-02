import { readFileSync } from 'node:fs';
import { unzipFiles } from '../../src/store/zip.ts';
import { expect, test, type Page } from './fixtures.ts';
import { openExample } from './helpers.ts';
import { figuresItem } from './write-helpers.ts';

/**
 * All of latex-emulator in the Write pane, with the studio holding the paper
 * (issues #169 to #171, ADR 0055).
 */
const LOADED = { timeout: 30_000 };
const app = (page: Page) => page.frameLocator('write-pane iframe');
const editor = (page: Page) => app(page).locator('latex-editor .monaco-editor');
const view = (page: Page, name: string) =>
  app(page).getByRole('tab', { name: new RegExp(`^${name}\\b`) });

async function openWrite(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await expect(editor(page)).toBeVisible(LOADED);
}

async function type(page: Page, text: string): Promise<void> {
  await editor(page).locator('.native-edit-context, textarea.inputarea').first().focus();
  await expect(editor(page)).toHaveClass(/\bfocused\b/);
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText(text);
}

test('a version and a comment are saved with the model, and undo leaves them (issue #170)', async ({
  page,
}) => {
  await openExample(page, 'grassland');
  await openWrite(page);
  await type(page, '\\documentclass{article}\n\\begin{document}\nHerbivores\n\\end{document}\n');
  await view(page, 'Versions').click();
  await app(page).getByRole('button', { name: 'Save version' }).click();
  await expect(app(page).getByText('v0.0.1')).toBeVisible();

  await editor(page).locator('.view-line', { hasText: 'Herbivores' }).dblclick();
  await page.keyboard.press('ControlOrMeta+Alt+M');
  const box = app(page).getByRole('textbox', { name: 'Comment' }).first();
  await box.fill('Which ones?');
  await box.press('ControlOrMeta+Enter');
  await view(page, 'Comments').click();
  await expect(app(page).locator('comments-panel')).toContainText('Which ones?');

  // Leaving at once loses neither: a person's click is not instant, and the press tells the app.
  await page.getByRole('link', { name: 'All models' }).click({ delay: 60 });
  await expect(page.locator('studio-page')).toHaveCount(0);
  await page.goBack();
  await openWrite(page);
  await expect(editor(page).locator('.view-lines')).toContainText('Herbivores', LOADED);
  await view(page, 'Comments').click();
  await expect(app(page).locator('comments-panel')).toContainText('Which ones?');

  await type(page, 'Gone');
  await expect(page.getByRole('button', { name: /^Undo/ })).toBeEnabled();
  await page.getByRole('button', { name: /^Undo/ }).click();
  await expect(editor(page).locator('.view-lines')).toContainText('Herbivores');
  await view(page, 'Versions').click();
  await expect(app(page).getByText('v0.0.1')).toBeVisible();
});

test('an image added in the app is saved with the model and in the project folder (issue #170)', async ({
  page,
}) => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );
  await openExample(page, 'grassland');
  await openWrite(page);
  await view(page, 'Explorer').click();
  await app(page)
    .locator('image-panel input[type="file"]')
    .setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: png });
  await expect(app(page).locator('image-panel')).toContainText('photo.png');
  await expect(page.locator('studio-page .toolbar .saved')).toHaveText('Saved');

  const download = page.waitForEvent('download');
  await (await figuresItem(page, 'Download project (.zip)')).click();
  const files = await unzipFiles(new Uint8Array(readFileSync(await (await download).path())));
  expect(Buffer.from(files.get('Grassland-food-chain-paper/photo.png')!)).toEqual(png);
});

test('only one assistant shows at a time (issue #171)', async ({ page }) => {
  await openExample(page, 'grassland');
  const toggle = page.locator('studio-page .assistant-toggle');
  await toggle.click();
  const studios = page.locator('studio-page assistant-panel');
  await expect(studios).toBeVisible();

  await openWrite(page);
  await expect(studios).toBeHidden();
  await expect(toggle).toBeHidden();
  await expect(view(page, 'Assistant setup')).toBeVisible();

  await page.getByRole('button', { name: 'Diagram', exact: true }).click();
  await expect(studios).toBeVisible();
  await expect(toggle).toBeVisible();
});

test('the app keeps nothing of the paper in this origin, and opens again offline', async ({
  page,
  context,
}) => {
  await openExample(page, 'grassland');
  await openWrite(page);
  const names = await page.evaluate(async () => [
    ...Object.keys(localStorage),
    ...(await indexedDB.databases()).map((d) => d.name ?? ''),
  ]);
  expect(names.filter((n) => !n.startsWith('gssk-studio'))).toEqual([]);

  // The service worker controls the page from its next load, and keeps what it serves.
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await openWrite(page);
  await expect(app(page).locator('latex-preview')).toBeVisible(LOADED);
  await context.setOffline(true);
  await page.reload();
  await openWrite(page);
  await context.setOffline(false);
});

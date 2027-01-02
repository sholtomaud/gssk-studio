import { expect, test, type Page } from './fixtures.ts';
import { openExample } from './helpers.ts';
import { figuresItem, figuresMenu } from './write-helpers.ts';

/** Write leaves the room to the paper, and looks like the studio (issue #179, ADR 0056). */
const LOADED = { timeout: 30_000 };
const app = (page: Page) => page.frameLocator('write-pane iframe');
const editor = (page: Page) => app(page).locator('latex-editor .monaco-editor');
const sheet = (page: Page) => app(page).frameLocator('latex-preview iframe').locator('.latex-page');

async function openWrite(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await expect(editor(page)).toBeVisible(LOADED);
  await expect(sheet(page)).toBeVisible(LOADED);
}

test('on a laptop, two bars and no side panel stand between the author and the paper', async ({
  page,
}) => {
  await page.setViewportSize({ width: 977, height: 779 });
  await openExample(page, 'cistern');
  const results = page.locator('studio-page results-panel');
  await expect(results).toBeVisible();
  await openWrite(page);
  await expect(results).toBeHidden();
  await expect(page.locator('inspector-panel')).toBeHidden();

  // The site's own bar, the model's and the app's: the text starts right under them.
  const text = (await editor(page).boundingBox())!;
  expect(text.y).toBeLessThan(140);
  expect(text.width).toBeGreaterThan(400);
  expect((await app(page).locator('.pane-preview').boundingBox())!.width).toBeGreaterThan(400);
  const overflows = await page
    .locator('studio-page .toolbar')
    .evaluate((t) => t.scrollWidth > t.clientWidth);
  expect(overflows).toBe(false);

  // What is opened here is remembered here, and the diagram keeps its own.
  await page.getByText('Panels', { exact: true }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Results' }).click();
  await expect(results).toBeVisible();
  await page.getByRole('button', { name: 'Diagram', exact: true }).click();
  await expect(page.locator('inspector-panel')).toBeVisible();
  await expect(figuresMenu(page)).toBeHidden();
  await openWrite(page);
  await expect(results).toBeVisible();
  await expect(page.locator('inspector-panel')).toBeHidden();

  // A click in the paper closes the menu.
  await figuresItem(page, 'Insert diagram');
  await editor(page).click();
  await expect(figuresMenu(page)).not.toHaveAttribute('open');
});

test('the app takes the studio’s colours, and follows its theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await openExample(page, 'cistern');
  await openWrite(page);
  const toolbar = app(page).locator('.toolbar');
  const text = app(page).locator('.monaco-editor-background').first();
  await expect(toolbar).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(text).toHaveCSS('background-color', 'rgb(252, 252, 251)');

  // The theme picked in the studio, whatever the system's is.
  await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
  await expect(toolbar).toHaveCSS('background-color', 'rgb(34, 34, 33)');
  await expect(text).toHaveCSS('background-color', 'rgb(26, 26, 25)');
  await expect(sheet(page)).toHaveCSS('background-color', 'rgb(255, 255, 255)');

  await page.evaluate(() => delete document.documentElement.dataset.theme);
  await expect(toolbar).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(toolbar).toHaveCSS('background-color', 'rgb(34, 34, 33)');
});

test('the page opens in a window of its own, and follows the model and the text', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  await openWrite(page);
  const opened = page.waitForEvent('popup');
  await app(page).getByRole('button', { name: 'Open the preview in its own window' }).click();
  const popup = await opened;
  const out = popup.frameLocator('latex-preview iframe').locator('.latex-page');
  await expect(out).toContainText('Toilet cistern', LOADED);
  await (await figuresItem(page, 'Insert diagram')).click();
  await expect(out.locator('.float.figure img.graphic')).toBeVisible(LOADED);
  await popup.close();
  await expect(sheet(page).locator('.float.figure img.graphic')).toBeVisible(LOADED);

  // Leaving the model closes its window.
  const again = page.waitForEvent('popup');
  await app(page).getByRole('button', { name: 'Open the preview in its own window' }).click();
  const closed = (await again).waitForEvent('close');
  await page.getByRole('link', { name: 'All models' }).click();
  await closed;
});

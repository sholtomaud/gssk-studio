import { expect, test, type Page } from './fixtures.ts';
import { openExample } from './helpers.ts';

/**
 * The Write pane (issue #96, ADR 0035): the model's paper, written in
 * latex-emulator's editor and laid out in its printable preview. The
 * emulator loads on demand, from this origin only.
 */
const LOADED = { timeout: 30_000 };

const app = (page: Page) => page.frameLocator('write-pane iframe');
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
    .poll(() => editor(page).locator('.view-line').first().textContent())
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
  await app(page)
    .locator('latex-preview iframe')
    .evaluate((frame: HTMLIFrameElement) => {
      const w = window.top as unknown as { printed?: string };
      frame.contentWindow!.print = () => {
        w.printed = frame.contentDocument!.title;
      };
    });
  await app(page).getByRole('button', { name: 'Download' }).click();
  await app(page).getByRole('menuitem', { name: 'Download PDF' }).click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { printed?: string }).printed))
    .toBe('Grass and grazers');
});

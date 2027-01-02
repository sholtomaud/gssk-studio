import { readFileSync } from 'node:fs';
import { expect, test, type Page } from './fixtures.ts';
import { openExample } from './helpers.ts';

/**
 * What the pinned latex-emulator brings to the Write pane's editor (ADR
 * 0035), under the studio's own CSP and build: its language worker finds its
 * dictionaries, and its completions open.
 */
const LOADED = { timeout: 30_000 };
const editor = (page: Page) =>
  page.frameLocator('write-pane iframe').locator('latex-editor .monaco-editor');

async function openWrite(page: Page): Promise<void> {
  await openExample(page, 'grassland');
  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await expect(editor(page)).toBeVisible(LOADED);
}

async function setTex(page: Page, text: string): Promise<void> {
  await editor(page).locator('.native-edit-context, textarea.inputarea').first().focus();
  await expect(editor(page)).toHaveClass(/\bfocused\b/);
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText(text);
}

const paper = (body: string) =>
  `\\documentclass{article}\n\\begin{document}\n${body}\n\\end{document}\n`;

test('the paper is spell-checked: a misspelt word is marked, a right one is not', async ({
  page,
}) => {
  await openWrite(page);
  const marks = editor(page).locator('[class*="squiggly-"]');
  await setTex(page, paper('The herbivorres level off.'));
  await expect(marks).toHaveCount(1, LOADED);
  await setTex(page, paper('The herbivores level off.'));
  await expect(marks).toHaveCount(0, LOADED);
});

test('typing a command offers completions', async ({ page }) => {
  await openWrite(page);
  await setTex(page, '');
  await page.keyboard.type('\\subsec');
  await expect(
    editor(page)
      .locator('.suggest-widget .monaco-list-row')
      .filter({ hasText: 'subsection' })
      .first()
  ).toBeVisible(LOADED);
});

/**
 * The service worker keeps assets/write/ from first use until the build's
 * version changes, and that version covers only the files outside it. The
 * pane's chunk carries the pin's commit, so its hashed name, which the
 * studio's chunk imports, changes with the pin, and so does the version:
 * without it, someone who had opened the pane would keep the old emulator.
 */
test('the pane carries the pinned commit, so an upgrade reaches returning visitors', async ({
  page,
}) => {
  const pin = JSON.parse(readFileSync('vendor/latex-emulator/EMULATOR_PIN.json', 'utf8')) as {
    commit: string;
  };
  await openWrite(page);
  await expect(page.locator('link[data-latex-emulator]')).toHaveAttribute(
    'data-latex-emulator',
    pin.commit
  );
});

import { expect, test, type Page } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

/**
 * The studio's diagram and run charts as the paper's figures (ADR 0035):
 * SVG, inserted by a button or chosen while typing \includegraphics{.
 */
const LOADED = { timeout: 30_000 };
const pane = (page: Page) => page.locator('write-pane');
const editor = (page: Page) =>
  page.frameLocator('write-pane iframe').locator('latex-editor .monaco-editor');
const figures = (page: Page) =>
  page
    .frameLocator('write-pane iframe')
    .frameLocator('latex-preview iframe')
    .locator('.float.figure img.graphic');
const binding = (page: Page) => pane(page).locator('.bindings li');

async function openWrite(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await expect(editor(page)).toBeVisible(LOADED);
}

/** The diagram the app is given (the CSP keeps the test from fetching its blob: URL). */
const svgOf = (page: Page) =>
  pane(page).evaluate((p) =>
    (p as unknown as { shownFigures: { images: Record<string, Blob> } }).shownFigures.images[
      'figures/diagram.svg'
    ]!.text()
  );

test('Insert diagram puts the model’s diagram in the paper, kept up to date and in light colours', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await openExample(page, 'cistern');
  await openWrite(page);
  const insert = pane(page).getByRole('button', { name: 'Insert diagram' });
  await insert.click();
  await expect(figures(page)).toBeVisible(LOADED);
  await expect(insert).toBeDisabled();
  const first = await svgOf(page);
  expect(first).toContain('Cistern');
  // Dark ink on white paper, though the studio is in its dark theme.
  expect(first).toContain('fill="#ffffff"');
  const ink = /<text[^>]*style="[^"]*?[; ]fill:rgb\((\d+)/.exec(first)![1]!;
  expect(Number(ink)).toBeLessThan(128);

  // A renamed symbol reaches the paper's diagram; double-clicking it opens the diagram.
  await page.getByRole('button', { name: 'Diagram', exact: true }).click();
  await page.locator('diagram-canvas [data-node]').first().click();
  await page.getByLabel('Label', { exact: true }).fill('Rain tank');
  await page.getByLabel('Label', { exact: true }).blur();
  await openWrite(page);
  await expect.poll(() => svgOf(page), LOADED).toContain('Rain tank');
  await figures(page).dblclick();
  await expect(page.locator('diagram-canvas')).toBeVisible();
});

test('typing \\includegraphics{ offers the diagram and the run’s chart, and choosing the chart binds it', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  await openWrite(page);
  await run(page);
  await expect(pane(page).getByRole('button', { name: 'Insert levels figure' })).toBeEnabled(
    LOADED
  );
  await editor(page).locator('.native-edit-context, textarea.inputarea').first().focus();
  await expect(editor(page)).toHaveClass(/\bfocused\b/);
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText(
    '\\documentclass{article}\n\\usepackage{graphicx}\n\\begin{document}\nx\n\\end{document}'
  );
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('End');
  await page.keyboard.type(' \\includegraphics{');
  const rows = editor(page).locator('.suggest-widget .monaco-list-row');
  await expect(rows).toHaveCount(2, LOADED);
  await expect(rows.first()).toContainText('figures/diagram');
  await rows.nth(1).click();
  await expect(binding(page)).toHaveAttribute('data-state', 'current', LOADED);
  await expect(binding(page)).toContainText('Figure');
  await expect(
    page
      .frameLocator('write-pane iframe')
      .frameLocator('latex-preview iframe')
      .locator('img.graphic')
  ).toBeVisible(LOADED);
});

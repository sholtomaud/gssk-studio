import { expect, test, type Page } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

/**
 * The paper template (issue #98, ADR 0035): a one-column elsarticle
 * preprint about the model, filled from its current run.
 */
const LOADED = { timeout: 30_000 };

const pane = (page: Page) => page.locator('write-pane');
const preview = (page: Page) =>
  page
    .frameLocator('write-pane iframe')
    .frameLocator('latex-preview iframe')
    .locator('.latex-page');
const template = (page: Page) => pane(page).getByRole('button', { name: 'Use the paper template' });

test('the cistern paper starts from the template: figure, fit table and availability from the run', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await expect(preview(page)).toContainText('Toilet cistern', LOADED);
  // The template needs a run of the model as it is.
  await expect(template(page)).toBeDisabled();
  await run(page);
  await expect(template(page)).toBeEnabled(LOADED);
  await template(page).click();

  await expect(preview(page)).toContainText('Model and data availability', LOADED);
  await expect(preview(page)).toContainText('Repeatability: a single run');
  await expect(preview(page)).toContainText('GSSK 5.3.0');
  await expect(preview(page).locator('.float.figure img.graphic')).toBeVisible(LOADED);
  await expect(preview(page)).toContainText('RMSE');
  await expect(pane(page).locator('.bindings li')).toHaveAttribute('data-state', 'current');
  // Once the paper is its own, the template is not offered over it.
  await expect(template(page)).toBeHidden();

  await page.getByRole('button', { name: /^Undo/ }).click();
  await expect(preview(page)).not.toContainText('Repeatability', LOADED);
  await expect(template(page)).toBeEnabled();
});

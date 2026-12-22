import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('set a transformity from a cited table, run, and read emergy and its indices (issue #35)', async ({
  page,
}) => {
  await openExample(page, 'reservoir');
  await page.locator('[data-node="rain"]').click();
  const section = page.locator('inspector-panel section.emergy');
  await section.locator('select[name="transformity-preset"]').selectOption('rain-chemical');
  await expect(section.locator('input[name="quality_input"]')).toHaveValue('18199');
  await expect(section.locator('[data-role="quality-source"]')).toContainText('Odum 1996');
  await expect(section.locator('[data-role="quality-source"]')).toContainText('9.44E24');
  await section.locator('select[name="emergy-class"]').selectOption('R');

  await run(page);
  await page.getByRole('button', { name: 'Emergy and sustainability indices' }).click();
  const view = page.locator('results-panel .emergy-view');
  await expect(view.locator('tr[data-index="%R"] td').first()).toHaveText('1');
  // No purchased emergy: the yield ratio is undefined, not infinite.
  await expect(view.locator('tr[data-index="EYR"] td').first()).toHaveText('—');
  await expect(view.locator('tr[data-index="EYR"] .def')).toContainText('Y/F');
  await expect(view.locator('table.emergy-flows tr')).not.toHaveCount(1);
  await expect(view.locator('.provenance')).toContainText('emergy algebra');
  await expect(view.locator('.provenance')).toContainText('model ');
});

test('the emergy view says what it needs when no source has a transformity (issue #35)', async ({
  page,
}) => {
  await openExample(page, 'reservoir');
  await run(page);
  await page.getByRole('button', { name: 'Emergy and sustainability indices' }).click();
  await expect(page.locator('results-panel .emergy-view .empty')).toContainText('transformity');
});

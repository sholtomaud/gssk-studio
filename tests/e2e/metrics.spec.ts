import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('define a metric on the model and read it after a run, with its formula and source (issue #67)', async ({
  page,
}) => {
  await openExample(page, 'bills');
  await run(page);
  await page.getByRole('button', { name: /^Metrics/ }).click();
  const form = page.getByRole('form', { name: 'Define a metric' });
  await form.locator('select[name="metric-kind"]').selectOption('max_drawdown');
  await form.locator('select[name="metric-target"]').selectOption('bank');
  await form.getByRole('button', { name: 'Add metric' }).click();
  const row = page.locator('tr[data-metric="max_drawdown"]');
  await expect(row).toContainText('Maximum drawdown');
  await expect(row.locator('td').nth(1)).toContainText('%');
  await expect(row).toContainText('min over t');

  // It is part of the model: undo takes it away.
  await page.keyboard.press('Control+z');
  await expect(row).toHaveCount(0);
});

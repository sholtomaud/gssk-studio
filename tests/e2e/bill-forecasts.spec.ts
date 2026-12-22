import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('forecast bills against actual bills: the leak quarter is flagged, a report exports (issue #80)', async ({
  page,
}) => {
  await openExample(page, 'water-bill');
  await run(page);
  await page.getByRole('button', { name: /^Bills/ }).click();
  const rows = page.locator('tr[data-bill]');
  await expect(rows).toHaveCount(8);
  await expect(page.locator('tr[data-flag="outside"]')).toHaveCount(1);
  await expect(page.locator('tr[data-flag="outside"]')).toContainText('12–15');
  await expect(rows.first()).toContainText('Water utility');

  const download = page.waitForEvent('download');
  await rows.first().getByRole('button', { name: 'Report' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('bill-water_bill-3.html');

  // Enter the last quarter's bill: it is compared, and undo takes it away.
  const form = page.getByRole('form', { name: 'Enter a bill' });
  await form.locator('input[name="bill-at"]').fill('24');
  await form.locator('input[name="bill-amount"]').fill('175');
  await form.locator('input[name="bill-usage"]').fill('45.5');
  await form.getByRole('button', { name: 'Add bill' }).click();
  await expect(page.locator('tr[data-bill="water_bill:24"]')).toContainText('yes');
  await page.keyboard.press('Control+z');
  await expect(page.locator('tr[data-bill="water_bill:24"]')).not.toContainText('yes');
});

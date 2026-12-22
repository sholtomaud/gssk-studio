import { expect, test } from './fixtures.ts';
import { clickEdge, openExample, run } from './helpers.ts';

test('a quarterly water bill: inherited tariff, a bill mark, the amount owed charted (issue #79)', async ({
  page,
}) => {
  await openExample(page, 'water-bill');
  await expect(page.locator('[data-edge="supply"] .bill-mark')).toHaveCount(1);
  await clickEdge(page, 'supply');
  const inspector = page.locator('inspector-panel');
  await expect(inspector.locator('select[name="billing"]')).toHaveValue('billed');
  await expect(inspector.locator('input[name="bill-period"]')).toHaveValue('3');
  await expect(inspector).toContainText('Inherited from Water utility');

  await run(page);
  await expect(page.locator('results-panel .series')).toContainText('water_bill: owed');

  // Back to pay as you go: the mark goes, and undo brings it back.
  await inspector.locator('select[name="billing"]').selectOption('payg');
  await expect(page.locator('[data-edge="supply"] .bill-mark')).toHaveCount(0);
  await page.keyboard.press('Control+z');
  await expect(page.locator('[data-edge="supply"] .bill-mark')).toHaveCount(1);
});

test('tariffs are edited in the model’s inspector', async ({ page }) => {
  await openExample(page, 'water-bill');
  const tariff = page.locator('inspector-panel fieldset[data-tariff="water_tariff"]');
  await expect(tariff.locator('input[name="tariff-usage"]')).toHaveValue('2.8');
  await expect(tariff.locator('select[name="tariff-seller"]')).toHaveValue('utility');
  await expect(tariff.locator('textarea[name="tariff-changes"]')).toHaveValue('12: 3 | fixed 0.42');
  await tariff.locator('input[name="tariff-usage"]').fill('2 up to 30; 4');
  await expect(page.locator('studio-page')).toContainText('first block’s price');
});

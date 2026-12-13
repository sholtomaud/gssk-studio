import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('calibrate a starting level with bounds, holding out the last observations (issue #32)', async ({
  page,
}) => {
  await openExample(page, 'reservoir');
  // Start the reservoir too low, so its starting level is worth fitting.
  await page.locator('[data-node="reservoir"]').click();
  await page.locator('inspector-panel input[name="value"]').fill('10');
  await page.locator('inspector-panel input[name="value"]').blur();
  await run(page);
  await page.getByRole('button', { name: 'Fit to observations' }).click();
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Calibrate rates and values' });
  const level = dialog.locator('.param[data-key="node:reservoir:value"]');
  await expect(dialog.locator('fieldset legend', { hasText: 'Starting levels' })).toBeVisible();
  // Fit only the starting level: rates stay as they are.
  for (const box of await dialog.locator('input[name="rate"]').all()) await box.uncheck();
  await level.locator('input[name="param"]').check();
  await expect(level.locator('input[name="lo:node:reservoir:value"]')).toHaveValue('0');
  await level.locator('input[name="hi:node:reservoir:value"]').fill('200');
  await dialog.locator('input[name="holdout"]').fill('70');
  await dialog.getByRole('button', { name: 'Calibrate', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: 'Calibration result' })).toBeVisible({
    timeout: 30_000,
  });
  const after = Number(
    await dialog.locator('tr[data-key="node:reservoir:value"] td').nth(2).textContent()
  );
  expect(after).toBeGreaterThan(30);
  expect(after).toBeLessThan(70);
  await expect(
    dialog.getByRole('heading', { name: /Validation: observations from t = 70/ })
  ).toBeVisible();
  await expect(dialog.locator('table.holdout-result tbody tr')).toHaveCount(1);
  await dialog.getByRole('button', { name: 'Apply values' }).click();
  await expect(page.locator('.toast')).toContainText('Calibrated values applied');
  // The applied level is the fitted one (its calibration mark: tests/kernel/calibrate-params).
  await page.locator('[data-node="reservoir"]').click();
  // The table rounds for reading; the model keeps six significant figures.
  const applied = Number(await page.locator('inspector-panel input[name="value"]').inputValue());
  expect(applied).toBeCloseTo(after, 1);
});

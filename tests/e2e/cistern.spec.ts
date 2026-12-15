import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('toilet cistern: calibrate on the full flush, validate on the half flush (issue #92)', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  await run(page);
  await page.getByRole('button', { name: 'Fit to observations' }).click();
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Calibrate rates and values' });
  // The float valve's rate and the flush valve's: a switch's rate is listed with the rates.
  for (const box of await dialog.locator('input[name="rate"]').all()) await box.uncheck();
  await dialog.locator('input[name="rate"][value="refill"]').check();
  await dialog.locator('.param[data-key="node:flush_valve:params.k"] input[name="param"]').check();
  await dialog.locator('input[name="holdout"]').fill('175');
  await dialog.getByRole('button', { name: 'Calibrate', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: 'Calibration result' })).toBeVisible({
    timeout: 30_000,
  });
  await expect(dialog.locator('tr[data-key="edge:refill:params.k"]')).toBeVisible();
  await expect(dialog.locator('tr[data-key="node:flush_valve:params.k"]')).toBeVisible();
  await expect(
    dialog.getByRole('heading', { name: /Validation: observations from t = 175/ })
  ).toBeVisible();
  await expect(dialog.locator('table.holdout-result tbody tr')).toHaveCount(1);
});

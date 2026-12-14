import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('calibrate the household bills example end to end: shape, then values, then validate (issue #32)', async ({
  page,
}) => {
  // A shape comparison is a search of a few thousand kernel runs (ADR 0027).
  test.setTimeout(240_000);
  await openExample(page, 'bills');
  await run(page);
  await page.getByRole('button', { name: 'Fit to observations' }).click();

  // 1. The electricity bill's shape, fitted on two years with the third held out.
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Calibrate rates and values' });
  await dialog.locator('input[name="holdout"]').fill('24');
  // The retailer is observed itself, so it is the input offered first.
  await expect(dialog.locator('select[name="shape-node"]')).toHaveValue('retailer');
  await dialog.getByRole('button', { name: 'Compare shapes' }).click();
  await expect(dialog.getByRole('heading', { name: 'Shape of Electricity retailer' })).toBeVisible({
    timeout: 200_000,
  });
  const best = dialog.locator('table.shapes-result tbody tr').first();
  await expect(best).toHaveAttribute('data-shape', 'sine');
  await best.getByRole('button', { name: 'Use' }).click();
  await expect(page.locator('.toast')).toContainText('Calibrated values applied');

  // 2. Groceries and the opening balance, with the same hold-out.
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  for (const box of await dialog.locator('input[name="rate"]').all()) await box.uncheck();
  await dialog.locator('input[name="rate"][value="groceries_bill"]').check();
  await dialog.locator('.param[data-key="node:bank:value"] input[name="param"]').check();
  await dialog.locator('input[name="holdout"]').fill('24');
  await dialog.getByRole('button', { name: 'Calibrate', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: 'Calibration result' })).toBeVisible({
    timeout: 60_000,
  });
  const groceries = Number(
    await dialog.locator('tr[data-rate="groceries_bill"] td').nth(2).textContent()
  );
  // The synthetic data were made with $820 a month.
  expect(groceries).toBeGreaterThan(780);
  expect(groceries).toBeLessThan(860);
  // 3. Judged on the third year, which the fit never saw.
  await expect(
    dialog.getByRole('heading', { name: /Validation: observations from t = 24/ })
  ).toBeVisible();
  await expect(dialog.locator('table.holdout-result tbody tr')).toHaveCount(2);
  await dialog.getByRole('button', { name: 'Apply values' }).click();
  await expect(page.locator('.toast')).toContainText('Calibrated values applied');
});

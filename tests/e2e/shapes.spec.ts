import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('compare input shapes and use the one the data favour (issue #32)', async ({ page }) => {
  // A shape comparison is a search of a few thousand kernel runs (ADR 0027): longer than the 30 s default.
  test.setTimeout(180_000);
  await openExample(page, 'reservoir');
  await run(page);
  await page.getByRole('button', { name: 'Fit to observations' }).click();
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Calibrate rates and values' });
  await expect(dialog.locator('fieldset legend', { hasText: 'Input shape' })).toBeVisible();
  await dialog.locator('select[name="shape-node"]').selectOption('rain');
  await dialog.getByRole('button', { name: 'Compare shapes' }).click();
  await expect(dialog.getByRole('heading', { name: 'Shape of Catchment inflow' })).toBeVisible({
    timeout: 150_000,
  });
  const rows = dialog.locator('table.shapes-result tbody tr');
  await expect(rows).toHaveCount(5);
  // Ranked by AIC: the first row is the favoured shape, at ΔAIC 0.
  await expect(rows.first()).toHaveClass(/best/);
  await expect(rows.first().locator('td').nth(3)).toHaveText('0');
  const shape = await rows.first().getAttribute('data-shape');
  await rows.first().getByRole('button', { name: 'Use' }).click();
  await expect(page.locator('.toast')).toContainText('Calibrated values applied');
  // The input now carries that waveform (the inspector names it).
  await page.locator('[data-node="rain"]').click();
  await expect(page.locator('inspector-panel select[name="waveform"]')).toHaveValue(shape!);
});

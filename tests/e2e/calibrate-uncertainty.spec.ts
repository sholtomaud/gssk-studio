import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('a calibration shows each rate’s 95% interval, the model comparison and its assumptions (#45)', async ({
  page,
}) => {
  await openExample(page, 'reservoir');
  await page.locator('[data-edge="runoff"] .hit').dispatchEvent('pointerdown', { button: 0 });
  await page.locator('inspector-panel input[name="k"]').fill('1.6');
  await run(page);
  await page.getByRole('button', { name: 'Fit to observations' }).click();
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Calibrate rates' });
  await dialog.getByRole('button', { name: 'Calibrate', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: 'Calibration result' })).toBeVisible({
    timeout: 30_000,
  });
  await expect(dialog.locator('table.rates-result th', { hasText: '95% interval' })).toBeVisible();
  const cells = dialog.locator('tr[data-rate="runoff"] td');
  const after = Number(await cells.nth(2).textContent());
  const [lo, hi] = (await cells.nth(4).textContent())!.split('–').map((s) => Number(s.trim()));
  expect(lo).toBeLessThan(after);
  expect(hi).toBeGreaterThan(after);
  await expect(dialog.locator('[data-comparison]')).toContainText(
    'AIC prefers the calibrated rates'
  );
  await expect(dialog.locator('[data-comparison]')).toContainText('Likelihood-ratio test');
  await expect(dialog).toContainText('Intervals and comparison assume');
});

import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('a calibration forecasts past its data with bands, the cut-off and their sources (#64)', async ({
  page,
}) => {
  await openExample(page, 'reservoir');
  await page.locator('[data-edge="runoff"] .hit').dispatchEvent('pointerdown', { button: 0 });
  await page.locator('inspector-panel input[name="k"]').fill('1.6');
  await run(page);
  await page.getByRole('button', { name: 'Fit to observations' }).click();
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Calibrate rates' });
  await dialog.getByRole('checkbox', { name: /^supply/ }).uncheck();
  await dialog.getByLabel('Hold out observations from time').fill('60');
  await dialog.getByRole('button', { name: 'Calibrate', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: 'Calibration result' })).toBeVisible({
    timeout: 60_000,
  });
  await dialog.getByLabel('Forecast to time').fill('150');
  await dialog.getByLabel('Forecast samples').fill('60');
  await dialog.getByLabel('Forecast seed').fill('4');
  await dialog.getByRole('button', { name: 'Forecast', exact: true }).click();
  const chart = dialog.getByRole('img', { name: /Forecast of .* to t = 150/ });
  await expect(chart).toBeVisible({ timeout: 60_000 });
  await expect(chart.locator('path.band90')).toHaveCount(1);
  await expect(chart.locator('path.band50')).toHaveCount(1);
  await expect(chart.locator('path.median')).toHaveCount(1);
  await expect(chart.locator('line.cutoff')).toHaveAttribute('data-cutoff', '60');
  await expect(chart.locator('circle.obs.held').first()).toBeAttached();
  await expect(dialog.locator('figure.forecast-series figcaption')).toContainText('Back-test on');
  const sources = dialog.locator('[data-sources]');
  await expect(sources).toContainText('Includes: fitted parameters');
  await expect(sources).toContainText('observation noise');
  await expect(sources).toContainText('Not included: future inputs');
  await expect(sources).toContainText('seed 4');
});

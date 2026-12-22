import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('calibrate from several seeded starts on the worker pool and see whether they agree (#59)', async ({
  page,
}) => {
  await openExample(page, 'reservoir');
  await page.locator('[data-edge="runoff"] .hit').dispatchEvent('pointerdown', { button: 0 });
  await page.locator('inspector-panel input[name="k"]').fill('1.6');
  await run(page);
  await page.getByRole('button', { name: 'Fit to observations' }).click();
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Calibrate rates' });
  await dialog.getByLabel('Starting points', { exact: true }).fill('4');
  await dialog.getByLabel('Seed for the starting points').fill('9');
  await dialog.getByRole('button', { name: 'Calibrate', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: 'Calibration result' })).toBeVisible({
    timeout: 60_000,
  });
  const starts = dialog.locator('[data-starts="4"]');
  await expect(starts).toContainText('4 starting points (seed 9)');
  await expect(starts).toContainText(/reached the same misfit|other local optima/);
  await expect(dialog.locator('tr[data-rate="runoff"]')).toBeVisible();
});

test('a 100-run ensemble runs in seeded chunks on the pool (#59, FR-ENS-001)', async ({ page }) => {
  await openExample(page, 'reservoir');
  await run(page);
  await page.getByRole('button', { name: /Ensemble/ }).click();
  await page.locator('results-panel input[name="ens_runs"]').fill('100');
  await page.locator('results-panel input[name="ens_seed"]').fill('5');
  await page.getByRole('button', { name: 'Run ensemble' }).click();
  await expect(page.locator('results-panel .badge.ens')).toHaveText(
    'Band: 100 runs, k ± 10 %, seed 5',
    { timeout: 30_000 }
  );
  await expect(page.locator('results-panel path.band')).toHaveCount(2);
});

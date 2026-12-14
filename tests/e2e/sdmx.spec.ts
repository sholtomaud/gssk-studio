import { expect, test } from './fixtures.ts';
import { openExample } from './helpers.ts';

test('import a downloaded ABS SDMX-CSV file as observations, no network (issue #32)', async ({
  page,
}) => {
  await openExample(page, 'household');
  await page
    .locator('inspector-panel input[type="file"]')
    .setInputFiles('tests/fixtures/abs-household-spending-sdmx.csv');
  const toast = page.locator('.toast');
  await expect(toast).toContainText('Imported 2 series');
  // Periods, not a numeric time column: timed from the first one, at t_start.
  await expect(toast).toContainText('SDMX periods from 2024-01 at t = 0');
  // One series per spending category, named by it.
  await expect(page.locator('inspector-panel select[name="obs-electricity"]')).toHaveCount(1);
  await expect(page.locator('inspector-panel select[name="obs-water_and_sewerage"]')).toHaveCount(
    1
  );
});

import { expect, test } from './fixtures.ts';
import { openExample } from './helpers.ts';

/**
 * Issue #101: two synthetic repeats of the toilet cistern, each calibrated on
 * its own readings and compared in one table.
 */
const TIMES = [
  0, 5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70,
  75, 80, 85, 90, 110, 130, 150, 170,
];
// A quicker float valve than repeat 1's: full again by about 50 s (litres, synthetic).
const LITRES = [
  6, 6, 6, 4.5, 3.3, 2.4, 1.5, 0.9, 0.6, 0.3, 0.6, 1.2, 2.7, 3.9, 4.8, 5.4, 5.7, 5.9, 6, 6, 6, 6, 6,
  6, 6, 6, 6, 6, 6, 6, 6,
];
const CSV = `time,tank (L)\n${TIMES.map((t, i) => `${t},${LITRES[i]}`).join('\n')}\n`;

test('two repeats of the cistern, calibrated and compared in one table (issue #101)', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  const sec = page.locator('experiment-section');
  await sec.locator('input[name="exp-site"]').fill('Household A');
  await sec.getByRole('button', { name: 'Start experiment' }).click();
  await expect(sec.locator('li[data-repeat="1"]')).toContainText('Household A');
  await expect(sec).toContainText('One repeat so far');

  await sec.locator('input[name="repeat-when"]').fill('2026-12-08');
  await sec.locator('input[type="file"]').setInputFiles({
    name: 'repeat-2.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(CSV),
  });
  await expect(sec.locator('li[data-repeat="2"]')).toContainText('2026-12-08');
  await expect(sec).toContainText('Repeated at the same site');

  await sec.getByRole('button', { name: 'Calibrate repeats' }).click();
  const table = sec.getByRole('table', { name: 'Spread across repeats' });
  await expect(table).toBeVisible({ timeout: 60_000 });
  await expect(table.locator('thead th')).toHaveText(['Parameter', '#1', '#2', 'Mean', 'SD']);
  const refill = table.locator('tr[data-key="edge:refill:params.k"] td');
  await expect(refill).toHaveCount(4);
  for (const cell of await refill.all()) await expect(cell).not.toHaveText('–');
  // The quicker valve fits a larger rate than repeat 1's.
  const [r1, r2] = await Promise.all([refill.nth(0).innerText(), refill.nth(1).innerText()]);
  expect(Number(r2)).toBeGreaterThan(Number(r1));
  await expect(sec.locator('li[data-repeat="2"]')).toContainText('calibrated');

  // One undo takes back the whole calibration.
  await page.keyboard.press('Control+z');
  await expect(table).toHaveCount(0);
});

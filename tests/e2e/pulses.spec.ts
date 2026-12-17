import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('bills and pay are charted as pulses per period on their own axis (FR-RES-007)', async ({
  page,
}) => {
  await openExample(page, 'budget');
  await run(page);
  const panel = page.locator('results-panel');
  // Storages first, as lines on the left axis; no pulses, so no period menu or right axis.
  await expect(panel.locator('.series-line')).toHaveCount(2);
  await expect(panel.locator('.series-line.pulse')).toHaveCount(0);
  await expect(panel.locator('select[name="pulse-period"]')).toBeHidden();

  // Rent and salary are bars of what moved each month, not a running total.
  await panel.locator('.series button', { hasText: 'Rent' }).click();
  await panel.locator('.series button', { hasText: 'Salary' }).click();
  await expect(panel.locator('.series-line.pulse')).toHaveCount(2);
  await expect(panel.locator('.series-line:not(.pulse)')).toHaveCount(2);
  await expect(panel.locator('.axis-right')).toHaveCount(1);
  await expect(panel.locator('.axis-title')).toHaveText([
    'Bars: per 1 time unit',
    'Lines: level or total',
  ]);
  const period = panel.locator('select[name="pulse-period"]');
  await expect(period).toBeVisible();
  // The run has no time unit set, so periods are whole time units; 36 months fit one each.
  await expect(period).toHaveValue('1');
  // 36 monthly bars, each a closed rectangle.
  const rent = panel.locator('.series-line.pulse[data-series="rent"]');
  await expect(rent).toHaveAttribute('d', /^(M[^Z]+Z){36}$/);

  // The tooltip reads the month's amounts: 1,800 rent against 5,200 pay.
  const plot = panel.locator('.plot svg rect[fill="transparent"]');
  const box = (await plot.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height / 2);
  const tip = panel.locator('.tip');
  await expect(tip).toContainText('Rent per 1 time unit');
  await expect(tip.locator('.r', { hasText: 'Rent per 1 time unit' }).locator('b')).toHaveText(
    '1,800'
  );
  await expect(tip.locator('.r', { hasText: 'Salary per 1 time unit' }).locator('b')).toHaveText(
    '5,200'
  );

  // Summed over a longer period, the bars are fewer and taller.
  await period.selectOption({ label: '10 time units' });
  await expect(rent).toHaveAttribute('d', /^(M[^Z]+Z){4}$/);
});

test('with a time unit, pulses are per calendar period (FR-RES-007)', async ({ page }) => {
  await openExample(page, 'budget');
  await page.locator('inspector-panel select[name="time_unit"]').selectOption('mo');
  await run(page);
  const panel = page.locator('results-panel');
  await panel.locator('.series button', { hasText: 'Rent' }).click();
  const period = panel.locator('select[name="pulse-period"]');
  await expect(period.locator('option')).toHaveText(['month', 'quarter', 'year']);
  await expect(panel.locator('.axis-title').first()).toHaveText('Bars: per month');
  await period.selectOption({ label: 'quarter' });
  await expect(panel.locator('.axis-title').first()).toHaveText('Bars: per quarter');
  await expect(panel.locator('.series-line.pulse[data-series="rent"]')).toHaveAttribute(
    'd',
    /^(M[^Z]+Z){12}$/
  );
});

import { readFile } from 'node:fs/promises';
import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

/**
 * Issue #99: print a worksheet with the model's prediction, then type a filled
 * sheet back in; its readings become observations the Fit view compares.
 * The readings are synthetic (NFR-PRIV-002).
 */
test('a cistern worksheet out, and its readings back in as observations (issues #99, #100)', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  const inspector = page.locator('inspector-panel');
  // Start from no readings, so the worksheet plans its own times.
  await inspector.getByRole('button', { name: /^Remove Ruler/ }).click();
  await inspector.getByRole('button', { name: 'Enter readings…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Enter readings' });
  await expect(dialog.locator('select[name="method"]')).toHaveValue('ruler-clock');
  await expect(dialog.locator('select[name="target"]')).toHaveValue('tank');

  // The worksheet: the safety box, the method's table and the run's prediction.
  const download = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Worksheet (.tex)' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('toilet-cistern-ruler-clock-worksheet.tex');
  const tex = await readFile((await file.path())!, 'utf8');
  expect(tex).toContain('\\section*{Safety}');
  expect(tex).toContain('No step involves mains electricity');
  expect(tex).toContain('Clock time (s) & Depth (mm)');
  expect(tex).toContain('Cistern, predicted (L)');
  expect(tex).toMatch(/^0 & 6 \\\\$/m);

  // The filled sheet, typed back in: a 40 × 15 cm tank read in mm.
  await dialog.locator('input[name="length"]').fill('40');
  await dialog.locator('input[name="width"]').fill('15');
  const depths = ['100', '100', '95', '98', '100', '100', '100', '100', '100', '100', '100'];
  const cells = dialog.locator('tbody input[name="depth"]');
  await expect(cells).toHaveCount(depths.length);
  for (const [i, d] of depths.entries()) await cells.nth(i).fill(d);
  await dialog.getByRole('button', { name: 'Add readings' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.toast')).toContainText('11 readings as L');
  await expect(inspector.locator('select[name="obs-ruler_and_clock"]')).toHaveValue('tank');

  await run(page);
  await page.getByRole('button', { name: 'Fit to observations' }).click();
  const row = page.locator('results-panel tr[data-obs="ruler_and_clock"]');
  await expect(row).toBeVisible();
  await expect(row.locator('td').nth(2)).toHaveText('11');
});

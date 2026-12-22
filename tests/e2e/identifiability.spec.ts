import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

/** The reservoir's runoff is k × the catchment's supply: only their product is observed. */
test('the calibrate dialog flags values the data cannot pin down, with advice and a profile (#63)', async ({
  page,
}) => {
  await openExample(page, 'reservoir');
  await run(page);
  await page.getByRole('button', { name: 'Fit to observations' }).click();
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Calibrate rates' });
  await dialog.getByRole('checkbox', { name: 'Supply of Catchment inflow' }).check();
  await dialog.getByRole('checkbox', { name: /^supply/ }).uncheck();

  await dialog.getByRole('button', { name: 'Check identifiability' }).click();
  const before = dialog.locator('.identifiability li[data-flag="collinear"]');
  await expect(before).toContainText('as their product');
  await expect(before).toContainText('Fix all but one');

  await dialog.getByRole('button', { name: 'Calibrate', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: 'Calibration result' })).toBeVisible({
    timeout: 60_000,
  });
  await expect(dialog.getByRole('heading', { name: 'What the data pinned down' })).toBeVisible();
  const flag = dialog.locator('ul.flags li', { hasText: /supply of Catchment inflow/ }).first();
  await expect(flag).toBeVisible();
  await flag.getByRole('button', { name: 'Profile rate k of runoff' }).click();
  await expect(flag.locator('[data-profile]')).toHaveAttribute('data-profile', 'flat', {
    timeout: 60_000,
  });
  await expect(flag.locator('[data-profile="flat"]')).toContainText('do not bound');
});

test('a well-posed choice passes the check (#63)', async ({ page }) => {
  await openExample(page, 'reservoir');
  await run(page);
  await page.getByRole('button', { name: 'Fit to observations' }).click();
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Calibrate rates' });
  await dialog.getByRole('checkbox', { name: /^supply/ }).uncheck();
  await dialog.getByRole('button', { name: 'Check identifiability' }).click();
  await expect(dialog.locator('[data-identifiable]')).toContainText(
    'Every chosen value is informed'
  );
});

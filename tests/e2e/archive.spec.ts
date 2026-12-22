import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

/**
 * Issue #69: a model that does not meet the archiving rules is refused with
 * its reasons, and checking sends nothing anywhere.
 */
test('archiving an ineligible model is refused with the reasons, and nothing is sent', async ({
  page,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin;
  const foreign: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (url.protocol !== 'data:' && url.protocol !== 'blob:' && url.origin !== origin) {
      foreign.push(req.url());
    }
  });
  await openExample(page, 'reservoir');
  await run(page);
  await page.getByText('Export', { exact: true }).click();
  await page.getByRole('menuitem', { name: 'Archive to Zenodo…' }).click();

  const dialog = page.getByRole('dialog', { name: 'Archive to Zenodo' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.verdict')).toContainText('can’t be archived yet');
  await expect(dialog.locator('.reasons li')).toContainText([
    'The model has no acceptance criteria (issue #58)',
    'The model card has no licence.',
    'The model card names no person as an author.',
  ]);
  // A current run is there, so that is not a reason.
  await expect(dialog.locator('.reasons')).not.toContainText('There is no run');
  await expect(dialog.locator('.publish')).toContainText('reservoir/data/gauge.csv');
  await expect(dialog.locator('.publish')).toContainText(
    'Observed series “Reservoir gauge (synthetic)”'
  );
  await expect(dialog).toContainText('nothing is sent to Zenodo');
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
  expect(foreign).toEqual([]);
});

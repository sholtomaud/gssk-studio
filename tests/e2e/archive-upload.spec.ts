import { readFileSync } from 'node:fs';
import { expect, test, type Page } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

/**
 * Issue #69, step 2 (ADR 0051): a model whose cited acceptance criteria pass
 * is uploaded to Zenodo as a draft, only after the person agrees to the exact
 * calls, and never published. Zenodo is mocked with the recorded-shape fixtures.
 */
const fixture = (name: string) =>
  readFileSync(new URL(`../fixtures/zenodo/${name}.json`, import.meta.url), 'utf8');

async function acceptedReservoir(page: Page) {
  await openExample(page, 'reservoir');
  await run(page);
  const button = page.getByRole('button', { name: 'Acceptance…' });
  if (!(await button.isVisible()))
    await page.getByRole('button', { name: 'Fit to observations' }).click();
  await button.click();
  const acc = page.getByRole('dialog', { name: 'Acceptance criteria' });
  await acc.getByRole('button', { name: 'Suggest from the data' }).click();
  const rows = acc.locator('tr[data-criterion]');
  await expect(rows).toHaveCount(2);
  for (const i of [0, 1]) {
    await rows.nth(i).getByRole('button', { name: 'Approve' }).click();
    await expect(rows.nth(i)).toHaveAttribute('data-verdict', 'pass');
  }
  await acc.getByRole('button', { name: 'Close' }).click();
}

async function openArchive(page: Page) {
  await page.getByText('Export', { exact: true }).click();
  await page.getByRole('menuitem', { name: 'Archive to Zenodo…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Archive to Zenodo' });
  await expect(dialog).toBeVisible();
  return dialog;
}

test('an accepted model is uploaded as a draft after consent, and never published', async ({
  page,
}) => {
  const calls: { method: string; url: string; auth: string | null }[] = [];
  await page.route('https://sandbox.zenodo.org/**', async (route) => {
    const req = route.request();
    calls.push({
      method: req.method(),
      url: req.url(),
      auth: req.headers()['authorization'] ?? null,
    });
    const url = req.url();
    const body =
      req.method() === 'POST'
        ? fixture('create')
        : url.includes('/api/files/')
          ? fixture('upload')
          : fixture('metadata');
    await route.fulfill({
      status: req.method() === 'POST' ? 201 : 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body,
    });
  });
  await acceptedReservoir(page);
  const dialog = await openArchive(page);
  const create = dialog.getByRole('button', { name: 'Create draft on Zenodo' });

  // Without a person or licence it is refused, with the reasons.
  await expect(dialog.locator('.reasons')).toContainText('names no person as an author');
  await expect(create).toBeDisabled();
  await dialog.getByLabel('Creators, one per line').fill('Person, Ada 0000-0002-1825-009X');
  await dialog.getByLabel('Licence').fill('CC-BY-4.0');
  await expect(dialog.locator('.verdict')).toHaveText('This model meets the archiving rules.');
  await expect(dialog.locator('.standards')).toContainText('Moriasi et al. (2007)');
  await dialog.getByLabel('Include the observed data').uncheck();
  await expect(dialog.locator('.publish')).not.toContainText('data/gauge.csv');

  await dialog.getByLabel('Server').selectOption({ label: 'sandbox.zenodo.org (a test server)' });
  await expect(create).toBeDisabled();
  await dialog.getByLabel('Zenodo token').fill('secret-token');
  await expect(create).toBeEnabled();

  // Refusing the consent sends nothing.
  await create.click();
  const consent = page.getByRole('dialog', { name: 'Send this?' });
  await expect(consent.locator('.payload')).toContainText(
    'POST https://sandbox.zenodo.org/api/deposit/depositions (an empty draft)'
  );
  await expect(consent.locator('.payload')).toContainText('"title": "Reservoir"');
  await expect(consent.locator('.payload')).not.toContainText('secret-token');
  await consent.getByRole('button', { name: 'Don’t send' }).click();
  await expect(dialog.locator('.status')).toHaveText('Not sent.');
  expect(calls).toEqual([]);

  await create.click();
  await consent.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(dialog.locator('.status')).toContainText('Draft created. Nothing is published yet');
  await expect(
    dialog.getByRole('link', { name: 'review and publish it on Zenodo' })
  ).toHaveAttribute('href', 'https://sandbox.zenodo.org/deposit/542201');
  await expect(dialog.locator('.status')).toContainText('10.5072/zenodo.542201');

  expect(calls[0]).toMatchObject({
    method: 'POST',
    url: 'https://sandbox.zenodo.org/api/deposit/depositions',
  });
  expect(calls.at(-1)).toMatchObject({
    method: 'PUT',
    url: 'https://sandbox.zenodo.org/api/deposit/depositions/542201',
  });
  expect(calls.filter((c) => c.url.includes('/api/files/')).length).toBeGreaterThan(1);
  for (const c of calls) {
    expect(c.auth).toBe('Bearer secret-token');
    expect(c.url).not.toContain('/actions/publish');
  }
  expect(calls.some((c) => c.url.includes('gauge.csv'))).toBe(false);

  // The token is not kept once the dialog closes.
  await dialog.getByRole('button', { name: 'Close' }).click();
  const again = await openArchive(page);
  await expect(again.getByLabel('Zenodo token')).toHaveValue('');
});

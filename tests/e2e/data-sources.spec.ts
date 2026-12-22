/**
 * Data sources (issue #50, ADR 0040, NFR-PRIV-003): listed on Settings, all
 * off; nothing foreign until a source is turned on and a request approved;
 * then only that source's own origins. The local data server is answered by a
 * recorded, synthetic route, so nothing reaches a network.
 */
import { expect, test, type Page } from './fixtures.ts';

const BASE = 'http://127.0.0.1:8765';

/** A synthetic local data server, recording each request. */
async function localServer(page: Page): Promise<string[]> {
  const seen: string[] = [];
  await page.route(`${BASE}/**`, async (route) => {
    seen.push(route.request().url());
    await route.fulfill({
      json: { sites: [{ id: 'G1', name: 'Synthetic gauge' }] },
      headers: { 'access-control-allow-origin': '*' },
    });
  });
  return seen;
}

function foreignRequests(page: Page, origin: string): string[] {
  const foreign: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (url.protocol === 'data:' || url.protocol === 'blob:') return;
    if (url.origin !== origin) foreign.push(req.url());
  });
  return foreign;
}

async function openSource(page: Page) {
  await page.goto('settings');
  const card = page.locator('data-sources-card');
  const source = card.locator('[data-source="local-server"]');
  await expect(source.getByRole('heading', { name: 'Local data server' })).toBeVisible();
  return { card, source };
}

test('Settings lists every data source, off, with its licence and origins', async ({ page }) => {
  const { source } = await openSource(page);
  await expect(source.getByRole('checkbox', { name: 'Use Local data server' })).not.toBeChecked();
  await expect(source.locator('.origins')).toHaveText('http://localhost:*, http://127.0.0.1:*');
  await expect(source).toContainText('Your own data');
  await expect(source).toContainText('No key needed');
  await expect(source.getByRole('search')).toHaveCount(0);
  await expect(source.getByRole('form', { name: 'Search Local data server' })).toHaveCount(0);
});

test('nothing leaves until a source is on and a request approved, then only to it', async ({
  page,
  baseURL,
}) => {
  const seen = await localServer(page);
  const foreign = foreignRequests(page, new URL(baseURL!).origin);
  const { card, source } = await openSource(page);
  expect(foreign).toEqual([]);

  await source.getByRole('checkbox', { name: 'Use Local data server' }).check();
  await source.getByLabel('Address on this computer').fill(BASE);
  await source.getByLabel('Address on this computer').press('Tab');
  expect(foreign).toEqual([]);

  // Refused: nothing is sent, and the refusal is logged.
  await source.getByLabel('Search for a site or series').fill('gauge');
  await source.getByRole('button', { name: 'Search' }).click();
  const dialog = page.getByRole('dialog', { name: 'Send this?' });
  await expect(dialog).toContainText(`GET ${BASE}/search?q=gauge`);
  await dialog.getByRole('button', { name: 'Don’t send' }).click();
  await expect(card.locator('.data-msg')).toHaveText('Not fetched.');
  expect(seen).toEqual([]);
  expect(foreign).toEqual([]);

  // Approved: one GET to the source's own origin.
  await source.getByRole('button', { name: 'Search' }).click();
  await dialog.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(source.getByRole('list', { name: 'Local data server results' })).toHaveText(
    'Synthetic gauge (G1)'
  );
  expect(seen).toEqual([`${BASE}/search?q=gauge`]);
  expect(foreign.every((u) => u.startsWith(`${BASE}/`))).toBe(true);

  await card.locator('details.data-log summary').click();
  await expect(card.locator('details.data-log summary')).toHaveText(
    'Data requests this session (2)'
  );
  await expect(card.locator('table.data-calls tbody tr').first()).toContainText('200');
});

test('turning a source off stops its requests without asking', async ({ page }) => {
  const seen = await localServer(page);
  const { source } = await openSource(page);
  const on = source.getByRole('checkbox', { name: 'Use Local data server' });
  await on.check();
  await expect(source.getByRole('button', { name: 'Search' })).toBeVisible();
  await on.uncheck();
  await expect(source.getByRole('button', { name: 'Search' })).toHaveCount(0);
  await page.reload();
  await expect(on).not.toBeChecked();
  expect(seen).toEqual([]);
});

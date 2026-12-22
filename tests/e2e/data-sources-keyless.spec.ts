/**
 * The keyless sources (issue #55, ADR 0040, NFR-PRIV-003): listed on Settings,
 * off, with licence and origins; once turned on and a request approved, a
 * search goes to that source's origin only. The source is answered by a
 * synthetic route, so nothing reaches a network.
 */
import { expect, test, type Page } from './fixtures.ts';

const EA = 'https://environment.data.gov.uk';

async function eaStations(page: Page): Promise<string[]> {
  const seen: string[] = [];
  await page.route(`${EA}/**`, async (route) => {
    seen.push(route.request().url());
    await route.fulfill({
      json: { items: [{ stationReference: 'S1', label: 'Synthetic Weir', lat: 51.5, long: -0.3 }] },
      headers: { 'access-control-allow-origin': '*' },
    });
  });
  return seen;
}

test('Settings lists the keyless sources, each off, with licence and origin', async ({ page }) => {
  await page.goto('settings');
  const card = page.locator('data-sources-card');
  for (const [id, name, origin, licence] of [
    ['uk-ea', 'Environment Agency flood monitoring (England)', EA, 'Open Government Licence v3.0'],
    ['usgs', 'USGS Water Data (United States)', 'https://api.waterdata.usgs.gov', 'Public domain'],
    ['coingecko', 'CoinGecko crypto prices', 'https://api.coingecko.com', 'CoinGecko API Terms'],
  ] as const) {
    const source = card.locator(`[data-source="${id}"]`);
    await expect(source.getByRole('heading', { name })).toBeVisible();
    await expect(source.getByRole('checkbox', { name: `Use ${name}` })).not.toBeChecked();
    await expect(source.locator('.origins')).toHaveText(origin);
    await expect(source).toContainText(licence);
  }
});

test('a keyless source is called only after it is on and the request approved', async ({
  page,
  baseURL,
}) => {
  const seen = await eaStations(page);
  const origin = new URL(baseURL!).origin;
  const foreign: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (url.protocol !== 'data:' && url.protocol !== 'blob:' && url.origin !== origin)
      foreign.push(req.url());
  });
  await page.goto('settings');
  const source = page.locator('data-sources-card [data-source="uk-ea"]');
  await source
    .getByRole('checkbox', { name: 'Use Environment Agency flood monitoring (England)' })
    .check();
  await source.getByLabel('Search for a site or series').fill('weir');
  await source.getByRole('button', { name: 'Search' }).click();
  const dialog = page.getByRole('dialog', { name: 'Send this?' });
  await expect(dialog).toContainText(
    `GET ${EA}/flood-monitoring/id/stations?search=weir&_limit=50`
  );
  expect(seen).toEqual([]);
  await dialog.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(
    source.getByRole('list', { name: 'Environment Agency flood monitoring (England) results' })
  ).toHaveText('Synthetic Weir (S1)');
  expect(seen).toEqual([`${EA}/flood-monitoring/id/stations?search=weir&_limit=50`]);
  expect(foreign.every((u) => u.startsWith(`${EA}/`))).toBe(true);
});

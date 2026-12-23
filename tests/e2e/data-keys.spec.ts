/**
 * Keys for data sources (issue #51, ADR 0031): a key is held for the page only,
 * sent only to its own source's origin, shown only by its last 4 characters,
 * never stored, and gone on reload or Forget all keys. Both servers here are
 * synthetic routes; nothing reaches a network.
 */
import { expect, test, type Page } from './fixtures.ts';

const LOCAL = 'http://127.0.0.1:8765';
const EA = 'https://environment.data.gov.uk';
const TOKEN = 'tok-synthetic-77aa31f9';

interface Seen {
  url: string;
  auth: string | undefined;
}

async function servers(page: Page): Promise<Seen[]> {
  const seen: Seen[] = [];
  const cors = {
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'authorization, accept',
  };
  await page.route(`${LOCAL}/**`, async (route) => {
    if (route.request().method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers: cors });
    seen.push({
      url: route.request().url(),
      auth: (await route.request().headerValue('authorization')) ?? undefined,
    });
    await route.fulfill({
      json: { sites: [{ id: 'G1', name: 'Synthetic gauge' }] },
      headers: cors,
    });
  });
  await page.route(`${EA}/**`, async (route) => {
    seen.push({
      url: route.request().url(),
      auth: (await route.request().headerValue('authorization')) ?? undefined,
    });
    await route.fulfill({
      json: { items: [{ stationReference: 'S1', label: 'Synthetic Weir' }] },
      headers: cors,
    });
  });
  return seen;
}

async function search(page: Page, id: string, name: string) {
  const source = page.locator(`data-sources-card [data-source="${id}"]`);
  await source.getByLabel('Search for a site or series').fill('weir');
  await source.getByRole('button', { name: 'Search' }).click();
  const dialog = page.getByRole('dialog', { name: 'Send this?' });
  await expect(dialog).toBeVisible();
  const text = (await dialog.textContent()) ?? '';
  await dialog.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(source.getByRole('list', { name: `${name} results` })).not.toBeEmpty();
  return text;
}

test('a token goes only to its own source, is shown by its last 4 characters and is never stored', async ({
  page,
}) => {
  const seen = await servers(page);
  await page.goto('settings');
  const card = page.locator('data-sources-card');
  const local = card.locator('[data-source="local-server"]');
  await local.getByRole('checkbox', { name: 'Use Local data server' }).check();
  await local.getByLabel('Address on this computer').fill(LOCAL);
  await local.getByLabel('Address on this computer').press('Tab');
  await local.getByLabel('Access token (optional)').fill(TOKEN);
  await local.getByRole('button', { name: 'Hold token' }).click();
  await expect(local.locator('.key-status')).toHaveText('Held for this page only: …31f9');
  await expect(local.getByLabel('Access token (optional)')).toHaveValue('');

  const ea = card.locator('[data-source="uk-ea"]');
  await ea
    .getByRole('checkbox', { name: 'Use Environment Agency flood monitoring (England)' })
    .check();

  const asked = await search(page, 'local-server', 'Local data server');
  expect(asked).toContain('With your Access token in the authorization header (…31f9).');
  expect(asked).not.toContain(TOKEN);
  await search(page, 'uk-ea', 'Environment Agency flood monitoring (England)');

  expect(seen.map((s) => [new URL(s.url).origin, s.auth])).toEqual([
    [LOCAL, `Bearer ${TOKEN}`],
    [EA, undefined],
  ]);

  // Not in the log, nor anywhere the page keeps things.
  await card.locator('details.data-log summary').click();
  await expect(card.locator('table.data-calls')).not.toContainText(TOKEN);
  const stored = await page.evaluate(async () => {
    const parts: string[] = [JSON.stringify({ ...localStorage })];
    for (const info of await indexedDB.databases()) {
      const db = await new Promise<IDBDatabase>((ok, no) => {
        const r = indexedDB.open(info.name!);
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error);
      });
      for (const name of db.objectStoreNames) {
        const all = await new Promise<unknown[]>((ok) => {
          const r = db.transaction(name).objectStore(name).getAll();
          r.onsuccess = () => ok(r.result);
        });
        parts.push(JSON.stringify(all));
      }
      db.close();
    }
    return parts.join('\n');
  });
  expect(stored).not.toContain(TOKEN);

  // Gone after a reload.
  await page.reload();
  await expect(local.locator('.key-status')).toHaveText('');
  await search(page, 'local-server', 'Local data server');
  expect(seen.at(-1)!.auth).toBeUndefined();
});

test('Forget all keys drops every key held', async ({ page }) => {
  const seen = await servers(page);
  await page.goto('settings');
  const card = page.locator('data-sources-card');
  const local = card.locator('[data-source="local-server"]');
  await local.getByRole('checkbox', { name: 'Use Local data server' }).check();
  await local.getByLabel('Address on this computer').fill(LOCAL);
  await local.getByLabel('Address on this computer').press('Tab');
  await expect(card.getByRole('button', { name: 'Forget all keys' })).toBeHidden();
  await local.getByLabel('Access token (optional)').fill(TOKEN);
  await local.getByRole('button', { name: 'Hold token' }).click();
  await card.getByRole('button', { name: 'Forget all keys' }).click();
  await expect(local.locator('.key-status')).toHaveText('');
  await expect(card.locator('.data-msg')).toHaveText('Every key is forgotten.');
  await search(page, 'local-server', 'Local data server');
  expect(seen.at(-1)!.auth).toBeUndefined();
});

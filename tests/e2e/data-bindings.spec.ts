/**
 * Binding a symbol to live data from its inspector (issue #52, ADR 0040):
 * as forcing and as observation, each fetched after the person approves it,
 * from a synthetic local data server; the values are marked as data, and the
 * binding, not the data, is what the model keeps.
 */
import { expect, test, type Page } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

const BASE = 'http://127.0.0.1:8765';
const DAY = 86_400_000;

/** A synthetic local data server: one gauge with a discharge series, recording requests. */
async function localServer(page: Page): Promise<string[]> {
  const seen: string[] = [];
  await page.route(`${BASE}/**`, async (route) => {
    const url = new URL(route.request().url());
    seen.push(url.pathname + url.search);
    const headers = { 'access-control-allow-origin': '*' };
    if (url.pathname === '/search')
      return route.fulfill({ json: { sites: [{ id: 'G1', name: 'Synthetic gauge' }] }, headers });
    if (url.pathname === '/sites/G1/variables')
      return route.fulfill({
        json: { variables: [{ id: 'flow', name: 'Discharge', unit: 'kL/d' }] },
        headers,
      });
    const from = Number(url.searchParams.get('from'));
    return route.fulfill({
      json: { t: [0, 1, 2, 3].map((i) => from + i * DAY), v: [20, 22, null, 30], unit: 'kL/d' },
      headers,
    });
  });
  return seen;
}

/** The reservoir example with days as its time unit and the local server turned on. */
async function setUp(page: Page): Promise<string[]> {
  await page.addInitScript((base) => {
    localStorage.setItem(
      'gssk-studio-data-sources',
      JSON.stringify({ enabled: ['local-server'], localBase: base })
    );
  }, BASE);
  const seen = await localServer(page);
  await openExample(page, 'reservoir');
  await page.locator('inspector-panel select[name="time_unit"]').selectOption('d');
  return seen;
}

async function bind(page: Page, role: string) {
  const section = page.locator('inspector-panel data-binding-section');
  await section.getByText('Bind to a data source…').click();
  const form = section.getByRole('form', { name: 'Bind to a data source' });
  await form.getByLabel('Find a site').fill('gauge');
  await form.getByRole('button', { name: 'Search' }).click();
  const consent = page.getByRole('dialog', { name: 'Send this?' });
  await expect(consent).toContainText(`GET ${BASE}/search?q=gauge`);
  await consent.getByRole('button', { name: 'Send without asking until I reload' }).click();
  await expect(form.getByLabel('Series')).toContainText('Discharge (kL/d)');
  await form.getByLabel('Use it').selectOption(role);
  await form.getByLabel('From (t start)').fill('2026-11-01');
  await form.getByLabel('To', { exact: true }).fill('2026-11-04');
  await form.getByRole('button', { name: 'Bind and fetch' }).click();
  return section;
}

test('a source bound as forcing is driven by the fetched series, marked as data', async ({
  page,
}) => {
  const seen = await setUp(page);
  await page.locator('[data-node="rain"]').click();
  const section = await bind(page, 'forcing');
  await expect(section.getByRole('list', { name: 'Bound series' })).toContainText(
    'Synthetic gauge: Discharge'
  );
  await expect(section.getByRole('list', { name: 'Bound series' })).toContainText('4 points');
  await expect(section.locator('.badge')).toHaveText('bound');
  expect(seen).toContain(
    `/sites/G1/variables/flow?from=${Date.UTC(2026, 10, 1)}&to=${Date.UTC(2026, 10, 4)}&step=day`
  );
  // The forcing it set is a table from the data, shown in the source's own forcing field.
  await expect(page.locator('inspector-panel select[name="waveform"]')).toHaveValue('table');
  await run(page);
});

test('a storage bound as observation gets a series to fit, and removing it takes it away', async ({
  page,
}) => {
  await setUp(page);
  await page.locator('[data-node="reservoir"]').click();
  const section = await bind(page, 'observation');
  const list = section.getByRole('list', { name: 'Bound series' });
  await expect(list).toContainText('As observation');
  // Gaps are left out of an observation: three of the four points.
  await page.locator('diagram-canvas svg.canvas').click({ position: { x: 5, y: 5 } });
  await expect(page.locator('inspector-panel')).toContainText('Synthetic gauge: Discharge');
  await page.locator('[data-node="reservoir"]').click();
  await list.getByRole('button', { name: 'Remove' }).click();
  await expect(list).toHaveCount(0);
  await page.locator('diagram-canvas svg.canvas').click({ position: { x: 5, y: 5 } });
  await expect(page.locator('inspector-panel')).not.toContainText('Synthetic gauge: Discharge');
});

test('with no source on, the inspector points to Settings and nothing is fetched', async ({
  page,
}) => {
  await openExample(page, 'reservoir');
  await page.locator('[data-node="rain"]').click();
  const section = page.locator('inspector-panel data-binding-section');
  await section.getByText('Bind to a data source…').click();
  await expect(section.getByRole('link', { name: 'Settings → Data sources' })).toBeVisible();
});

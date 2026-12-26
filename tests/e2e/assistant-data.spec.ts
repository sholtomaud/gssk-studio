/**
 * The assistant finds data and binds it to a symbol (issue #53): each request
 * is approved through the data gate, the binding arrives on the turn's card,
 * and a source the person left off stays off.
 */
import { expect, test, type Page } from './fixtures.ts';
import { openExample } from './helpers.ts';

const MODEL = 'http://127.0.0.1:8080/v1/chat/completions';
const DATA = 'http://127.0.0.1:8765';
const DAY = 86_400_000;

const call = (name: string, args: unknown) => ({
  model: 'local',
  choices: [
    {
      message: {
        content: null,
        tool_calls: [
          { id: 'c0', type: 'function', function: { name, arguments: JSON.stringify(args) } },
        ],
      },
      finish_reason: 'tool_calls',
    },
  ],
});
const words = (text: string) => ({
  model: 'local',
  choices: [{ message: { content: text }, finish_reason: 'stop' }],
});

const SEARCH = call('search_data_source', {
  source: 'local-server',
  query: 'gauge',
  latitude: null,
  longitude: null,
  within_km: null,
  site: null,
});
const BIND = call('bind_data_source', {
  target: 'rain',
  role: 'forcing',
  source: 'local-server',
  site: 'G1',
  variable: 'flow',
  from: '2026-11-01',
  to: '2026-11-04',
  step: 'day',
  unit: null,
  scale: null,
  offset: null,
  fill: null,
  why: null,
});

/** A scripted model and a synthetic data server; the reservoir example, in days. */
async function setUp(page: Page, on: string[], replies: unknown[]) {
  const sent: string[] = [];
  const fetched: string[] = [];
  await page.addInitScript(
    ([enabled, base]) =>
      localStorage.setItem(
        'gssk-studio-data-sources',
        JSON.stringify({ enabled, localBase: base })
      ),
    [on, DATA] as const
  );
  await page.route(MODEL, async (route) => {
    sent.push(route.request().postData() ?? '');
    await route.fulfill({ json: replies.shift() ?? words('…') });
  });
  await page.route(`${DATA}/**`, async (route) => {
    const url = new URL(route.request().url());
    fetched.push(url.pathname);
    const from = Number(url.searchParams.get('from'));
    const json =
      url.pathname === '/search'
        ? { sites: [{ id: 'G1', name: 'Synthetic gauge' }] }
        : url.pathname.endsWith('/variables')
          ? { variables: [{ id: 'flow', name: 'Discharge', unit: 'kL/d' }] }
          : { t: [0, 1, 2, 3].map((i) => from + i * DAY), v: [20, 22, null, 30], unit: 'kL/d' };
    await route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } });
  });
  await page.goto('settings');
  await page.locator('settings-page select[name="active"]').selectOption('local');
  await openExample(page, 'reservoir');
  await page.locator('inspector-panel select[name="time_unit"]').selectOption('d');
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  return { sent, fetched };
}

async function ask(page: Page, text: string) {
  await page.locator('assistant-panel textarea').fill(text);
  await page.locator('assistant-panel textarea').press('Enter');
  const consent = page.locator('consent-dialog dialog.consent');
  await expect(consent.locator('pre.payload')).toContainText(text);
  await consent.getByRole('button', { name: 'Send without asking until I reload' }).click();
  return consent;
}

test('the assistant binds a symbol to a series after the person approves each request', async ({
  page,
}) => {
  const { sent, fetched } = await setUp(
    page,
    ['local-server'],
    [SEARCH, BIND, words('Rain now follows the synthetic gauge.')]
  );
  const consent = await ask(page, 'Bind the rain to its gauge');
  // The data gate asks on its own: sending to the model did not approve a fetch.
  for (const what of ['/search?q=gauge', '/sites/G1/variables', '/sites/G1/variables/flow?']) {
    await expect(consent.locator('pre.payload')).toContainText(`GET ${DATA}${what}`);
    await consent.getByRole('button', { name: 'Send', exact: true }).click();
  }
  const card = page.locator('assistant-panel .card');
  await expect(card.locator('li')).toHaveText([/Synthetic gauge: Discharge as its forcing/]);
  expect(fetched).toHaveLength(3);
  // The model provider gets a summary, not the series.
  expect(sent[2]).toContain('sha256');
  expect(sent[2]).not.toContain('[20,22');

  await card.getByRole('button', { name: 'Apply' }).click();
  await page.locator('[data-node="rain"]').click();
  const bound = page
    .locator('inspector-panel data-binding-section')
    .getByRole('list', { name: 'Bound series' });
  await expect(bound).toContainText('Synthetic gauge: Discharge');
  await expect(page.locator('inspector-panel select[name="waveform"]')).toHaveValue('table');
});

test('a source left off stays off: the assistant is told so and nothing is fetched', async ({
  page,
}) => {
  const { sent, fetched } = await setUp(
    page,
    [],
    [SEARCH, BIND, words('Turn the source on in Settings first.')]
  );
  await ask(page, 'Bind the rain to its gauge');
  await expect(page.locator('assistant-panel .msg.assistant')).toContainText('Turn the source on');
  await expect(page.locator('assistant-panel .card')).toHaveCount(0);
  expect(sent[2]).toContain('turned off');
  expect(fetched).toEqual([]);
  const on = await page.evaluate(
    () => JSON.parse(localStorage.getItem('gssk-studio-data-sources')!).enabled as string[]
  );
  expect(on).toEqual([]);
});

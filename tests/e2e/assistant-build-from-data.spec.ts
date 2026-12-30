/**
 * The assistant builds a model from a data source (issue #56): from one
 * request, a small catchment of three gauges and a dam in two sub-catchment
 * groups, with the gauges' series fetched after the person approves them, as
 * one card, each series found at its site before any is fetched. Applied, the model passes its checks and runs. The provider and
 * the local data server are synthetic routes; nothing reaches a network.
 */
import { expect, test, type Page } from './fixtures.ts';
import { run } from './helpers.ts';

const LLM = 'http://127.0.0.1:8080/v1/chat/completions';
const DATA = 'http://127.0.0.1:8765';
const DAY = 86_400_000;

const SERIES: Record<string, { v: number[]; unit: string }> = {
  'R1/rain': { v: [10, 20, 30, 20], unit: 'mm/d' },
  'R2/rain': { v: [2, 4, 6, 4], unit: 'mm/d' },
  'Q1/flow': { v: [5, 6, 7, 6], unit: 'ML/d' },
};

const gauge = (target: string, site: string, variable: string) => ({
  target,
  role: 'observation',
  site,
  variable,
  unit: null,
  fill: null,
});

const PLAN = {
  name: 'Synthetic catchment',
  source: 'local-server',
  from: '2026-11-01',
  to: '2026-11-04',
  step: 'day',
  groups: [
    { id: 'catchment', label: 'Catchment', parent: null, packed: false },
    { id: 'upper', label: 'Upper sub-catchment', parent: 'catchment', packed: true },
    { id: 'lower', label: 'Lower sub-catchment', parent: 'catchment', packed: true },
  ],
  symbols: [
    { id: 'r1', type: 'source', label: 'Upper rain', group: 'upper', value: 1, why: 'placeholder' },
    { id: 'r2', type: 'source', label: 'Lower rain', group: 'lower', value: 1, why: 'placeholder' },
    {
      id: 'dam',
      type: 'storage',
      label: 'Dam',
      group: 'catchment',
      value: 0,
      why: 'empty at start',
    },
  ],
  flows: [
    { id: 'f1', from: 'r1', to: 'dam', logic: 'linear', k: 0.1, why: 'a guess' },
    { id: 'f2', from: 'r2', to: 'dam', logic: 'linear', k: 0.1, why: 'a guess' },
  ],
  bindings: [gauge('r1', 'R1', 'rain'), gauge('r2', 'R2', 'rain'), gauge('flow:f1', 'Q1', 'flow')],
  rollups: [{ group: 'catchment', rule: 'weighted', members: ['r1', 'r2'], weights: [1, 3] }],
};

const call = (name: string, args: unknown) => ({
  model: 'local',
  choices: [
    {
      message: {
        content: null,
        tool_calls: [
          { id: name, type: 'function', function: { name, arguments: JSON.stringify(args) } },
        ],
      },
      finish_reason: 'tool_calls',
    },
  ],
});

async function routes(page: Page) {
  const replies = [
    call('build_from_data', PLAN),
    call('run_model', {}),
    {
      model: 'local',
      choices: [{ message: { content: 'Built the catchment and ran it.' }, finish_reason: 'stop' }],
    },
  ];
  const llm: Record<string, unknown>[] = [];
  await page.route(LLM, async (route) => {
    llm.push(route.request().postDataJSON() as Record<string, unknown>);
    await route.fulfill({ json: replies.shift() });
  });
  const fetched: string[] = [];
  await page.route(`${DATA}/**`, async (route) => {
    const url = new URL(route.request().url());
    fetched.push(url.pathname);
    const headers = { 'access-control-allow-origin': '*' };
    const list = /^\/sites\/([^/]+)\/variables$/.exec(url.pathname);
    if (list) {
      const variables = Object.entries(SERIES)
        .filter(([k]) => k.startsWith(`${list[1]}/`))
        .map(([k, v]) => ({ id: k.split('/')[1], name: k.split('/')[1], unit: v.unit }));
      return route.fulfill({ json: { variables }, headers });
    }
    const m = /^\/sites\/([^/]+)\/variables\/([^/]+)$/.exec(url.pathname)!;
    const s = SERIES[`${m[1]}/${m[2]}`]!;
    const from = Number(url.searchParams.get('from'));
    await route.fulfill({
      json: { t: s.v.map((_, i) => from + i * DAY), v: s.v, unit: s.unit },
      headers,
    });
  });
  return { llm, fetched };
}

test('one request builds a catchment from a source, after the person approves, and it runs', async ({
  page,
}) => {
  const { llm, fetched } = await routes(page);
  await page.addInitScript(
    (base) =>
      localStorage.setItem(
        'gssk-studio-data-sources',
        JSON.stringify({ enabled: ['local-server'], localBase: base })
      ),
    DATA
  );
  await page.goto('settings');
  await page.locator('settings-page select[name="active"]').selectOption('local');
  await page.goto('./');
  await page.locator('library-page input[type="file"]').setInputFiles({
    name: 'empty.gssk.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        metadata: { schema_version: 4, name: 'Catchment', _time_unit: 'd' },
        config: { t_start: 0, t_end: 3, dt: 0.1, method: 'rk4' },
        nodes: [],
        edges: [],
        _diagram: { boundaries: [], groups: [] },
      })
    ),
  });
  await expect(page.locator('studio-page .toolbar .name')).toHaveText('Catchment');
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  await page.locator('assistant-panel textarea').fill('Model this catchment from my gauges');
  await page.locator('assistant-panel textarea').press('Enter');
  const consent = page.getByRole('dialog', { name: 'Send this?' });
  await consent.getByRole('button', { name: 'Send without asking until I reload' }).click();
  // The data requests: approved once for the source.
  await expect(consent).toContainText(`GET ${DATA}/sites/R1/variables`);
  await consent.getByRole('button', { name: 'Send without asking until I reload' }).click();
  await expect(page.locator('assistant-panel')).toContainText('Built the catchment and ran it.');
  // Each series is found at its site before any is fetched.
  expect(fetched).toEqual([
    '/sites/R1/variables',
    '/sites/R2/variables',
    '/sites/Q1/variables',
    '/sites/R1/variables/rain',
    '/sites/R2/variables/rain',
    '/sites/Q1/variables/flow',
  ]);
  // The run tool ran the built draft.
  expect(JSON.stringify(llm[2]!.messages)).toContain('runId');

  const card = page.locator('assistant-panel .card').last();
  await expect(card).toContainText(
    'Build “Synthetic catchment” from Local data server: 3 symbols, 2 flows, 3 groups, 3 bindings, 1 roll-up'
  );
  await card.getByRole('button', { name: 'Apply' }).click();
  await expect(page.locator('diagram-canvas [data-group]')).toHaveCount(3);
  await expect(page.locator('studio-page .toolbar')).toContainText('Checks pass');
  await run(page);
  await expect(page.locator('results-panel .status')).toContainText('steps');

  // One undo takes the whole build away.
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.locator('diagram-canvas [data-group]')).toHaveCount(0);
});

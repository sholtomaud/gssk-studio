import { expect, test, type Page } from './fixtures.ts';

/** Which flows can interact (issue #75): the inspector's checks and the assistant's refusal. */

const LOCAL = 'http://127.0.0.1:8080/v1/chat/completions';
const calls = (...c: [string, unknown][]) => ({
  model: 'local',
  choices: [
    {
      message: {
        content: null,
        tool_calls: c.map(([name, args], i) => ({
          id: `c${i}`,
          type: 'function',
          function: { name, arguments: JSON.stringify(args) },
        })),
      },
      finish_reason: 'tool_calls',
    },
  ],
});
const words = (text: string) => ({
  model: 'local',
  choices: [{ message: { content: text }, finish_reason: 'stop' }],
});

async function ask(page: Page, text: string): Promise<void> {
  await page.locator('assistant-panel textarea').fill(text);
  await page.locator('assistant-panel textarea').press('Enter');
  await page
    .locator('consent-dialog dialog.consent')
    .getByRole('button', { name: 'Send without asking until I reload' })
    .click();
}

test('the interaction inspector names the mechanism and shows each check (issue #75)', async ({
  page,
}) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'New model' }).click();
  await page.getByRole('button', { name: 'Add Source' }).click();
  await page.getByRole('button', { name: 'Add Storage' }).click();
  await page.getByRole('button', { name: 'Add Storage' }).click();
  await page.getByRole('button', { name: 'Add Interaction' }).click();
  await page.locator('inspector-panel select[name="input"]').selectOption('source');
  await page.locator('inspector-panel select[name="add-control"]').selectOption('storage');
  await page.locator('inspector-panel select[name="target"]').selectOption('storage_2');

  const checks = page.locator('inspector-panel ul.checks');
  // Nothing said about its physics: only the heat sink is checked, and it has one.
  await expect(checks.locator('[data-check="second-law"]')).toHaveClass(/pass/);

  // Naming a mechanism whose donor none of its inputs is said to bring fails, with the reason.
  await page.locator('inspector-panel select[name="mechanism"]').selectOption('radiative');
  await expect(checks.locator('[data-check="mechanism"]')).toHaveClass(/fail/);
  await expect(checks.locator('[data-check="mechanism"] .why')).toContainText('radiant');
});

test('the assistant’s add_interaction is refused when its checks fail, and says why (issue #75)', async ({
  page,
}) => {
  const sym = (type: string, label: string, carrier: string) =>
    [
      'add_symbol',
      { type, label, x: null, y: null, value: 1, capacity: null, carrier, why: null },
    ] as [string, unknown];
  const seen: string[] = [];
  const replies = [
    calls(
      ['add_carrier', { id: 'bricks', label: 'Bricks', unit: 'kg', currency: null }],
      ['add_carrier', { id: 'water', label: 'Water', unit: 'kg', currency: null }],
      ['add_carrier', { id: 'vapour', label: 'Vapour', unit: 'kg', currency: null }],
      [
        'describe_carrier',
        { id: 'bricks', energy_form: 'none', phase: 'solid', species: null, role: 'ingredient' },
      ],
      [
        'describe_carrier',
        { id: 'water', energy_form: 'none', phase: 'liquid', species: 'H2O', role: 'ingredient' },
      ],
      [
        'describe_carrier',
        { id: 'vapour', energy_form: null, phase: 'gas', species: 'H2O', role: null },
      ],
      sym('storage', 'Bricks', 'bricks'),
      sym('storage', 'Water', 'water'),
      sym('storage', 'Vapour', 'vapour')
    ),
    calls([
      'add_interaction',
      {
        input: 'bricks',
        controls: [{ node: 'water', used: true }],
        product: 'vapour',
        op: 'product',
        k: null,
        heat_k: null,
        label: 'Evaporation',
        mechanism: null,
        citation: null,
        why: null,
      },
    ]),
    words('Bricks can’t evaporate water: nothing brings the energy.'),
  ];
  await page.route(LOCAL, async (route) => {
    seen.push(JSON.stringify(route.request().postDataJSON()));
    await route.fulfill({ json: replies.shift() ?? words('…') });
  });
  await page.goto('settings');
  await page.locator('settings-page select[name="active"]').selectOption('local');
  await page.goto('./');
  await page.getByRole('button', { name: 'New model' }).click();
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  await ask(page, 'Make vapour from bricks and water');

  const card = page.locator('assistant-panel .card');
  await expect(card.locator('li').first()).toBeVisible({ timeout: 30_000 });
  await expect(card.locator('li').filter({ hasText: 'Add interaction' })).toHaveCount(0);
  await expect.poll(() => seen.length).toBeGreaterThanOrEqual(3);
  expect(seen[2]).toMatch(/fails its checks.*no energy donor/i);
});

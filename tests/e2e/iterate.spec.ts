/**
 * Issue #60: the assistant iterates a model until it meets acceptance
 * criteria the person set, within a budget they approved once.
 */
import { expect, test, type Page } from './fixtures.ts';
import { openExample } from './helpers.ts';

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

/** A scripted model that answers each request with the next reply, and records the requests. */
async function scripted(page: Page, replies: unknown[]): Promise<string[]> {
  const seen: string[] = [];
  await page.route(LOCAL, async (route) => {
    seen.push(route.request().postData() ?? '');
    await route.fulfill({ json: replies.shift() ?? words('…') });
  });
  return seen;
}

/** The reservoir example with its seepage pathway deleted: a deliberately wrong structure. */
async function wrongReservoir(page: Page): Promise<void> {
  await page.goto('settings');
  await page.locator('settings-page select[name="active"]').selectOption('local');
  await openExample(page, 'reservoir');
  await page.locator('[data-node="downstream"]').click();
  await page.keyboard.press('Delete');
  await expect(page.locator('[data-node="downstream"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
}

async function setUp(page: Page, goal: string): Promise<ReturnType<Page['locator']>> {
  await page.locator('assistant-panel textarea').fill(goal);
  await page.locator('assistant-panel').getByRole('button', { name: 'Iterate…' }).click();
  const setup = page.getByRole('group', { name: 'Iterate until it passes' });
  await expect(setup).toBeVisible();
  return setup;
}

test('the loop adds the missing pathway, calibrates, passes its criteria and stops (#60)', async ({
  page,
}) => {
  const seen = await scripted(page, [
    // Iteration 1: fit the rates, without fixing the structure.
    calls(['calibrate', { flows: ['runoff'], max_iterations: null }]),
    words('Fitted the inflow; the reservoir still has no loss.'),
    // Iteration 2: the report says storages must lose: add the seepage, then fit again.
    calls(['add_loss', { from: 'reservoir', sink: null, k: 0.02, why: 'seepage' }]),
    calls([
      'calibrate',
      { flows: ['runoff', 'reservoir_to_reservoir_loss'], max_iterations: null },
    ]),
    words('Added the seepage the report asked for, and fitted both rates.'),
    words('should not be asked'),
  ]);
  await wrongReservoir(page);
  const setup = await setUp(page, 'Make the reservoir match its gauge.');
  // The person sets the pass mark; the loop is approved once, nothing sent before.
  await expect(setup.getByRole('checkbox', { name: /Fits Reservoir gauge/ })).toBeChecked();
  await setup.getByLabel('Lowest NSE for Reservoir gauge (synthetic)').fill('0.9');
  expect(seen).toHaveLength(0);
  await setup.getByRole('button', { name: 'Approve and start' }).click();

  const loop = page.getByRole('group', { name: 'Iterating' });
  await expect(loop.locator('.checkpoints > li')).toHaveCount(2, { timeout: 30_000 });
  await expect(loop).toHaveAttribute('data-stop', 'passed');
  await expect(loop.locator('.meter')).toHaveText('Passed all 3 criteria after 2 iterations.');
  await expect(loop.locator('.checkpoints > li').nth(0)).toContainText('Iteration 1: 1/3');
  await expect(loop.locator('.checkpoints > li').nth(1)).toContainText('Iteration 2: 3/3');
  // Loop-level consent: no dialog for any of its calls.
  await expect(page.locator('consent-dialog dialog.consent')).toBeHidden();
  expect(seen).toHaveLength(5);
  // The second iteration was told which criterion failed.
  expect(seen[2]).toContain('FAIL Every storage drains to a heat sink');

  // Compare: what changed, criterion by criterion.
  await loop.getByRole('button', { name: 'Compare iteration 2 with the one before' }).click();
  await expect(loop.locator('.checkpoints > li').nth(1).locator('.compare')).toContainText(
    'now passes'
  );

  // The proposal holds every step; Roll back makes iteration 1 the proposal instead.
  const card = page.locator('assistant-panel .card[aria-label="Proposed changes"]');
  await expect(card.locator('li')).toHaveCount(3);
  await loop.getByRole('button', { name: 'Roll the proposal back to iteration 1' }).click();
  await expect(card.locator('li')).toHaveCount(1);
  await loop.getByRole('button', { name: 'Show iteration 2' }).click();
  await expect(page.locator('[data-node="reservoir_loss"].proposed')).toHaveCount(1);
  await loop.getByRole('button', { name: 'Roll the proposal back to iteration 2' }).click();
  await expect(card.locator('li')).toHaveCount(3);

  // Apply is one undo step, as for any proposal.
  await card.getByRole('button', { name: 'Apply' }).click();
  await expect(page.locator('[data-node="reservoir_loss"]')).toHaveCount(1);
  await page.locator('diagram-canvas svg.canvas').focus();
  await page.keyboard.press('Control+z');
  await expect(page.locator('[data-node="reservoir_loss"]')).toHaveCount(0);
});

test('the loop stops at its iteration budget and says which criteria still fail (#60)', async ({
  page,
}) => {
  const seen = await scripted(page, [words('Not sure.'), words('Still not sure.'), words('…')]);
  await wrongReservoir(page);
  const setup = await setUp(page, 'Make it obey Odum’s rules.');
  await setup.getByRole('checkbox', { name: /Fits Reservoir gauge/ }).uncheck();
  await setup.getByRole('spinbutton', { name: 'At most' }).fill('2');
  await setup.getByRole('spinbutton', { name: 'Stop after' }).fill('5');
  await setup.getByRole('button', { name: 'Approve and start' }).click();

  const loop = page.getByRole('group', { name: 'Iterating' });
  await expect(loop).toHaveAttribute('data-stop', 'iterations');
  await expect(loop.locator('.checkpoints > li')).toHaveCount(2);
  await expect(loop.locator('.meter')).toContainText(
    'Stopped after 2 iterations (the iteration budget).'
  );
  await expect(loop.locator('.meter')).toContainText('FAIL Every storage drains to a heat sink');
  expect(seen).toHaveLength(2);
  // Nothing changed, so there is nothing to apply.
  await expect(page.locator('assistant-panel .card[aria-label="Proposed changes"]')).toHaveCount(0);
});

test('Stop ends the loop after the iteration it is in (#60)', async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((r) => (release = r));
  let n = 0;
  await page.route(LOCAL, async (route) => {
    if (n++ === 0) await held;
    await route.fulfill({ json: words('Thinking.') });
  });
  await wrongReservoir(page);
  const setup = await setUp(page, 'Make it obey Odum’s rules.');
  await setup.getByRole('button', { name: 'Approve and start' }).click();
  const loop = page.getByRole('group', { name: 'Iterating' });
  await loop.getByRole('button', { name: 'Stop' }).click();
  release();
  await expect(loop).toHaveAttribute('data-stop', 'stopped');
  await expect(loop.locator('.checkpoints > li')).toHaveCount(1);
  expect(n).toBe(1);
});

import { expect, test, type Page } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

// Acceptance criteria (#58, ADR 0037): the person writes down when the model
// is good enough and sees pass or fail against the run; what the assistant
// proposes stays inactive until the person approves it.

async function openAcceptance(page: Page) {
  const button = page.getByRole('button', { name: 'Acceptance…' });
  if (!(await button.isVisible()))
    await page.getByRole('button', { name: 'Fit to observations' }).click();
  await button.click();
  const dialog = page.getByRole('dialog', { name: 'Acceptance criteria' });
  await expect(dialog).toBeVisible();
  return dialog;
}

test('define criteria, run, and see each pass or fail with its figure', async ({ page }) => {
  await openExample(page, 'reservoir');
  // Knock the inflow rate off so the fit is poor.
  await page.locator('[data-edge="runoff"] .hit').dispatchEvent('pointerdown', { button: 0 });
  await page.locator('inspector-panel input[name="k"]').fill('1.6');
  await run(page);
  const dialog = await openAcceptance(page);
  await expect(dialog.locator('.lede')).toContainText('No criteria yet');

  // NSE of the gauge at least 0.7.
  await dialog.getByLabel('Kind of criterion').selectOption('fit');
  await dialog.getByLabel('Statistic').selectOption('nse');
  await dialog.getByLabel('Threshold').fill('0.7');
  await dialog.getByRole('button', { name: 'Add criterion' }).click();
  // The reservoir stays within its capacity.
  await dialog.getByLabel('Kind of criterion').selectOption('bounds');
  await dialog.getByLabel('Series').selectOption('reservoir');
  await dialog.getByLabel('min').fill('0');
  await dialog.getByLabel('max').fill('1000');
  await dialog.getByRole('button', { name: 'Add criterion' }).click();

  const rows = dialog.locator('tr[data-criterion]');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toHaveAttribute('data-verdict', 'fail');
  await expect(rows.nth(0)).toContainText('NSE');
  await expect(rows.nth(1)).toHaveAttribute('data-verdict', 'pass');
  await expect(dialog.locator('.lede')).toContainText('1 of 2 active criteria pass');

  // Put the rate back and run: the dialog re-evaluates on the new run.
  await dialog.getByRole('button', { name: 'Close' }).click();
  await page.locator('[data-edge="runoff"] .hit').dispatchEvent('pointerdown', { button: 0 });
  await page.locator('inspector-panel input[name="k"]').fill('0.8');
  await run(page);
  const again = await openAcceptance(page);
  await expect(again.locator('tr[data-criterion]').nth(0)).toHaveAttribute('data-verdict', 'pass');
  await expect(again.locator('.lede')).toContainText('Accepted');

  // Criteria are saved with the model and undo like any edit.
  await again
    .getByRole('button', { name: /^Remove / })
    .first()
    .click();
  await expect(again.locator('tr[data-criterion]')).toHaveCount(1);
});

test('suggested defaults start inactive and count once approved', async ({ page }) => {
  await openExample(page, 'reservoir');
  await run(page);
  const dialog = await openAcceptance(page);
  await dialog.getByRole('button', { name: 'Suggest from the data' }).click();
  const rows = dialog.locator('tr[data-criterion]');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toHaveAttribute('data-verdict', 'inactive');
  await expect(rows.nth(0)).toContainText('Moriasi');
  await rows.nth(0).getByRole('button', { name: 'Approve' }).click();
  await expect(rows.nth(0)).toHaveAttribute('data-verdict', /pass|fail/);
});

const LOCAL = 'http://127.0.0.1:8080/v1/chat/completions';
const reply = (message: Record<string, unknown>) => ({
  model: 'local',
  choices: [{ message, finish_reason: message.tool_calls ? 'tool_calls' : 'stop' }],
});

test('a criterion the assistant proposes stays inactive until the person approves it', async ({
  page,
}) => {
  const nulls = {
    holdout_from: null,
    target: null,
    min: null,
    max: null,
    tolerance: null,
    from: null,
    to: null,
    max_params: null,
    max_correlation: null,
    max_rel_se: null,
  };
  const replies = [
    reply({
      content: null,
      tool_calls: [
        {
          id: 'c0',
          type: 'function',
          function: {
            name: 'propose_acceptance',
            arguments: JSON.stringify({
              criteria: [
                {
                  ...nulls,
                  kind: 'fit',
                  name: 'Gauge NSE at least 0.5',
                  obs: 'gauge',
                  statistic: 'nse',
                  op: '>=',
                  threshold: 0.5,
                },
              ],
              why: 'Moriasi et al. (2007)',
            }),
          },
        },
      ],
    }),
    reply({ content: 'I proposed one criterion for you to approve.' }),
  ];
  await page.route(LOCAL, (route) =>
    route.fulfill({ json: replies.shift() ?? reply({ content: '…' }) })
  );
  await page.goto('settings');
  await page.locator('settings-page select[name="active"]').selectOption('local');
  await openExample(page, 'reservoir');
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  await page.locator('assistant-panel textarea').fill('When is this model good enough?');
  await page.locator('assistant-panel textarea').press('Enter');
  await page
    .locator('consent-dialog dialog.consent')
    .getByRole('button', { name: 'Send without asking until I reload' })
    .click();
  const card = page.locator('assistant-panel .card');
  await expect(card).toContainText('inactive until approved');
  await card.getByRole('button', { name: 'Apply' }).click();

  await run(page);
  const dialog = await openAcceptance(page);
  const row = dialog.locator('tr[data-criterion]');
  await expect(row).toHaveCount(1);
  await expect(row).toHaveAttribute('data-verdict', 'inactive');
  await expect(row).toContainText('Proposed by the assistant');
  await expect(row.getByRole('checkbox')).toBeDisabled();
  await expect(dialog.locator('.lede')).not.toContainText('Accepted');
  await row.getByRole('button', { name: 'Approve' }).click();
  await expect(row).toHaveAttribute('data-verdict', 'pass');
  await expect(row).toContainText('Set by you');
  await expect(dialog.locator('.lede')).toContainText('Accepted');
});

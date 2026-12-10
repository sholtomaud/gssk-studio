import { expect, test, type Page } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

/** Reservoir holds water in kL; its gauge is then said to read kg: a unit error (#62). */
async function giveUnitError(page: Page): Promise<void> {
  await openExample(page, 'reservoir');
  await page.locator('inspector-panel select[name="add-carrier"]').selectOption('water');
  await page.locator('[data-node="reservoir"]').click();
  await page.locator('inspector-panel input[name="carrier"]').fill('water');
  await page.locator('diagram-canvas svg.canvas').click({ position: { x: 5, y: 5 } });
  await page.locator('inspector-panel input[name="obs-unit-gauge"]').fill('kg');
  await expect(page.locator('inspector-panel .issues li.error')).toContainText('cannot convert');
}

test('a unit error blocks calibration, names itself, and leaves a plain run working (#62)', async ({
  page,
}) => {
  await giveUnitError(page);
  // Exploring stays possible: the run works with the error shown.
  await run(page);
  await page.getByRole('button', { name: 'Fit to observations' }).click();
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Calibrate rates' });
  await expect(dialog.getByRole('heading', { name: 'Fix the units first' })).toBeVisible();
  await expect(dialog.getByRole('list', { name: 'Unit errors' })).toContainText(
    'Observations “Reservoir gauge (synthetic)” are in kg, which cannot convert to “Reservoir”'
  );
  await expect(dialog.getByRole('button', { name: 'Calibrate', exact: true })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(dialog).toBeHidden();

  // A compatible unit converts instead, and says so.
  await page.locator('inspector-panel input[name="obs-unit-gauge"]').fill('kL');
  await expect(page.locator('inspector-panel .issues li.error')).toHaveCount(0);
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  await expect(dialog.locator('input[value="runoff"]')).toBeVisible();
});

const LOCAL = 'http://127.0.0.1:8080/v1/chat/completions';

test('the assistant’s calibrate tool refuses a model with a unit error and names it (#62)', async ({
  page,
}) => {
  const seen: Record<string, unknown>[] = [];
  const replies = [
    {
      model: 'local',
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: 'c0',
                type: 'function',
                function: {
                  name: 'calibrate',
                  arguments: JSON.stringify({ flows: ['runoff'], max_iterations: null }),
                },
              },
            ],
          },
          finish_reason: 'tool_calls',
        },
      ],
    },
    {
      model: 'local',
      choices: [
        { message: { content: 'The gauge is in kg; fix that first.' }, finish_reason: 'stop' },
      ],
    },
  ];
  await page.route(LOCAL, async (route) => {
    seen.push(route.request().postDataJSON() as Record<string, unknown>);
    await route.fulfill({ json: replies.shift() });
  });
  await page.goto('settings');
  await page.locator('settings-page select[name="active"]').selectOption('local');
  await giveUnitError(page);
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  await page.locator('assistant-panel textarea').fill('Calibrate the inflow');
  await page.locator('assistant-panel textarea').press('Enter');
  await page
    .locator('consent-dialog dialog.consent')
    .getByRole('button', { name: 'Send without asking until I reload' })
    .click();
  await expect(page.locator('assistant-panel')).toContainText('fix that first');
  expect(seen).toHaveLength(2);
  const sent = JSON.stringify(seen[1]!.messages);
  expect(sent).toContain('Fix the units before calibrating');
  expect(sent).toContain('cannot convert');
  // Nothing was calibrated, so there is no card to apply.
  await expect(page.locator('assistant-panel .card')).toHaveCount(0);
});

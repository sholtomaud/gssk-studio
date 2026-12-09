import { expect, test } from './fixtures.ts';
import { clickEdge, openExample, run } from './helpers.ts';

test('a blow-up keeps the run up to the failure, names it, and offers a step that works (issue #36)', async ({
  page,
}) => {
  await openExample(page, 'reservoir');
  await clickEdge(page, 'release');
  await page.locator('inspector-panel input[name="k"]').fill('1000');
  // The checks warn before the run: the step is 100× the drain's time scale.
  await expect(page.locator('inspector-panel .issues li.warning')).toContainText(
    'Use a step of 0.001 or less'
  );
  await run(page);
  const badge = page.locator('results-panel button.badge.critical');
  await expect(badge).toContainText(/Blew up at t = [\d.]+ in “Reservoir” and 2 more/);
  // The partial run is charted, up to a marker where it blew up.
  await expect(page.locator('results-panel .plot .blowup line')).toHaveCount(1);
  await expect(page.locator('results-panel .series-line').first()).toHaveAttribute('d', /^M/);
  const note = page.locator('results-panel .solver-note');
  await expect(note).toBeHidden();
  await badge.click();
  await expect(note).toBeVisible();
  await expect(note).toContainText('the run stopped');
  await note.getByText('What blew up, and likely causes').click();
  await expect(note).toContainText('“release” drains “Reservoir” at k = 1,000');
  await page.screenshot({ path: 'test-results/solver-blowup.png' });

  await note.getByRole('button', { name: 'Use step 0.001' }).click();
  await expect(page.locator('results-panel .status')).toContainText('Solver OK', {
    timeout: 30_000,
  });
  await expect(page.locator('results-panel .status')).toContainText('dt 0.001');
  await expect(note).toBeHidden();
});

test('auto falling back to RK4 is explained, marked on the time axis, and one click from rk4 (issue #36)', async ({
  page,
}) => {
  await openExample(page, 'household');
  await page.getByRole('button', { name: 'Source: Income' }).click();
  await page.locator('inspector-panel select[name="waveform"]').selectOption('sine');
  await page.locator('inspector-panel input[name="forcing_period"]').fill('24');
  await run(page);
  const badge = page.locator('results-panel button.badge.warning');
  await expect(badge).toContainText(/Auto used RK4 on [\d,]+ of 1,200 steps/);
  await expect(page.locator('results-panel .status')).not.toContainText('diverged');
  await expect(page.locator('results-panel .plot .fallback-strip rect').first()).toBeVisible();
  const note = page.locator('results-panel .solver-note');
  await expect(note).toBeHidden();
  await badge.click();
  await expect(note).toBeVisible();
  await expect(note).toContainText('Nothing failed');
  await note.getByText('Why, on this model').click();
  await expect(note).toContainText('“income” is forced');
  await note.getByRole('button', { name: 'Run with rk4' }).click();
  await expect(page.locator('results-panel .status')).toContainText('Solver OK');
  await expect(page.locator('results-panel .status')).toContainText('rk4');
});

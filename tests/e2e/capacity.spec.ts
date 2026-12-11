import { expect, test } from './fixtures.ts';
import { clickEdge, openExample, run } from './helpers.ts';

test('a hard cap refuses rain, a dam spills, an unbounded wetland reads against its goal (issue #84)', async ({
  page,
}) => {
  await openExample(page, 'capacities');
  await expect(page.locator('studio-page .badge').filter({ hasText: 'Checks pass' })).toBeVisible();
  await run(page);
  await expect(page.locator('results-panel .status')).toContainText('Solver OK');
  // The tank reports what it refused; the wetland's fill names its goal and draws the line.
  await expect(page.locator('[data-node="tank"] .reading')).toContainText('refused');
  await expect(page.locator('[data-node="wetland"] .scale-label')).toHaveText('goal 1,500');
  // A horizontal line has no height, so check it is drawn rather than "visible".
  await expect(page.locator('[data-node="wetland"] .goal-line')).not.toHaveCSS('display', 'none');
  await expect(page.locator('[data-node="dam"] .scale-label')).toHaveText('');

  // Without the goal, the wetland reads against the run's highest level so far.
  await page.locator('[data-node="wetland"]').click();
  await expect(page.locator('inspector-panel select[name="capacity_kind"]')).toHaveValue(
    'unbounded'
  );
  await expect(page.locator('inspector-panel input[name="capacity"]')).toHaveCount(0);
  await page.locator('inspector-panel input[name="goal"]').fill('');
  await page.locator('inspector-panel input[name="goal"]').blur();
  await run(page);
  await expect(page.locator('[data-node="wetland"] .scale-label')).toContainText(/^max /);
  await expect(page.locator('[data-node="wetland"] .goal-line')).toHaveCSS('display', 'none');

  // A spill with its overflow unmarked is an error Checks name.
  await clickEdge(page, 'spillway');
  const overflow = page.locator('inspector-panel input[name="overflow"]');
  await expect(overflow).toBeChecked();
  await overflow.uncheck();
  await expect(page.locator('inspector-panel .issues li.error')).toContainText(
    '“Dam” spills, but has no overflow'
  );
  await overflow.check();
  await expect(page.locator('inspector-panel .issues li.error')).toHaveCount(0);
});

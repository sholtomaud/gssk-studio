import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('a switch on a pattern fills while its pattern is on (FR-RES-003, ADR 0021)', async ({
  page,
}) => {
  await openExample(page, 'fridge');
  const sw = page.locator('[data-node="compressor"]');
  await expect(sw.locator('.forced')).toBeVisible();
  await expect(sw.locator('title')).toContainText('on/off pattern: on for 35% of every 0.75');

  await run(page);
  const scrubber = page.locator('results-panel input[type="range"]');
  // 2,400 steps sampled every second step: sample i is t = 0.02·i.
  await scrubber.fill('0');
  await expect(sw).toHaveClass(/switch-on/);
  await expect(sw.locator('.reading')).toHaveText('on');
  await expect(sw.locator('title')).toContainText('on: passing flow (its pattern at t 0)');
  await scrubber.fill('20');
  await expect(sw).toHaveClass(/switch-off/);
  await expect(sw.locator('.reading')).toHaveText('off');

  await sw.click();
  await expect(page.locator('inspector-panel .switch-state')).toContainText(
    'Off: passing nothing. Its pattern is off at t 0.4.'
  );
});

test('the inspector sets a switch’s pattern from a shape or an example', async ({ page }) => {
  await openExample(page, 'fridge');
  await page.locator('[data-node="compressor"]').click();
  const inspector = page.locator('inspector-panel');
  const shape = inspector.locator('select[name="pattern"]');
  await expect(shape).toHaveValue('square');
  await expect(inspector.locator('input[name="pattern_duty"]')).toHaveValue('0.35');
  await expect(inspector.locator('.pattern .wave')).toBeVisible();

  await shape.selectOption('step');
  await expect(inspector.locator('input[name="pattern_t_on"]')).toHaveValue('12');
  await inspector.locator('select[name="pattern_direction"]').selectOption('off');
  await expect(inspector.locator('.pattern .formula')).toHaveText('off from t 12');

  await inspector.locator('select[name="pattern_example"]').selectOption('light');
  await expect(shape).toHaveValue('table');
  await expect(inspector.locator('textarea[name="forcing_table"]')).toHaveValue(
    /^0, 0\n6, 1\n7.5, 0/
  );
  await expect(inspector.locator('.pattern-examples')).toContainText('lighting report');

  await shape.selectOption('');
  await expect(inspector.locator('.pattern .wave')).toHaveCount(0);
  await expect(page.locator('[data-node="compressor"] .forced')).toHaveCount(0);
});

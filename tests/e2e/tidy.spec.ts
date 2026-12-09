import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

/** A symbol's centre on the canvas, from its drawn transform. */
async function centre(page: import('@playwright/test').Page, id: string) {
  const t = await page.locator(`[data-node="${id}"]`).getAttribute('transform');
  const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(t ?? '');
  if (!m) throw new Error(`no position for ${id}: ${t}`);
  return { x: Number(m[1]), y: Number(m[2]) };
}

test('Tidy diagram lays Household money out in the energese style, as one undo step (issue #31)', async ({
  page,
}) => {
  await openExample(page, 'household');
  await run(page);
  const before = await Promise.all(['income', 'bank', 'tax'].map((id) => centre(page, id)));

  await page.getByRole('button', { name: /^Tidy diagram/ }).click();
  const income = await centre(page, 'income');
  const bank = await centre(page, 'bank');
  const tax = await centre(page, 'tax');
  const spending = await centre(page, 'spending');
  const savings = await centre(page, 'savings');
  // Sources on the left, ranks left to right, heat sinks below.
  expect(income.x).toBeLessThan(bank.x);
  expect(bank.x).toBeLessThan(savings.x);
  expect(tax.y).toBeGreaterThan(income.y);
  expect(spending.y).toBeGreaterThan(bank.y);
  // Layout only: the run is still the model's (FR-RES-005).
  await expect(page.locator('results-panel .status')).not.toContainText('Model changed');

  await page.getByRole('button', { name: /^Undo/ }).click();
  const after = await Promise.all(['income', 'bank', 'tax'].map((id) => centre(page, id)));
  expect(after).toEqual(before);
});

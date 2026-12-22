import { expect, test } from './fixtures.ts';
import { openExample } from './helpers.ts';

test('the cistern’s equations, as LaTeX to copy (issue #111)', async ({ page }) => {
  await openExample(page, 'cistern');
  await page.getByRole('button', { name: 'See the equations' }).click();
  const dialog = page.getByRole('dialog', { name: 'The model’s equations' });
  const tex = dialog.locator('pre.latex');
  // One balance per stock, labelled; each flow from its logic; the table.
  await expect(tex).toContainText(
    '\\frac{dQ_{\\text{Cistern}}}{dt} &= J_{\\text{refill}} - J_{\\text{Flush valve}} \\label{eq:tank}'
  );
  await expect(tex).toContainText(
    'J_{\\text{refill}} &= \\max\\bigl(0, k_{\\text{refill}} (Q_{\\text{Mains (float valve set at 6 L)}} - Q_{\\text{Cistern}})\\bigr)'
  );
  await expect(tex).toContainText('s_{\\text{Flush valve}}(t)');
  await expect(tex).toContainText('\\begin{tabular}{llrll}');
  // Stamped with the model hash, so an inserted copy can be marked stale.
  await expect(tex).toContainText(/^% Equations of “Toilet cistern”, model [0-9a-f]{64}/);
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await dialog.getByRole('button', { name: 'Copy LaTeX' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('\\begin{align}');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

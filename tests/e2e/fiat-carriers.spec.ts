import { expect, test } from './fixtures.ts';
import { clickEdge } from './helpers.ts';

/**
 * ADR 0053: a currency is a carrier without declaring it, a flow out of a
 * store carries what the store holds, the model has its own currency, and a
 * constant is drawn as Odum's source rather than a box with a k in it.
 */
test('stores of AUD need nothing declared, their flow is AUD, and a constant is drawn as a source', async ({
  page,
}) => {
  const at = (x: number, y: number, label: string) => ({ x, y, label });
  const model = {
    metadata: { schema_version: 4, name: 'Savings' },
    config: { t_start: 0, t_end: 12, dt: 0.1, method: 'rk4' },
    nodes: [
      {
        id: 'bank',
        type: 'storage',
        value: 1000,
        carrier: 'aud',
        visual: { ...at(100, 200, 'Bank'), capacity: 2000 },
      },
      {
        id: 'savings',
        type: 'storage',
        value: 0,
        carrier: 'aud',
        visual: { ...at(400, 200, 'Savings'), capacity: 2000 },
      },
      { id: 'month', type: 'constant', value: 1, visual: at(250, 400, 'Paid over one month') },
    ],
    edges: [
      { id: 'save', origin: 'bank', target: 'savings', logic: 'linear', params: { k: 0.1 } },
      {
        id: 'top_up',
        origin: 'month',
        target: 'savings',
        logic: 'constant',
        params: { k: 5 },
        carrier: 'aud',
      },
    ],
    _diagram: { boundaries: [] },
  };
  await page.goto('./');
  await page.locator('library-page input[type="file"]').setInputFiles({
    name: 'Savings.gssk.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(model)),
  });

  // The flow has no carrier of its own: it is AUD because the bank holds AUD.
  const save = page.locator('g.edge[data-edge="save"]');
  await expect(save).toHaveClass(/kind-monetary/);
  await expect(save.locator('.money-code')).toHaveText('A$');
  await expect(save).not.toHaveClass(/money-warning/);
  const issues = page.locator('inspector-panel .issues');
  await expect(page.locator('inspector-panel')).toContainText('Currency');
  await expect(issues).not.toContainText('not in the model');

  // The constant is drawn as a source, and its icon choice says what it is.
  await expect(page.locator('[data-node="month"] use').first()).toHaveAttribute(
    'href',
    '#odum-source'
  );
  await page.getByRole('button', { name: 'Constant source: Paid over one month' }).click();
  await expect(page.locator('inspector-panel select[name="icon"] option').first()).toHaveText(
    'Default picture (Constant)'
  );

  // The flow's inspector says where its carrier comes from.
  await clickEdge(page, 'save');
  await expect(page.locator('inspector-panel')).toContainText('Carries what “Bank” holds');
  await page.keyboard.press('Escape');
  await page.locator('diagram-canvas svg.canvas').focus();
  await page.keyboard.press('Escape');

  // The model's own currency: set once, it is where exchange rates start.
  await page.locator('inspector-panel select[name="currency"]').selectOption('AUD');
  await page.getByText('Add a rate…').click();
  await expect(page.locator('inspector-panel input[name="rate-base"]')).toHaveValue('AUD');
});

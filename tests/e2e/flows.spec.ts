import { expect, test, type Page } from './fixtures.ts';
import { clickEdge, edgeMidpoint, openExample } from './helpers.ts';

/** Drag with the mouse from one screen point to another. */
async function dragPoint(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
}

async function centreOf(page: Page, selector: string): Promise<{ x: number; y: number }> {
  const b = await page.locator(selector).first().boundingBox();
  if (!b) throw new Error(`${selector} is not visible`);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

test('a flow type from the palette is loose until both ends are dragged onto symbols (FR-EDIT-017)', async ({
  page,
}) => {
  await openExample(page, 'purchases');
  await expect(page.locator('studio-page .badge').filter({ hasText: 'Checks pass' })).toBeVisible();
  const flows = page.locator('studio-page .palette .flows');
  await expect(flows.locator('h4')).toHaveText(['Energy', 'Material', 'Information', 'Money']);

  // Drop Water on empty canvas, below the household.
  const canvas = page.locator('diagram-canvas svg.canvas');
  const box = (await canvas.boundingBox())!;
  const bank = await centreOf(page, '[data-node="bank"]');
  await page.getByRole('button', { name: 'Add Water flow' }).dragTo(canvas, {
    targetPosition: { x: bank.x - box.x - 120, y: Math.min(box.height - 40, bank.y - box.y + 260) },
  });
  const loose = page.locator('g.edge.loose[data-flow="water_flow"]');
  await expect(loose).toHaveClass(/invalid/);
  await expect(loose).toHaveClass(/kind-material/);
  await expect(page.locator('studio-page .badge.critical')).toContainText('1 to fix');
  await expect(page.locator('inspector-panel .warn-text')).toContainText('Not connected');

  // Its ends onto the retailer and the streaming company.
  await dragPoint(
    page,
    await centreOf(page, '[data-flow-id="water_flow"][data-flow-end="origin"]'),
    await centreOf(page, '[data-node="retailer"]')
  );
  await expect(loose).toHaveClass(/invalid/);
  await dragPoint(
    page,
    await centreOf(page, '[data-flow-id="water_flow"][data-flow-end="target"]'),
    await centreOf(page, '[data-node="streamer"]')
  );
  const edge = page.locator('g.edge[data-edge="water_flow"]');
  await expect(edge).toHaveClass(/kind-material/);
  await expect(page.locator('[data-flow="water_flow"]')).toHaveCount(0);
  // Connected, but water between money storages is a unit error at each end (#62, FR-TYP-002).
  await expect(edge).toHaveClass(/invalid/);
  await expect(page.locator('studio-page .badge.critical')).toContainText('2 to fix');

  // A flow type dropped onto a flow sets what it carries; undo puts it back.
  const p = await edgeMidpoint(page, 'water_flow', 0.5);
  await page.getByRole('button', { name: 'Add Fiat money flow' }).dragTo(canvas, {
    targetPosition: { x: p.x - box.x, y: p.y - box.y },
  });
  await expect(edge).toHaveClass(/kind-monetary/);
  // Dropped between AUD storages, fiat money takes their currency: no unit error, but a
  // default not yet confirmed, which is a warning (issue #72).
  await expect(edge).not.toHaveClass(/invalid/);
  await expect(edge).toHaveClass(/money-warning/);
  await expect(edge.locator('.money-code')).toHaveText('A$?');
  await expect(page.locator('studio-page .badge.critical')).toHaveCount(0);
  await page.keyboard.press('Control+z');
  await expect(edge).toHaveClass(/kind-material/);

  // Selected, a flow's end can be dragged off its symbol: it is loose again.
  await clickEdge(page, 'water_flow');
  const end = await centreOf(page, '[data-flow-id="water_flow"][data-flow-end="target"]');
  await dragPoint(page, end, { x: end.x + 40, y: end.y + 90 });
  await expect(loose).toHaveClass(/invalid/);
  await expect(page.locator('g.edge[data-edge="water_flow"]')).toHaveCount(0);
});

test('a flow type of the model’s own joins the palette and is saved with the model', async ({
  page,
}) => {
  await openExample(page, 'purchases');
  await page.getByText('Add flow type…').click();
  await page.locator('input[name="flow-type-name"]').fill('Rainwater');
  await page.locator('input[name="flow-type-code"]').fill('L');
  await page.locator('.flow-type-form').getByRole('button', { name: 'Add' }).click();
  const custom = page.locator('.flow-group[data-kind="material"] [data-flow-type="rainwater"]');
  await expect(custom).toHaveClass(/custom/);
  // A model carrier, so it survives a reload and is edited under Carriers.
  await expect(page.locator('studio-page .saved')).toHaveText('Saved');
  await page.reload();
  await expect(custom).toBeVisible();
  await expect(page.locator('inspector-panel .carrier[data-carrier="rainwater"]')).toBeVisible();
});

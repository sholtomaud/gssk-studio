import { expect, test, type Page } from './fixtures.ts';
import { openExample, wire } from './helpers.ts';

/** The screen centre of an element in the canvas. */
async function centre(page: Page, selector: string): Promise<{ x: number; y: number }> {
  const b = await page.locator(selector).boundingBox();
  if (!b) throw new Error(`${selector} not visible`);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

/** A screen point on a control line, halfway along it. */
async function onLine(page: Page, key: string): Promise<{ x: number; y: number }> {
  return page.locator(`[data-control="${key}"] .control`).evaluate((el) => {
    const path = el as SVGPathElement;
    const p = path.getPointAtLength(path.getTotalLength() / 2);
    const m = path.getScreenCTM()!;
    return { x: p.x * m.a + p.y * m.c + m.e, y: p.x * m.b + p.y * m.d + m.f };
  });
}

test('the float valve’s control line can be selected, reshaped, deleted and drawn again', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  const line = page.locator('diagram-canvas [data-control="refill:tank"]');
  await expect(line.locator('.control')).toHaveAttribute('marker-end', 'url(#control-arrow)');

  // Select it: it is an object of its own, not its flow.
  const at = await onLine(page, 'refill:tank');
  await page.mouse.click(at.x, at.y);
  await expect(line).toHaveClass(/selected/);
  await expect(page.locator('inspector-panel .control-line')).toContainText('Cistern');
  await expect(page.locator('inspector-panel .control-line')).toContainText('J = k·(Q₀ − Qc)');

  // Reshape it by its bend handle.
  const before = await line.locator('.control').getAttribute('d');
  const handle = await centre(page, 'diagram-canvas [data-control-bend]');
  await page.mouse.move(handle.x, handle.y);
  await page.mouse.down();
  await page.mouse.move(handle.x - 60, handle.y - 50, { steps: 8 });
  await page.mouse.up();
  await expect(line.locator('.control')).not.toHaveAttribute('d', before!);
  const shaped = await line.locator('.control').getAttribute('d');
  // The shape is the model's: it survives a re-render and is undone as one step.
  await page.locator('diagram-canvas svg.canvas').focus();
  await page.keyboard.press('Control+z');
  await expect(line.locator('.control')).toHaveAttribute('d', before!);
  await page.keyboard.press('Control+Shift+z');
  await expect(line.locator('.control')).toHaveAttribute('d', shaped!);

  // Delete it: the cistern no longer throttles the inflow.
  const moved = await onLine(page, 'refill:tank');
  await page.mouse.click(moved.x, moved.y);
  await expect(line).toHaveClass(/selected/);
  await page.keyboard.press('Delete');
  await expect(line).toHaveCount(0);
  await expect(page.locator('diagram-canvas [data-edge="refill"] .gate')).toHaveCount(0);
  await page.locator('[data-edge="refill"] .hit').first().click({ force: true });
  await expect(page.locator('inspector-panel select[name="logic"]')).toHaveValue('linear');

  // Draw it back: make the inflow a subtract flow, then drag from the cistern onto it.
  await page.locator('inspector-panel select[name="logic"]').selectOption('subtract');
  await wire(page, 'tank', 'edge:refill');
  await expect(line).toHaveCount(1);
  await expect(page.locator('diagram-canvas g.process')).toHaveCount(0);
  await page.locator('[data-edge="refill"] .hit').first().click({ force: true });
  await expect(page.locator('inspector-panel select[name="logic"]')).toHaveValue('subtract');
  await expect(page.locator('inspector-panel select[name="control_node"]')).toHaveValue('tank');
});

test('a second control on a one-control flow is refused with a hint', async ({ page }) => {
  await openExample(page, 'cistern');
  await wire(page, 'bowl', 'edge:refill');
  await expect(page.locator('diagram-canvas [data-control="refill:tank"]')).toHaveCount(1);
  await expect(page.locator('diagram-canvas [data-control^="refill:bowl"]')).toHaveCount(0);
  await expect(page.locator('diagram-canvas g.process')).toHaveCount(0);
  await expect(page.locator('.toast')).toContainText('reads one control');
});

test('an interaction’s control line is selected and deleted the same way (ADR 0018)', async ({
  page,
}) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'New model' }).click();
  await page.getByRole('button', { name: 'Add Source' }).click();
  await page.getByRole('button', { name: 'Add Storage' }).click();
  await page.getByRole('button', { name: 'Add Heat sink' }).click();
  await wire(page, 'source', 'node:storage');
  await wire(page, 'storage', 'node:heat_sink');
  await page.getByRole('button', { name: 'Add Source' }).click();
  // A linear flow has no gate: a symbol dropped on it makes an interaction, as before.
  await wire(page, 'source_2', 'edge:storage_to_heat_sink');
  await expect(page.locator('diagram-canvas g.process')).toHaveCount(1);
  const line = page.locator('diagram-canvas g[data-control-node="source_2"]');
  await expect(line).toHaveAttribute('data-control-on', 'process');
  const at = await onLine(page, (await line.getAttribute('data-control'))!);
  await page.mouse.click(at.x, at.y);
  await expect(line).toHaveClass(/selected/);
  await expect(page.locator('inspector-panel .control-line')).toContainText('only read');
  await page.locator('inspector-panel button[name="delete-control"]').click();
  await expect(line).toHaveCount(0);
  await expect(page.locator('inspector-panel .kind .s')).toHaveText(/Storage .*→ Heat sink/);
});

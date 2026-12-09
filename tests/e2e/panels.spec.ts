import { expect, test, type Page } from './fixtures.ts';
import { openExample } from './helpers.ts';

/** Pin, close and resize the studio’s panels; the layout survives a reload (FR-EDIT-016). */

const pane = (page: Page, id: string) => page.locator(`studio-page .pane[data-pane="${id}"]`);
const panelsMenu = (page: Page) => page.locator('studio-page .panels-menu');

async function menuItem(page: Page, name: string) {
  await panelsMenu(page).locator('summary').click();
  return panelsMenu(page).getByRole('menuitemcheckbox', { name, exact: true });
}

test('every panel closes and reopens from the toolbar, and stays closed after a reload', async ({
  page,
}) => {
  await openExample(page, 'predator-prey');
  for (const [id, label] of [
    ['palette', 'Symbols'],
    ['results', 'Results'],
    ['inspector', 'Inspector'],
  ] as const) {
    await expect(pane(page, id)).toBeVisible();
    await page.getByRole('button', { name: `Close ${label}`, exact: true }).click();
    await expect(pane(page, id)).toBeHidden();
  }
  const item = await menuItem(page, 'Inspector');
  await expect(item).toHaveAttribute('aria-checked', 'false');
  await page.keyboard.press('Escape');

  await page.reload();
  await expect(page.locator('diagram-canvas [data-node]').first()).toBeVisible();
  await expect(pane(page, 'palette')).toBeHidden();
  await expect(pane(page, 'inspector')).toBeHidden();

  await (await menuItem(page, 'Inspector')).click();
  await expect(pane(page, 'inspector')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close Inspector', exact: true })).toBeVisible();

  // The assistant opens from its own button too, and closes from its header.
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  await expect(pane(page, 'assistant')).toBeVisible();
  await page.getByRole('button', { name: 'Close Assistant', exact: true }).click();
  await expect(pane(page, 'assistant')).toBeHidden();
});

test('an unpinned panel folds to an edge tab, opens over the canvas, and closes when the canvas is used', async ({
  page,
}) => {
  await openExample(page, 'predator-prey');
  const canvas = page.locator('diagram-canvas');
  const before = (await canvas.boundingBox())!.width;
  const pin = page.getByRole('button', { name: 'Pin Inspector', exact: true });
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await pin.click();
  await expect(pin).toHaveAttribute('aria-pressed', 'false');
  // Still shown over the canvas until the canvas is used; the canvas has taken its room.
  await expect(page.locator('inspector-panel')).toBeVisible();
  await expect.poll(async () => (await canvas.boundingBox())!.width).toBeGreaterThan(before + 200);

  const box = (await canvas.boundingBox())!;
  await page.mouse.click(box.x + 20, box.y + box.height - 20);
  await expect(page.locator('inspector-panel')).toBeHidden();

  const tab = page.getByRole('button', { name: 'Show Inspector', exact: true });
  await expect(tab).toHaveAttribute('aria-expanded', 'false');
  await tab.click();
  await expect(tab).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('inspector-panel')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('inspector-panel')).toBeHidden();
  await expect(tab).toBeFocused();

  await page.reload();
  await expect(page.locator('diagram-canvas [data-node]').first()).toBeVisible();
  await expect(tab).toBeVisible();
  await expect(page.locator('inspector-panel')).toBeHidden();

  // Pinning it again from the panel puts it back beside the canvas.
  await tab.click();
  await page.getByRole('button', { name: 'Pin Inspector', exact: true }).click();
  await expect(tab).toBeHidden();
  await expect(page.locator('inspector-panel')).toBeVisible();
});

test('panels resize by drag and by keyboard, and keep their size', async ({ page }) => {
  await openExample(page, 'predator-prey');
  const handle = page.getByRole('separator', { name: 'Resize Inspector' });
  const body = page.locator('studio-page .pane[data-pane="inspector"] .pane-body');
  const w0 = (await body.boundingBox())!.width;
  const h = (await handle.boundingBox())!;
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
  await page.mouse.down();
  await page.mouse.move(h.x + h.width / 2 - 100, h.y + h.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect.poll(async () => (await body.boundingBox())!.width).toBeCloseTo(w0 + 100, -1);
  await handle.focus();
  await page.keyboard.press('ArrowLeft');
  const w1 = Number(await handle.getAttribute('aria-valuenow'));
  expect(w1).toBeGreaterThan(w0 + 100);

  const results = page.getByRole('separator', { name: 'Resize Results' });
  await results.focus();
  await page.keyboard.press('ArrowUp');
  const r1 = Number(await results.getAttribute('aria-valuenow'));
  expect(r1).toBe(316);

  await page.reload();
  await expect(page.locator('diagram-canvas [data-node]').first()).toBeVisible();
  await expect(handle).toHaveAttribute('aria-valuenow', String(w1));
  await expect(results).toHaveAttribute('aria-valuenow', String(r1));
  expect((await body.boundingBox())!.width).toBeCloseTo(w1, 0);
});

test('Focus canvas hides every panel, gives the canvas the page, and brings them back', async ({
  page,
}) => {
  await openExample(page, 'predator-prey');
  const canvas = page.locator('diagram-canvas');
  const work = page.locator('studio-page .work');
  await canvas.locator('[data-node]').first().click();
  await page.keyboard.press('f');
  for (const id of ['palette', 'results', 'inspector', 'assistant'])
    await expect(pane(page, id)).toBeHidden();
  const c = (await canvas.boundingBox())!;
  const w = (await work.boundingBox())!;
  expect(c.width).toBeCloseTo(w.width, 0);
  expect(c.height).toBeCloseTo(w.height, 0);

  // Fit uses the canvas's new size: the diagram is centred in the whole page.
  await page.getByRole('button', { name: 'Zoom to fit' }).click();
  const nodes = canvas.locator('[data-node]');
  const boxes = await nodes.evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect();
      return { l: r.left, r: r.right };
    })
  );
  const mid = (Math.min(...boxes.map((b) => b.l)) + Math.max(...boxes.map((b) => b.r))) / 2;
  expect(Math.abs(mid - (c.x + c.width / 2))).toBeLessThan(c.width * 0.1);

  // F in a text field types an F; Ctrl+. works from anywhere.
  await page.keyboard.press('Control+.');
  for (const id of ['palette', 'results', 'inspector']) await expect(pane(page, id)).toBeVisible();
  await expect(pane(page, 'assistant')).toBeHidden();
  const name = page.locator('inspector-panel input[name="label"]');
  await name.fill('');
  await name.press('f');
  await expect(name).toHaveValue('f');
  await expect(pane(page, 'inspector')).toBeVisible();
});

import { readFile } from 'node:fs/promises';
import { expect, test } from './fixtures.ts';
import { openExample } from './helpers.ts';

const groups = (page: import('@playwright/test').Page) =>
  page.locator('diagram-canvas .node.group');

test('save a packed group as a block, place it, and see its ports and sources (M7b, ADR 0017)', async ({
  page,
}) => {
  await openExample(page, 'water');
  await page.locator('diagram-canvas .node.group[data-group="home"] .group-body').click();
  const info = page.locator('inspector-panel .block-info');
  await expect(info).toContainText('Save this group as a block file');
  await info.locator('input[name="block-id"]').fill('au/household/home');
  await info.locator('input[name="block-version"]').fill('1.0.0');
  const download = page.waitForEvent('download');
  await info.getByRole('button', { name: 'Save as block' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('home.gssk-block.json');
  const saved = JSON.parse(await readFile((await file.path())!, 'utf8'));
  expect(saved).toMatchObject({ format: 'gssk-block', id: 'au/household/home', version: '1.0.0' });
  expect(saved.ports.map((p: { node: string }) => p.node)).toEqual(['tank', 'bank']);

  // Place it back: a second, packed Home with fresh ids, selected.
  await expect(groups(page)).toHaveCount(1);
  await page.locator('studio-page input[name="block-file"]').setInputFiles({
    name: 'home.gssk-block.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(saved)),
  });
  await expect(groups(page)).toHaveCount(2);
  await expect(page.locator('.toast')).toContainText('Placed Home 1.0.0');
  await expect(info).toContainText('au/household/home · version 1.0.0');
  await expect(info).toContainText('Trust: unchecked');
  await expect(info).toContainText('Water tank: in, water');
  await expect(info).toContainText('Bank account: in and out, aud');
  await expect(info).toContainText('with no source');

  // One undo takes it away again.
  await page.locator('diagram-canvas svg.canvas').focus();
  await page.keyboard.press('Control+z');
  await expect(groups(page)).toHaveCount(1);
});

test('a file that is not a block is refused with a reason', async ({ page }) => {
  await openExample(page, 'water');
  await page.locator('studio-page input[name="block-file"]').setInputFiles({
    name: 'model.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"nodes":[]}'),
  });
  await expect(page.locator('.toast')).toContainText('Not a building block');
  await expect(groups(page)).toHaveCount(1);
});

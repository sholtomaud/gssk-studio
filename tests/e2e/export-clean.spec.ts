import { readFileSync } from 'node:fs';
import { expect, test, type Page } from './fixtures.ts';
import { openExample } from './helpers.ts';
import { figuresItem } from './write-helpers.ts';

/** The diagram as a picture: nothing the canvas hides, no cut labels, and no colour when asked. */

async function downloadSvg(page: Page): Promise<string> {
  const download = page.waitForEvent('download');
  await page.getByText('Export', { exact: true }).click();
  await page.getByRole('menuitem', { name: 'Diagram (SVG)' }).click();
  return readFileSync(await (await download).path(), 'utf8');
}

/** The dashed goal lines drawn across storages in a picture. */
const goalLines = (svg: string) =>
  [...svg.matchAll(/<line\b[^>]*>/g)].filter((m) => m[0].includes('stroke-dasharray:4px, 3px'));

/** The diagram the paper's preview is given. */
const paperSvg = (page: Page) =>
  page
    .locator('write-pane')
    .evaluate((p) =>
      (p as unknown as { shownFigures: { images: Record<string, Blob> } }).shownFigures.images[
        'figures/diagram.svg'
      ]!.text()
    );

async function levelFillOn(page: Page): Promise<void> {
  const fill = page.getByRole('button', { name: /^Level fill/ });
  if ((await fill.getAttribute('aria-pressed')) !== 'true') await fill.click();
}

test('a picture shows a goal line only where a goal is set', async ({ page }) => {
  await openExample(page, 'cistern');
  expect(goalLines(await downloadSvg(page))).toHaveLength(0);
  // Of the capacities example's storages, only the wetland has a goal.
  await openExample(page, 'capacities');
  expect(goalLines(await downloadSvg(page))).toHaveLength(1);
});

test('a label wider than its symbol is whole in the picture', async ({ page }) => {
  await openExample(page, 'cistern');
  const name = 'Retail Consumer who buys one hundred dollars of coffee';
  await page.locator('diagram-canvas [data-node="mains"]').click();
  await page.getByLabel('Label', { exact: true }).fill(name);
  await page.getByLabel('Label', { exact: true }).blur();
  await expect(page.locator('[data-node="mains"] .label')).toHaveText(name);
  const svg = await downloadSvg(page);
  const outside = await page.evaluate((text) => {
    const host = document.createElement('div');
    host.append(
      document.importNode(
        new DOMParser().parseFromString(text, 'image/svg+xml').documentElement,
        true
      )
    );
    document.body.append(host);
    const root = host.querySelector('svg')!;
    const frame = root.getBoundingClientRect();
    const cut = [...root.querySelectorAll('text')]
      .filter((t) => {
        const b = t.getBoundingClientRect();
        return (
          b.width > 0 &&
          (b.left < frame.left ||
            b.right > frame.right ||
            b.top < frame.top ||
            b.bottom > frame.bottom)
        );
      })
      .map((t) => t.textContent);
    host.remove();
    return cut;
  }, svg);
  expect(outside).toEqual([]);
});

test('No colour fill draws empty symbols in downloads and in the paper, and is remembered', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  await levelFillOn(page);
  expect(await downloadSvg(page)).toContain('linearGradient');

  await page.getByText('Export', { exact: true }).click();
  await page.getByRole('menuitemcheckbox', { name: 'No colour fill' }).check();
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.locator('diagram-canvas [data-node="tank"] .level-fill')).toHaveCount(1);
  const svg = await downloadSvg(page);
  expect(svg).not.toContain('linearGradient');
  expect(svg).not.toContain('url(#level-');

  // The paper's figure follows the same choice, and can change it.
  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await (await figuresItem(page, 'Insert diagram')).click({ timeout: 30_000 });
  const plain = () => figuresItem(page, 'No colour fill');
  await expect(await plain()).toHaveAttribute('aria-checked', 'true');
  expect(await paperSvg(page)).not.toContain('linearGradient');
  expect(goalLines(await paperSvg(page))).toHaveLength(0);
  await (await plain()).click();
  await expect(await plain()).toHaveAttribute('aria-checked', 'false');
  await expect.poll(() => paperSvg(page)).toContain('linearGradient');
});

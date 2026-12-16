import { readFileSync } from 'node:fs';
import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

test('a downloaded diagram fills a storage with its level colour, not black (issue #114)', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  await run(page);
  const fill = page.getByRole('button', { name: /^Level fill/ });
  if ((await fill.getAttribute('aria-pressed')) !== 'true') await fill.click();
  const onCanvas = await page
    .locator('[data-node="tank"] .level-on')
    .first()
    .evaluate((el) => getComputedStyle(el).getPropertyValue('stop-color'));
  expect(onCanvas).not.toBe('rgb(0, 0, 0)');

  const download = page.waitForEvent('download');
  await page.getByText('Export', { exact: true }).click();
  await page.getByRole('menuitem', { name: 'Diagram (SVG)' }).click();
  const svg = readFileSync(await (await download).path(), 'utf8');
  // Every gradient stop carries the colour and opacity the canvas drew it with.
  const stops = [...svg.matchAll(/<stop\b[^>]*style="([^"]*)"/g)].map((m) => m[1]!);
  expect(stops.length).toBeGreaterThan(0);
  for (const s of stops) expect(s).toContain(`stop-color:${onCanvas}`);
  expect(stops.some((s) => s.includes('stop-opacity:0'))).toBe(true);
});

test('symbol labels carry a halo in the canvas colour, on screen and in a download (issue #114)', async ({
  page,
}) => {
  await openExample(page, 'cistern');
  const label = page.locator('[data-node="mains"] .label');
  const style = await label.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { order: cs.getPropertyValue('paint-order'), width: cs.strokeWidth };
  });
  expect(style.order).toBe('stroke');
  expect(style.width).toBe('4px');
  const download = page.waitForEvent('download');
  await page.getByText('Export', { exact: true }).click();
  await page.getByRole('menuitem', { name: 'Diagram (SVG)' }).click();
  const svg = readFileSync(await (await download).path(), 'utf8');
  expect(svg).toMatch(/<text[^>]*style="[^"]*paint-order:stroke[^"]*"[^>]*>Mains/);
});

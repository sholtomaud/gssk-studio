import { readFileSync } from 'node:fs';
import { expect, test } from './fixtures.ts';
import { openExample } from './helpers.ts';

test('a source takes a background colour that shows on the canvas and in the SVG (#73)', async ({
  page,
}) => {
  await openExample(page, 'household');
  const income = page.locator('[data-node="income"]');
  // Unset: no background of its own.
  await expect(income.locator('.source-fill')).toHaveCount(0);
  await page.getByRole('button', { name: 'Source: Income' }).click();
  const picker = page.locator('inspector-panel input[name="fill"]');
  await expect(page.locator('inspector-panel').getByText('Background colour')).toBeVisible();
  await page.locator('inspector-panel').getByRole('button', { name: 'Gold' }).click();
  await expect(picker).toHaveValue('#e3c35a');
  await expect
    .poll(() => income.locator('.source-fill').evaluate((el) => getComputedStyle(el).fill))
    .toBe('rgb(227, 195, 90)');

  await page.getByText('Export', { exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('menuitem', { name: 'Diagram (SVG)' }).click();
  const svg = readFileSync(await (await download).path(), 'utf8');
  expect(svg).toContain('fill:rgb(227, 195, 90)');

  await page.locator('inspector-panel').getByRole('button', { name: 'Default colour' }).click();
  await expect(income.locator('.source-fill')).toHaveCount(0);
});

test('each source says where its numbers come from, on the canvas, in its inspector and in the inputs table (#73)', async ({
  page,
}) => {
  await openExample(page, 'household');
  const income = page.locator('[data-node="income"]');
  // A fixed value: no mark on the canvas, but the inspector says so.
  await expect(income.locator('.input-mark')).toHaveCount(0);
  await page.getByRole('button', { name: 'Source: Income' }).click();
  await expect(page.locator('inspector-panel .input-origin')).toContainText(
    'Fixed value · held at 100'
  );
  await page.locator('inspector-panel select[name="waveform"]').selectOption('sine');
  await expect(income.locator('.input-mark[data-input="forcing"]')).toHaveCount(1);
  await expect(income.locator('.input-mark title')).toContainText('Forcing function: Sine');
  await expect(page.locator('inspector-panel .input-origin')).toContainText('Forcing function');

  // The model's inspector lists every input in one table.
  await page.locator('diagram-canvas svg.canvas').focus();
  await page.keyboard.press('Escape');
  const row = page.locator('inspector-panel tr[data-input-row="income"]');
  await expect(row).toContainText('Forcing function');
  await expect(row.locator('.input-mark[data-input="forcing"] svg')).toHaveCount(1);
  await row.getByRole('button', { name: 'Income' }).click();
  await expect(page.locator('inspector-panel .input-origin')).toBeVisible();
});

test('a source bound to data, calibrated or from an example shows its own mark (#73, #52)', async ({
  page,
}) => {
  const at = (x: number, y: number, label: string) => ({ x, y, label });
  const AT = '2026-12-10T00:00:00.000Z';
  const sine = { waveform: 'sine', mean: 10, amplitude: 2, period: 12 };
  const model = {
    metadata: { schema_version: 4, name: 'Inputs' },
    config: { t_start: 0, t_end: 20, dt: 0.1, method: 'rk4' },
    nodes: [
      { id: 'gauge', type: 'source', value: 1, forcing: sine, visual: at(100, 100, 'Gauge') },
      { id: 'fit', type: 'source', value: 1, forcing: sine, visual: at(100, 300, 'Fit') },
      { id: 'demo', type: 'constant', value: 1, forcing: sine, visual: at(100, 500, 'Demo') },
      { id: 'tank', type: 'storage', value: 0, visual: { ...at(400, 300, 'Tank'), capacity: 100 } },
    ],
    edges: [
      { id: 'a', origin: 'gauge', target: 'tank', logic: 'linear', params: { k: 1 } },
      { id: 'b', origin: 'fit', target: 'tank', logic: 'linear', params: { k: 1 } },
    ],
    _diagram: { boundaries: [] },
    _provenance: {
      'node:gauge:forcing': {
        by: 'data',
        at: AT,
        source: 'Synthetic gauge service',
        series: 'site 001 discharge',
        retrieved: AT,
      },
      'node:fit:forcing': { by: 'calibration', at: AT, why: 'Fitted to flow' },
      'node:demo:forcing': { by: 'example', at: AT, source: 'a made-up daily cycle' },
    },
  };
  await page.goto('./');
  await page.locator('library-page input[type="file"]').setInputFiles({
    name: 'Inputs.gssk.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(model)),
  });
  const mark = (id: string) => page.locator(`[data-node="${id}"] .input-mark`);
  await expect(mark('gauge')).toHaveAttribute('data-input', 'data');
  await expect(mark('gauge').locator('title')).toContainText(
    'Real data: forcing: site 001 discharge from Synthetic gauge service'
  );
  await expect(mark('fit')).toHaveAttribute('data-input', 'calibrated');
  await expect(mark('demo')).toHaveAttribute('data-input', 'example');
  await expect(mark('demo').locator('title')).toContainText('not a measurement');
  await expect(mark('tank')).toHaveCount(0);
  await expect(page.locator('inspector-panel tr[data-input-row]')).toHaveCount(3);
});

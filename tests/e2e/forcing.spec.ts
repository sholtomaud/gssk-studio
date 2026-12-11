import { expect, test } from './fixtures.ts';
import { clickEdge, openExample, run } from './helpers.ts';

test('force a source with a waveform, preview it and run it (FR-FRC-001)', async ({ page }) => {
  await openExample(page, 'household');
  await page.getByRole('button', { name: 'Source: Income' }).click();
  const waveform = page.locator('inspector-panel select[name="waveform"]');
  await expect(waveform).toHaveValue('');
  await waveform.selectOption('sine');
  await expect(page.locator('inspector-panel .forcing-preview svg.wave path.line')).toHaveCount(1);
  await expect(page.locator('[data-node="income"] .forced')).toHaveCount(1);
  // A sine needs a period: clearing it is an error the canvas marks.
  await page.locator('inspector-panel input[name="forcing_period"]').fill('');
  await expect(page.locator('inspector-panel .issues li.error')).toContainText('positive period');
  await expect(page.locator('[data-node="income"]')).toHaveClass(/invalid/);
  await page.locator('inspector-panel input[name="forcing_period"]').fill('24');
  // The household runs on auto, whose solver check fails on forced models (K-7).
  await expect(page.locator('inspector-panel .issues li.warning')).toContainText('choose rk4');
  await page.locator('diagram-canvas svg.canvas').focus();
  await page.keyboard.press('Escape');
  await page.locator('inspector-panel select[name="method"]').selectOption('rk4');
  await expect(page.locator('studio-page .badge').filter({ hasText: 'Checks pass' })).toBeVisible();
  await run(page);
  await expect(page.locator('results-panel .status')).toContainText('Solver OK');
  await page.locator('results-panel .series button', { hasText: 'Income' }).click();
  await expect(page.locator('results-panel .series-line')).toHaveCount(3);
});

test('a flow no longer offers forcing: it points to what should drive it (issue #74)', async ({
  page,
}) => {
  await openExample(page, 'household');
  await clickEdge(page, 'spend');
  await expect(page.locator('inspector-panel select[name="waveform"]')).toHaveCount(0);
  await expect(page.locator('inspector-panel section.forcing')).toContainText(
    'drive it from a source, a switch or an interaction'
  );
});

test('a loaded flow forcing is deprecated, and Convert draws its cause with the same results (issue #74)', async ({
  page,
}) => {
  const V = (x: number, y: number, label: string) => ({ x, y, label });
  const model = {
    metadata: { schema_version: 4, name: 'Forced flow' },
    config: { t_start: 0, t_end: 24, dt: 0.05, method: 'rk4' },
    nodes: [
      {
        id: 'tank',
        type: 'storage',
        value: 100,
        visual: { ...V(200, 300, 'Tank'), capacity: 100 },
      },
      { id: 'out', type: 'sink', value: 0, visual: V(500, 300, 'Out') },
    ],
    edges: [
      {
        id: 'drain',
        origin: 'tank',
        target: 'out',
        logic: 'linear',
        params: { k: 0.01 },
        forcing: { waveform: 'square', mean: 0.03, amplitude: 0.02, period: 12 },
      },
    ],
    _diagram: { boundaries: [] },
  };
  await page.goto('./');
  await page.locator('library-page input[type="file"]').setInputFiles({
    name: 'Forced flow.gssk.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(model)),
  });
  const warning = page.locator('inspector-panel .issues li.warning', { hasText: 'deprecated' });
  await expect(warning).toContainText('Flow “drain” is forced');
  // The flow's own inspector says so too, and still edits the waveform.
  await clickEdge(page, 'drain');
  await expect(page.locator('inspector-panel .forcing .deprecated')).toContainText('deprecated');
  await expect(page.locator('inspector-panel select[name="waveform"]')).toHaveValue('square');
  await page.locator('inspector-panel button[name="convert_forcing"]').click();
  // The driver is selected: a forced source, with the waveform the flow had.
  await expect(page.locator('[data-node="drain_driver"] .forced')).toHaveCount(1);
  await expect(page.locator('inspector-panel select[name="waveform"]')).toHaveValue('square');
  await expect(page.locator('[data-edge="drain"] .forced')).toHaveCount(0);
  await expect(page.locator('inspector-panel .issues li.warning')).toHaveCount(0);
  // tests/kernel/flow-forcing.test.ts holds the converted run equal to the original.
  await run(page);
  await expect(page.locator('results-panel .status')).toContainText('Solver OK');
});

test('an ensemble draws a band around the run, with its seed (FR-ENS-001)', async ({ page }) => {
  await openExample(page, 'reservoir');
  await run(page);
  await page.getByRole('button', { name: /Ensemble/ }).click();
  await page.locator('results-panel input[name="ens_runs"]').fill('20');
  await page.locator('results-panel input[name="ens_seed"]').fill('7');
  await page.getByRole('button', { name: 'Run ensemble' }).click();
  await expect(page.locator('results-panel .badge.ens')).toHaveText(
    'Band: 20 runs, k ± 10 %, seed 7'
  );
  await expect(page.locator('results-panel path.band')).toHaveCount(2);
  await expect(page.locator('results-panel .series-line.mean')).toHaveCount(2);
  await page.getByRole('button', { name: 'Clear band' }).click();
  await expect(page.locator('results-panel path.band')).toHaveCount(0);

  await page.locator('results-panel input[name="ens_seed"]').fill('-3');
  await page.getByRole('button', { name: 'Run ensemble' }).click();
  await expect(page.locator('results-panel .ens-note')).toContainText('The seed must be');
});

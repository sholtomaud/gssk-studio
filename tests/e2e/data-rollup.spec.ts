/**
 * Rolling a group's data up (issue #54, ADR 0040): area-weighted rainfall
 * from two synthetic gauges inside a packed catchment group, checked against
 * the catchment's own series in Results; unpacked, the group lists its members.
 */
import { expect, test, type Page } from './fixtures.ts';
import { run } from './helpers.ts';

const model = {
  metadata: { schema_version: 4, name: 'Synthetic catchment', _time_unit: 'd' },
  config: { t_start: 0, t_end: 2, dt: 0.1, method: 'rk4' },
  nodes: [
    { id: 'r1', type: 'source', value: 1, visual: { x: 100, y: 100, label: 'Upper gauge' } },
    { id: 'r2', type: 'source', value: 1, visual: { x: 100, y: 260, label: 'Lower gauge' } },
    { id: 'dam', type: 'storage', value: 0, visual: { x: 400, y: 180, label: 'Dam' } },
  ],
  edges: [
    { id: 'f1', origin: 'r1', target: 'dam', logic: 'linear', params: { k: 0.1 } },
    { id: 'f2', origin: 'r2', target: 'dam', logic: 'linear', params: { k: 0.1 } },
  ],
  _diagram: {
    boundaries: [],
    groups: [{ id: 'catch', label: 'Catchment', nodes: ['r1', 'r2'], collapsed: true }],
  },
  _observations: [
    {
      id: 'g1',
      name: 'Upper rain',
      target: 'r1',
      times: [0, 1, 2],
      values: [10, 20, 30],
      unit: 'mm',
    },
    { id: 'g2', name: 'Lower rain', target: 'r2', times: [0, 1, 2], values: [2, 4, 6], unit: 'mm' },
    {
      id: 'avg',
      name: 'Published average',
      target: 'dam',
      times: [0, 1, 2],
      values: [5, 9, 13],
      unit: 'mm',
    },
  ],
};

async function open(page: Page) {
  await page.goto('./');
  await page.locator('library-page input[type="file"]').setInputFiles({
    name: 'catchment.gssk.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(model)),
  });
  await expect(page.locator('studio-page .toolbar .name')).toHaveText('Synthetic catchment');
  await page
    .locator('diagram-canvas .node.group[data-group="catch"] .group-body')
    .click({ position: { x: 8, y: 30 } });
}

test('a packed group rolls its gauges up by area and checks the roll-up in Results', async ({
  page,
}) => {
  await open(page);
  const form = page.getByRole('form', { name: 'Roll up data in Catchment' });
  await form.getByLabel('Combine by').selectOption('weighted');
  await form.getByLabel('Weight of Upper rain').fill('1');
  await form.getByLabel('Weight of Lower rain').fill('3');
  await form.getByLabel('Check against a series of the whole group').selectOption('avg');
  await form.getByRole('button', { name: 'Roll up' }).click();
  const list = page.getByRole('list', { name: 'Roll-ups' });
  // (10·1 + 2·3) / 4 = 4 mm at t = 0.
  await expect(list).toContainText('Weighted mean (areas) of 2 series');
  await expect(list).toContainText('Combined: 3 points in mm');
  // Published 5, 9, 13 against rolled 4, 8, 12: bias 1, RMSE 1.
  await expect(list).toContainText('bias 1 mm, RMSE 1 mm over 3 points');
  await run(page);
  await expect(page.locator('results-panel .badge.rollup-check')).toContainText(
    'Catchment: roll-up vs its own series, bias 1, RMSE 1 mm'
  );

  // Unpacked, the group lists its members instead of the combined series.
  await page.locator('inspector-panel').getByRole('button', { name: 'Unpack' }).click();
  await expect(page.getByRole('list', { name: 'Members' })).toContainText(
    'Upper rain: 3 points in mm'
  );
});

test('a roll-up of different quantities is refused with the reason', async ({ page }) => {
  model._observations[1]!.unit = 'm3/s';
  try {
    await open(page);
    const form = page.getByRole('form', { name: 'Roll up data in Catchment' });
    await form.getByLabel('Combine by').selectOption('sum');
    await form.getByRole('button', { name: 'Roll up' }).click();
    await expect(page.locator('inspector-panel section.rollups .msg')).toContainText(
      'g2 is in m3/s, which cannot be combined with mm'
    );
    await expect(page.getByRole('list', { name: 'Roll-ups' })).toHaveCount(0);
  } finally {
    model._observations[1]!.unit = 'mm';
  }
});

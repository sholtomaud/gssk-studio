import { readFileSync } from 'node:fs';
import { unzipFiles } from '../../src/store/zip.ts';
import { expect, test, type Page } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

async function exportItem(page: Page, name: string): Promise<{ file: string; bytes: Buffer }> {
  const download = page.waitForEvent('download');
  await page.getByText('Export', { exact: true }).click();
  await page.getByRole('menuitem', { name, exact: true }).click();
  const d = await download;
  return { file: d.suggestedFilename(), bytes: readFileSync(await d.path()) };
}

/** Issue #65: the model card as Markdown, HTML and a bundle. */
test('export the model card as Markdown, HTML and a zip bundle', async ({ page }) => {
  await openExample(page, 'reservoir');
  await run(page);

  const md = await exportItem(page, 'Model card (Markdown)');
  expect(md.file).toBe('reservoir.model-card.md');
  const text = md.bytes.toString('utf8');
  expect(text).toMatch(/^# Model card: Reservoir/);
  expect(text).toContain('## Inputs and where they came from');
  expect(text).toContain('| runoff (Catchment inflow → Reservoir): rate k | 0.8 |');
  expect(text).toContain('No acceptance criteria are defined for this model yet');
  // The run is included, with its fit against the synthetic gauge.
  expect(text).toMatch(/\| gauge \| reservoir \| 13 \|/);

  const html = await exportItem(page, 'Model card (HTML)');
  expect(html.file).toBe('reservoir.model-card.html');
  expect(html.bytes.toString('utf8')).toMatch(/^<!DOCTYPE html>/);
  expect(html.bytes.toString('utf8')).not.toContain('<script');

  const zip = await exportItem(page, 'Model card bundle (.zip)');
  expect(zip.file).toBe('reservoir.model-card.zip');
  const files = await unzipFiles(new Uint8Array(zip.bytes));
  expect([...files.keys()].sort()).toEqual([
    'reservoir/model-card.html',
    'reservoir/model-card.json',
    'reservoir/model-card.md',
    'reservoir/model.energese.ts',
    'reservoir/model.gssk.json',
  ]);

  const withData = await unzipFiles(
    new Uint8Array((await exportItem(page, 'Model card bundle with data (.zip)')).bytes)
  );
  expect([...withData.keys()]).toContain('reservoir/data/gauge.csv');
});

test('a capsule carries the model card (issues #65 and #95)', async ({ page }) => {
  await openExample(page, 'reservoir');
  await run(page);
  const zip = await exportItem(page, 'Capsule (.zip)');
  const files = await unzipFiles(new Uint8Array(zip.bytes));
  const md = files.get('reservoir/card/model-card.md');
  expect(new TextDecoder().decode(md)).toMatch(/^# Model card: Reservoir/);
  const index = JSON.parse(new TextDecoder().decode(files.get('reservoir/capsule.json')));
  expect(
    index.files
      .filter((f: { role: string }) => f.role === 'card')
      .map((f: { path: string }) => f.path)
  ).toEqual(['card/model-card.html', 'card/model-card.json', 'card/model-card.md']);
});

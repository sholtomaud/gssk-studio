import { readFileSync } from 'node:fs';
import { CAPSULE_FILE, readCapsule, stripTopFolder } from '../../src/capsule/capsule.ts';
import { unzipFiles } from '../../src/store/zip.ts';
import { expect, test, type Page } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

async function exportCapsule(page: Page): Promise<{ name: string; bytes: Buffer }> {
  const download = page.waitForEvent('download');
  await page.getByText('Export', { exact: true }).click();
  await page.getByRole('menuitem', { name: 'Capsule (.zip)' }).click();
  const d = await download;
  return { name: d.suggestedFilename(), bytes: readFileSync(await d.path()) };
}

const files = async (zip: Buffer) => stripTopFolder(await unzipFiles(new Uint8Array(zip)));
const text = (b: Uint8Array | undefined) => new TextDecoder().decode(b);

/** Issue #95: a run model exports as a capsule, opens again, and exports the same files. */
test('export a capsule zip, open it, and export it again unchanged', async ({ page }) => {
  await openExample(page, 'reservoir');
  await run(page);
  const first = await exportCapsule(page);
  expect(first.name).toBe('reservoir.capsule.zip');
  const a = await files(first.bytes);
  const capsule = await readCapsule(a);
  expect(capsule.runs).toHaveLength(1);
  const paths = [...a.keys()];
  expect(paths).toContain('model.gssk.json');
  expect(paths).toContain('model.energese.ts');
  expect(paths).toContain('data/gauge.csv');
  expect(paths).toContain('figures/diagram.svg');
  expect(paths.some((p) => /^runs\/run-[0-9a-f]{12}\.json$/.test(p))).toBe(true);
  expect(paths.some((p) => /^tables\/run-[0-9a-f]{12}-fit\.csv$/.test(p))).toBe(true);

  await page.goto('./');
  await page.locator('library-page input[type="file"]').setInputFiles({
    name: first.name,
    mimeType: 'application/zip',
    buffer: first.bytes,
  });
  await expect(page.locator('studio-page .toolbar .name')).toHaveText('Reservoir');
  // The recorded run is shown without running again.
  await expect(page.locator('results-panel .status')).toContainText('steps');

  const b = await files((await exportCapsule(page)).bytes);
  const ma = JSON.parse(text(a.get(CAPSULE_FILE)));
  const mb = JSON.parse(text(b.get(CAPSULE_FILE)));
  expect(mb.id).toBe(ma.id);
  expect(mb.model.hash).toBe(ma.model.hash);
  expect(mb.runs).toEqual(ma.runs);
  for (const r of ma.runs) expect(text(b.get(r.file))).toBe(text(a.get(r.file)));
});

test('a capsule whose file was changed is refused, naming the file', async ({ page }) => {
  await openExample(page, 'reservoir');
  await run(page);
  const { bytes } = await exportCapsule(page);
  const f = await files(bytes);
  f.set('data/gauge.csv', new TextEncoder().encode('time,gauge\n0,1\n'));
  const { zipFiles } = await import('../../src/store/zip.ts');
  const tampered = zipFiles([...f].map(([name, b]) => ({ name, bytes: b })));

  await page.goto('./');
  await page.locator('library-page input[type="file"]').setInputFiles({
    name: 'tampered.zip',
    mimeType: 'application/zip',
    buffer: Buffer.from(tampered),
  });
  await expect(page.locator('.toast').last()).toContainText('data/gauge.csv');
  await expect(page).toHaveURL(/\/$/);
});

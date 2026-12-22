/**
 * Device data (issue #103): a simulated device streams readings that are kept
 * in the browser and appended to the backup folder as
 * data/<device>/<yyyy-mm-dd>.csv; a reload brings them back; an SD card's CSV
 * goes through the measurement method; readings join a model with their
 * device record. The backup folder is an origin-private folder, as in
 * backup.spec.ts, since Playwright cannot drive the folder picker.
 */
import { expect, test, type Page } from './fixtures.ts';
import { openExample } from './helpers.ts';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { showDirectoryPicker: () => Promise<unknown> }).showDirectoryPicker =
      async () =>
        (await navigator.storage.getDirectory()).getDirectoryHandle('backup', { create: true });
  });
});

/** Files under the backup folder's data/, path → text. */
async function dataFiles(page: Page): Promise<Record<string, string>> {
  return page.evaluate(async () => {
    const out: Record<string, string> = {};
    type Dir = FileSystemDirectoryHandle & {
      entries(): AsyncIterable<[string, FileSystemHandle]>;
    };
    const walk = async (dir: Dir, prefix: string) => {
      for await (const [name, h] of dir.entries()) {
        if (h.kind === 'directory') await walk(h as Dir, `${prefix}${name}/`);
        else out[`${prefix}${name}`] = await (await (h as FileSystemFileHandle).getFile()).text();
      }
    };
    try {
      const root = await navigator.storage.getDirectory();
      const backup = await root.getDirectoryHandle('backup');
      await walk((await backup.getDirectoryHandle('data')) as Dir, 'data/');
    } catch {
      // No data yet.
    }
    return out;
  });
}

async function addSimulated(page: Page) {
  await page.goto('devices');
  await page.getByRole('button', { name: 'Add a simulated cistern gauge' }).click();
  const card = page.getByRole('article', { name: 'Simulated cistern gauge' });
  await expect(card).toBeVisible();
  return card;
}

test('a simulated stream is appended to the backup folder by day, and a reload restores it (issue #103)', async ({
  page,
}) => {
  await page.goto('settings');
  await page.locator('backup-card').getByRole('button', { name: 'Back up to a folder…' }).click();
  await expect(page.locator('backup-card .state')).toContainText('Backing up to “backup”');

  const card = await addSimulated(page);
  // Nothing streams before the click.
  await expect(card.locator('.state')).toHaveText('0 readings kept in this browser.');
  await card.getByRole('button', { name: 'Simulate a stream' }).click();
  await expect(card.locator('.state')).toContainText('Live over Simulated');
  await expect(card.locator('.state')).toContainText('written to the backup folder', {
    timeout: 10_000,
  });
  await card.getByRole('button', { name: 'Disconnect' }).click();
  await expect(card.locator('.state')).toContainText('Disconnected');

  const files = await dataFiles(page);
  const paths = Object.keys(files);
  expect(paths).toHaveLength(1);
  expect(paths[0]).toMatch(/^data\/simulated-cistern-gauge-[0-9a-f-]{36}\/\d{4}-\d\d-\d\d\.csv$/);
  const lines = files[paths[0]!]!.trim().split('\n');
  expect(lines[0]).toBe('time,t,reading,value,unit');
  // The first simulated second: ~400 mm to the water, 0 cm deep, by the method's transform.
  expect(lines[1]).toMatch(/^\d{4}-\d\d-\d\dT[\d:.]+Z,0,(399|400|401)(\.\d)?,-?0(\.\d+)?,cm$/);
  const rows = lines.length - 1;
  expect(rows).toBeGreaterThan(5);

  await page.reload();
  const again = page.getByRole('article', { name: 'Simulated cistern gauge' });
  await expect(again).toHaveAttribute('data-readings', String(rows));
  await expect(again.locator('.state')).toHaveText(`${rows} readings kept in this browser.`);
  await expect(again.locator('.spark .line')).not.toHaveAttribute('points', '');
});

test('an SD card CSV is imported through the measurement method, and readings join a model (issue #103)', async ({
  page,
}) => {
  await openExample(page, 'reservoir');
  const card = await addSimulated(page);
  await card.locator('.sd-file').setInputFiles({
    name: 'LOG0001.CSV',
    mimeType: 'text/csv',
    buffer: Buffer.from('# gauge log\nt,value,unit\n0,400,mm\n1,350,mm\n2,300,mm\n'),
  });
  await expect(page.locator('devices-page .note')).toHaveText(
    'Imported 3 readings from LOG0001.CSV.'
  );
  await expect(card).toHaveAttribute('data-readings', '3');

  await card.getByLabel('Add to model').selectOption({ label: 'Reservoir' });
  await card.getByRole('button', { name: 'Add readings' }).click();
  await expect(page.locator('devices-page .note')).toContainText(
    'Added 3 readings to “Reservoir” as observations “Simulated cistern gauge (water depth)”'
  );
  const obs = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const r = indexedDB.open('gssk-studio');
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    const all = await new Promise<{ model: { _observations?: unknown[] } }[]>((resolve) => {
      const r = db.transaction('models').objectStore('models').getAll();
      r.onsuccess = () => resolve(r.result);
    });
    return all
      .flatMap((s) => s.model._observations ?? [])
      .filter((o) => (o as { device?: unknown }).device);
  });
  expect(obs).toEqual([
    expect.objectContaining({
      times: [0, 1, 2],
      values: [0, 5, 10],
      unit: 'cm',
      device: expect.objectContaining({
        name: 'Simulated cistern gauge',
        firmware: 'sim-1',
        method: 'Distance from the lid to depth',
        gain: -0.1,
        offset: 40,
      }),
    }),
  ]);
});

/**
 * Background backup to a folder (issue #68). Playwright cannot drive the
 * browser's folder picker, so `showDirectoryPicker` is answered with a folder
 * in the origin-private file system: the same handle API, written the same
 * way.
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

/** The backup folder's files, path → text. */
async function backupFiles(page: Page): Promise<Record<string, string>> {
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
    const root = await navigator.storage.getDirectory();
    try {
      await walk((await root.getDirectoryHandle('backup')) as Dir, '');
    } catch {
      // No folder yet.
    }
    return out;
  });
}

const modelFiles = (files: Record<string, string>) =>
  Object.keys(files).filter((p) => p.startsWith('models/'));

async function chooseFolder(page: Page): Promise<void> {
  await page.goto('settings');
  await page.locator('backup-card').getByRole('button', { name: 'Back up to a folder…' }).click();
  await expect(page.locator('backup-card .state')).toContainText('Backing up to “backup”');
}

test('backs up each saved model to the folder and restores it (issue #68)', async ({ page }) => {
  await chooseFolder(page);
  await expect(page.locator('backup-card .state')).toContainText('Last backup');

  await openExample(page, 'reservoir');
  const id = new URL(page.url()).pathname.split('/').pop()!;
  await expect
    .poll(async () => modelFiles(await backupFiles(page)))
    .toEqual([`models/reservoir-${id}.gssk.json`]);
  const before = JSON.parse((await backupFiles(page))[`models/reservoir-${id}.gssk.json`]!);
  const nodes = before.nodes.length as number;
  expect(Object.keys(await backupFiles(page)).some((p) => p.startsWith(`history/${id}/`))).toBe(
    true
  );

  // An edit reaches the file.
  await page.locator('diagram-canvas [data-node]').first().click();
  await page.keyboard.press('Delete');
  await expect(page.locator('diagram-canvas [data-node]')).toHaveCount(nodes - 1);
  await expect
    .poll(
      async () =>
        JSON.parse((await backupFiles(page))[`models/reservoir-${id}.gssk.json`] ?? '{}').nodes
          ?.length
    )
    .toBe(nodes - 1);

  // The browser clears its storage; the folder is all that is left.
  await page.goto('./');
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open('gssk-studio');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const tx = req.result.transaction(['models', 'kv'], 'readwrite');
          tx.objectStore('models').clear();
          tx.objectStore('kv').clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        };
      })
  );
  await page.reload();
  await expect(page.locator('library-page .mine [data-model]')).toHaveCount(0);
  const banner = page.locator('backup-banner');
  await expect(banner).toContainText('Lost your models?');
  await banner.getByRole('button', { name: 'Restore from a folder…' }).click();
  await expect(page.locator(`library-page .mine [data-model="${id}"]`)).toContainText('Reservoir');
  await page.locator(`library-page .mine [data-model="${id}"] a.title`).click();
  await expect(page.locator('diagram-canvas [data-node]')).toHaveCount(nodes - 1);
});

test('editing stays responsive while many models back up (issue #68)', async ({ page }) => {
  await openExample(page, 'grassland');
  const id = new URL(page.url()).pathname.split('/').pop()!;
  const MANY = 200;
  await page.evaluate(
    ({ id, many }) =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open('gssk-studio');
        req.onsuccess = () => {
          const tx = req.result.transaction('models', 'readwrite');
          const s = tx.objectStore('models');
          const get = s.get(id);
          get.onsuccess = () => {
            const rec = get.result;
            for (let i = 0; i < many; i++) {
              const model = structuredClone(rec.model);
              model.metadata.name = `Copy ${i}`;
              s.put({ ...rec, id: crypto.randomUUID(), model });
            }
          };
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        };
        req.onerror = () => reject(req.error);
      }),
    { id, many: MANY }
  );

  await chooseFolder(page);
  // Measure the main thread's long tasks while the backup runs.
  await page.evaluate(() => {
    const w = window as unknown as { longest: number };
    w.longest = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) w.longest = Math.max(w.longest, e.duration);
    }).observe({ type: 'longtask' });
  });
  await page.locator('backup-card').getByRole('button', { name: 'Back up now' }).click();
  await expect(page.locator('backup-card .state')).toContainText('Last backup', {
    timeout: 30_000,
  });
  await expect
    .poll(async () => modelFiles(await backupFiles(page)).length, { timeout: 30_000 })
    .toBe(MANY + 1);
  const longest = await page.evaluate(() => (window as unknown as { longest: number }).longest);
  expect(longest).toBeLessThan(200);
});

test('without folder access, offers a zip of every model (issue #68)', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker;
    delete (Window.prototype as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker;
  });
  await openExample(page, 'grassland');
  await page.goto('./');
  const banner = page.locator('backup-banner');
  await expect(banner).toContainText('Download a copy');
  const download = page.waitForEvent('download');
  await banner.getByRole('button', { name: 'Download all models (.zip)' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^gssk-studio-models-\d{4}-\d{2}-\d{2}\.zip$/);
  await expect(banner).toBeHidden();

  await page.goto('settings');
  await expect(page.locator('backup-card .unsupported')).toBeVisible();
  await expect(page.locator('backup-card .zip-when')).toContainText('Last downloaded');
});

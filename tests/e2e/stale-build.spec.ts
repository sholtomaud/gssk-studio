import { expect, test } from './fixtures.ts';
import { openExample } from './helpers.ts';

// Route the chunk requests here rather than through the service worker.
test.use({ serviceWorkers: 'block', allowErrors: [/assets\/code\/code-view-.*\.js/] });

test('a page from an older deploy reloads when its code view chunk is gone (NFR-STO-005)', async ({
  page,
}) => {
  await openExample(page, 'grassland');
  // A deploy since this page loaded replaced the code view's hashed chunk: the old one is a 404.
  let gone = true;
  await page.route('**/assets/code/code-view-*.js', (route) =>
    gone ? route.fulfill({ status: 404, body: 'Not found' }) : route.continue()
  );
  const reloaded = page.waitForEvent('load');
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  await reloaded;
  gone = false;
  await expect(page.locator('diagram-canvas [data-node]')).toHaveCount(4);
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  await expect(page.locator('code-view .monaco-editor')).toBeVisible();
});

test('a chunk that is still missing after the reload shows an error, not a reload loop', async ({
  page,
}) => {
  await openExample(page, 'grassland');
  await page.route('**/assets/code/code-view-*.js', (route) =>
    route.fulfill({ status: 404, body: 'Not found' })
  );
  const reloaded = page.waitForEvent('load');
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  await reloaded;
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  await expect(page.getByText(/The code view did not load/)).toBeVisible();
});

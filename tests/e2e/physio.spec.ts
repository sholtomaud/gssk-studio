import { readFile } from 'node:fs/promises';
import { expect, test } from './fixtures.ts';

const root = new URL('../../', import.meta.url);
const file = async (path: string, name: string, mimeType: string) => ({
  name,
  mimeType,
  buffer: await readFile(new URL(path, root)),
});

test('import a physio export into a placed W′ balance block, with its sidecar (issue #46)', async ({
  page,
}) => {
  await page.goto('./');
  await page
    .getByRole('button', { name: /New model/ })
    .first()
    .click();
  await expect(page.locator('studio-page .toolbar .name')).not.toBeEmpty();
  await page
    .locator('studio-page input[name="block-file"]')
    .setInputFiles(
      await file(
        'blocks/physio/w-prime-balance/w-prime-balance.gssk-block.json',
        'w-prime-balance.gssk-block.json',
        'application/json'
      )
    );
  await expect(page.locator('.toast')).toContainText('Placed W′ balance 0.1.0');
  const info = page.locator('inspector-panel .block-info');
  await expect(info).toContainText('physio/exercise/w-prime-balance');
  await expect(info).toContainText('Studied: Healthy');

  // The model's inspector: nothing selected.
  await page.locator('diagram-canvas svg.canvas').click({ position: { x: 20, y: 20 } });
  await page
    .locator('inspector-panel input[name="observations-file"]')
    .setInputFiles([
      await file(
        'tests/fixtures/physio/critical-force-session.csv',
        'critical-force-session.csv',
        'text/csv'
      ),
      await file(
        'tests/fixtures/physio/critical-force-session.provenance.json',
        'critical-force-session.provenance.json',
        'application/json'
      ),
    ]);
  await expect(page.locator('.toast')).toContainText(
    'Imported critical-force-session.csv from physio'
  );
  await expect(page.locator('inspector-panel .obs-source')).toHaveText(
    'From physio (synthetic) · critical-force-session.csv'
  );
  await expect(page.locator('inspector-panel select[name="obs-w_prime_expended_j"]')).toHaveValue(
    'w_exp'
  );
});

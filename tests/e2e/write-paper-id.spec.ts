import { expect, test, type Page } from './fixtures.ts';
import { openExample } from './helpers.ts';

/**
 * Each model's paper is its own to latex-emulator, which keeps the person's
 * permissions and chats by the paper's id (sholtomaud/latex-emulator#290).
 */
const app = (page: Page) => page.frameLocator('write-pane iframe');

async function readPermission(page: Page) {
  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await expect(app(page).locator('latex-editor .monaco-editor')).toBeVisible({ timeout: 30_000 });
  const chat = app(page).getByRole('complementary', { name: 'Chat' });
  if (!(await chat.isVisible()))
    await app(page).getByRole('button', { name: 'Chat', exact: true }).click();
  await chat.getByRole('button', { name: /^Assistant settings/ }).click();
  return chat.getByRole('checkbox', { name: 'Let the assistant read this document' });
}

test('letting the assistant read one model’s paper doesn’t let it read another’s', async ({
  page,
}) => {
  await openExample(page, 'grassland');
  const first = page.url();
  await (await readPermission(page)).check();

  await openExample(page, 'grassland');
  expect(page.url()).not.toBe(first);
  await expect(await readPermission(page)).not.toBeChecked();

  await page.goto(first);
  await expect(await readPermission(page)).toBeChecked();
});

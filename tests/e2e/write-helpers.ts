import type { Locator } from '@playwright/test';
import { expect, type Page } from './fixtures.ts';

/** The studio's Figures menu, in its toolbar while Write shows (issue #179, ADR 0056). */
export const figuresMenu = (page: Page): Locator => page.locator('studio-page .figures-menu');

/** One of its items, with the menu open. */
export async function figuresItem(page: Page, name: string): Promise<Locator> {
  const menu = figuresMenu(page);
  const open = await menu.evaluate((m) => (m as HTMLDetailsElement).open);
  if (!open) await menu.locator('summary').click();
  const role = name === 'No colour fill' ? 'menuitemcheckbox' : 'menuitem';
  const item = menu.getByRole(role, { name, includeHidden: true });
  await expect(menu).toHaveAttribute('open', '');
  return item;
}

/** The runs the paper's figures and tables come from, listed in the menu. */
export const bindings = (page: Page): Locator => figuresMenu(page).locator('.bindings li');

/**
 * Wi-Fi with a WebSocket on the local network (issue #105), with WebSocket
 * mocked: the test browser has no device to reach, and reaches nothing
 * outside the app.
 */
import { expect, test, type Page } from './fixtures.ts';

async function mockSockets(page: Page, permission: string) {
  await page.addInitScript((state: string) => {
    type W = { sockets: string[]; sendAll: (s: string) => void };
    const w = window as unknown as W;
    w.sockets = [];
    const open: FakeSocket[] = [];
    class FakeSocket {
      binaryType = 'blob';
      onopen: ((e: unknown) => void) | null = null;
      onmessage: ((e: { data: unknown }) => void) | null = null;
      onerror: ((e: unknown) => void) | null = null;
      onclose: ((e: { code: number; wasClean: boolean }) => void) | null = null;
      constructor(url: string) {
        w.sockets.push(url);
        open.push(this);
        setTimeout(() => this.onopen?.({}), 10);
      }
      close() {
        this.onclose?.({ code: 1000, wasClean: true });
      }
    }
    w.sendAll = (s) => open.forEach((o) => o.onmessage?.({ data: s }));
    (window as unknown as { WebSocket: unknown }).WebSocket = FakeSocket;
    const query = navigator.permissions.query.bind(navigator.permissions);
    navigator.permissions.query = ((d: { name: string }) =>
      d.name === 'local-network-access'
        ? Promise.resolve({ state } as PermissionStatus)
        : query(d as PermissionDescriptor)) as typeof navigator.permissions.query;
  }, permission);
}

const sockets = (page: Page) =>
  page.evaluate(() => (window as unknown as { sockets: string[] }).sockets);

async function addSimulated(page: Page) {
  await page.goto('devices');
  await page.getByRole('button', { name: 'Add a simulated cistern gauge' }).click();
  return page.getByRole('article', { name: 'Simulated cistern gauge' });
}

test('a device on the local network streams into the device data store; only .local is reached (issue #105)', async ({
  page,
}) => {
  await mockSockets(page, 'granted');
  const card = await addSimulated(page);
  expect(await sockets(page)).toEqual([]);

  const host = card.getByLabel('Device address on your network');
  await host.fill('example.com');
  await card.getByRole('button', { name: 'Connect over Wi-Fi' }).click();
  await expect(page.locator('devices-page .note')).toContainText(
    'Only names ending in .local (announced by the device) and localhost can be reached'
  );
  expect(await sockets(page)).toEqual([]);

  await host.fill('gauge.local');
  await card.getByRole('button', { name: 'Connect over Wi-Fi' }).click();
  await expect(card.locator('.state')).toContainText('Live over Wi-Fi');
  expect(await sockets(page)).toEqual(['ws://gauge.local:81/']);
  await page.evaluate(() =>
    (window as unknown as { sendAll: (s: string) => void }).sendAll(
      '0,400,mm\n1,390,mm\n2,380,mm\n'
    )
  );
  await expect(card.locator('.state')).toContainText('3 readings this session');
  await card.getByRole('button', { name: 'Disconnect' }).click();
  await expect(card.locator('.state')).toContainText('Disconnected');

  // The readings are in the device data store: a reload brings them back.
  await page.reload();
  const again = page.getByRole('article', { name: 'Simulated cistern gauge' });
  await expect(again).toHaveAttribute('data-readings', '3');
  await expect(again.getByLabel('Device address on your network')).toHaveValue('gauge.local');
});

test('a denied local-network permission says how to allow it, and connects to nothing (issue #105)', async ({
  page,
}) => {
  await mockSockets(page, 'denied');
  const card = await addSimulated(page);
  await card.getByLabel('Device address on your network').fill('gauge.local');
  await card.getByRole('button', { name: 'Connect over Wi-Fi' }).click();
  await expect(page.locator('devices-page .note')).toContainText(
    'set Local network access to Allow'
  );
  await expect(card.locator('.state')).toContainText('Could not connect');
  expect(await sockets(page)).toEqual([]);
});

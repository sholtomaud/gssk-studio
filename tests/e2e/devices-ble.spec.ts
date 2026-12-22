/**
 * Bluetooth LE with Web Bluetooth (issue #104), with `navigator.bluetooth`
 * mocked: Playwright cannot drive the browser's device chooser or a radio.
 */
import { expect, test } from './fixtures.ts';

const SERVICE = 'a7f3e2c0-5b1d-4c8e-9f2a-6d0b3e1c4a50';

test('a device paired over mocked Bluetooth streams MTU-sized chunks, drops and reconnects (issue #104)', async ({
  page,
}) => {
  await page.addInitScript(() => {
    type W = { bleLog: string[]; bleSend: (s: string) => void; bleDrop: () => void };
    const w = window as unknown as W;
    w.bleLog = [];
    const char = new EventTarget() as EventTarget & { value: DataView | null };
    char.value = null;
    Object.assign(char, {
      async startNotifications() {
        w.bleLog.push('notify');
      },
      async stopNotifications() {
        w.bleLog.push('stop');
      },
    });
    const gatt = {
      connected: false,
      async connect() {
        w.bleLog.push('connect');
        gatt.connected = true;
        return gatt;
      },
      disconnect() {
        w.bleLog.push('disconnect');
        gatt.connected = false;
      },
      async getPrimaryService() {
        return { getCharacteristic: async () => char };
      },
    };
    const device = Object.assign(new EventTarget(), { name: 'gauge', gatt });
    // Like firmware at the default MTU: 20 bytes a notification.
    w.bleSend = (s) => {
      const bytes = new TextEncoder().encode(s);
      for (let i = 0; i < bytes.length; i += 20) {
        const c = bytes.slice(i, i + 20);
        char.value = new DataView(c.buffer);
        char.dispatchEvent(new Event('characteristicvaluechanged'));
      }
    };
    w.bleDrop = () => {
      gatt.connected = false;
      device.dispatchEvent(new Event('gattserverdisconnected'));
    };
    Object.defineProperty(navigator, 'bluetooth', {
      value: {
        async getAvailability() {
          return true;
        },
        async requestDevice(o: { filters: { services: string[] }[] }) {
          w.bleLog.push(`request ${o.filters[0]!.services[0]}`);
          return device;
        },
      },
    });
  });
  await page.goto('devices');
  await page.getByRole('button', { name: 'Add a simulated cistern gauge' }).click();
  const card = page.getByRole('article', { name: 'Simulated cistern gauge' });
  expect(await page.evaluate(() => (window as unknown as { bleLog: string[] }).bleLog)).toEqual([]);

  await card.getByRole('button', { name: 'Pair over Bluetooth…' }).click();
  await expect(card.locator('.state')).toContainText('Live over Bluetooth');
  await page.evaluate(() =>
    (window as unknown as { bleSend: (s: string) => void }).bleSend(
      '{"t":0,"value":400.0,"unit":"mm"}\n{"t":0.5,"value":390.0,"unit":"mm"}\n{"t":1,"value":380.0,"unit":"mm"}\n'
    )
  );
  await expect(card.locator('.state')).toContainText('3 readings this session');
  await expect(card.locator('.state')).toContainText('arriving at 2 per second');
  await expect(card.locator('.state')).toContainText('latest 2 cm at t = 1 s');

  await page.evaluate(() => (window as unknown as { bleDrop: () => void }).bleDrop());
  await expect(card.locator('.state')).toContainText('reconnecting (try 1 of 3)');
  await expect(card.locator('.state')).not.toContainText('reconnecting', { timeout: 5000 });
  await page.evaluate(() =>
    (window as unknown as { bleSend: (s: string) => void }).bleSend('1.5,370,mm\n')
  );
  await expect(card.locator('.state')).toContainText('4 readings this session');

  await card.getByRole('button', { name: 'Disconnect' }).click();
  await expect(card.locator('.state')).toContainText('Disconnected');
  expect(await page.evaluate(() => (window as unknown as { bleLog: string[] }).bleLog)).toEqual([
    `request ${SERVICE}`,
    'connect',
    'notify',
    'connect',
    'notify',
    'stop',
    'disconnect',
  ]);
});

test('a browser without Web Bluetooth says so, instead of offering it (issue #104)', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'bluetooth', { value: undefined });
  });
  await page.goto('devices');
  await page.getByRole('button', { name: 'Add a simulated cistern gauge' }).click();
  const card = page.getByRole('article', { name: 'Simulated cistern gauge' });
  await expect(card.getByRole('button', { name: 'Pair over Bluetooth…' })).toHaveCount(0);
  await expect(card.locator('.unsupported')).toContainText('Bluetooth needs Chrome or Edge');
});

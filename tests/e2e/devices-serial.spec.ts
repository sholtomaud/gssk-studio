/**
 * USB with Web Serial (issue #106), with `navigator.serial` mocked: Playwright
 * cannot drive the browser's port chooser or a real device.
 */
import { expect, test } from './fixtures.ts';

test('a device on a mocked serial port streams readings at the chosen baud rate (issue #106)', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as unknown as { serialLog: string[] };
    w.serialLog = [];
    const enc = new TextEncoder();
    const chunks = [
      '# gssk-device\r\nt,value,unit\r\n0.0',
      '00,400.0,mm\r\n1.000,35',
      '0.0,mm\r\n',
    ];
    Object.defineProperty(navigator, 'serial', {
      value: {
        async requestPort() {
          w.serialLog.push('requestPort');
          return {
            async open(o: { baudRate: number }) {
              w.serialLog.push(`open ${o.baudRate}`);
            },
            async close() {
              w.serialLog.push('close');
            },
            readable: {
              getReader() {
                let stop: () => void = () => {};
                return {
                  async read() {
                    const c = chunks.shift();
                    if (c) return { value: enc.encode(c), done: false };
                    // Then wait, like a port with nothing more to say, until cancelled.
                    await new Promise<void>((r) => (stop = r));
                    return { done: true };
                  },
                  async cancel() {
                    w.serialLog.push('cancel');
                    stop();
                  },
                  releaseLock() {},
                };
              },
            },
          };
        },
      },
    });
  });
  await page.goto('devices');
  await page.getByRole('button', { name: 'Add a simulated cistern gauge' }).click();
  const card = page.getByRole('article', { name: 'Simulated cistern gauge' });
  await expect(card.locator('.unsupported')).not.toContainText('USB');
  // Nothing is asked for before the click.
  expect(
    await page.evaluate(() => (window as unknown as { serialLog: string[] }).serialLog)
  ).toEqual([]);

  await card.getByLabel('Baud rate').selectOption('9600');
  await card.getByRole('button', { name: 'Connect over USB…' }).click();
  await expect(card.locator('.state')).toContainText('Live over USB');
  await expect(card.locator('.state')).toContainText('2 readings this session');
  await expect(card.locator('.state')).toContainText('latest 5 cm at t = 1 s');
  await card.getByRole('button', { name: 'Disconnect' }).click();
  await expect(card.locator('.state')).toContainText('Disconnected');
  expect(
    await page.evaluate(() => (window as unknown as { serialLog: string[] }).serialLog)
  ).toEqual(['requestPort', 'open 9600', 'cancel', 'close']);
});

test('a browser without Web Serial says so, instead of offering USB (issue #106)', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'serial', { value: undefined });
  });
  await page.goto('devices');
  await page.getByRole('button', { name: 'Add a simulated cistern gauge' }).click();
  const card = page.getByRole('article', { name: 'Simulated cistern gauge' });
  await expect(card.getByRole('button', { name: 'Connect over USB…' })).toHaveCount(0);
  await expect(card.locator('.unsupported')).toContainText(
    'USB needs Chrome or Edge on a computer'
  );
});

/** Bluetooth LE with Web Bluetooth (issue #104): chunk reassembly, reconnects, parsing. */
import { describe, expect, it } from 'vitest';
import { createLineFramer, parseLine } from '../../src/devices/protocol.ts';
import {
  GSSK_READINGS,
  GSSK_SERVICE,
  bleError,
  bleTransport,
  chunkForMtu,
  type BluetoothLike,
  type CharacteristicLike,
} from '../../src/devices/ble.ts';
import { measuredRate } from '../../src/devices/rate.ts';

class FakeChar extends EventTarget implements CharacteristicLike {
  value: DataView | null = null;
  notifying = false;
  async startNotifications() {
    this.notifying = true;
  }
  async stopNotifications() {
    this.notifying = false;
  }
  send(bytes: Uint8Array) {
    this.value = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    this.dispatchEvent(new Event('characteristicvaluechanged'));
  }
}

function fakeBluetooth(opts: { failConnects?: number; available?: boolean } = {}) {
  const char = new FakeChar();
  const log: string[] = [];
  const gatt = {
    connected: false,
    async connect() {
      log.push('connect');
      // The first connect pairs; the next `failConnects` reconnects fail.
      const connects = log.filter((l) => l === 'connect').length;
      if (connects > 1 && connects - 1 <= (opts.failConnects ?? 0))
        throw new DOMException('x', 'NetworkError');
      gatt.connected = true;
      return gatt;
    },
    disconnect() {
      log.push('disconnect');
      gatt.connected = false;
    },
    async getPrimaryService(uuid: string) {
      log.push(`service ${uuid === GSSK_SERVICE}`);
      return {
        async getCharacteristic(c: string) {
          log.push(`char ${c === GSSK_READINGS}`);
          return char;
        },
      };
    },
  };
  const device = Object.assign(new EventTarget(), { name: 'gauge', gatt });
  const bt: BluetoothLike = {
    async getAvailability() {
      return opts.available ?? true;
    },
    async requestDevice(o) {
      log.push(`request ${JSON.stringify(o.filters)}`);
      return device;
    },
  };
  return { bt, char, device, log, gatt };
}

const instant = { wait: async () => {} };

describe('Web Bluetooth transport (issue #104)', () => {
  it('asks only for devices with our service and reassembles MTU-sized notifications', async () => {
    const { bt, char, log } = fakeBluetooth();
    const framer = createLineFramer();
    const lines: string[] = [];
    await bleTransport(bt, instant).open(
      (c) => lines.push(...framer.push(c)),
      () => {}
    );
    expect(log.slice(0, 4)).toEqual([
      `request [{"services":["${GSSK_SERVICE}"]}]`,
      'connect',
      'service true',
      'char true',
    ]);
    expect(char.notifying).toBe(true);
    const line = '{"t":12.5,"value":231.75,"unit":"mm"}\n';
    const chunks = chunkForMtu(line);
    expect(chunks.length).toBe(2);
    expect(chunks.every((c) => c.length <= 20)).toBe(true);
    for (const c of [...chunks, ...chunkForMtu('13,230.5,µm\n', 8)]) char.send(c);
    expect(lines).toEqual(['{"t":12.5,"value":231.75,"unit":"mm"}', '13,230.5,µm']);
    expect(lines.map((l) => parseLine(l))).toEqual([
      { ok: true, line: { t: 12.5, value: 231.75, unit: 'mm' } },
      { ok: true, line: { t: 13, value: 230.5, unit: 'µm' } },
    ]);
  });

  it('reconnects after a drop, saying so while it tries', async () => {
    const { bt, char, device } = fakeBluetooth({ failConnects: 1 });
    const notes: (string | null)[] = [];
    const lines: string[] = [];
    const framer = createLineFramer();
    await bleTransport(bt, instant).open(
      (c) => lines.push(...framer.push(c)),
      () => notes.push('ended'),
      (n) => notes.push(n)
    );
    device.dispatchEvent(new Event('gattserverdisconnected'));
    await new Promise((r) => setTimeout(r, 0));
    await new Promise((r) => setTimeout(r, 0));
    expect(notes).toEqual([
      'Connection dropped; reconnecting (try 1 of 3)…',
      'Connection dropped; reconnecting (try 2 of 3)…',
      null,
    ]);
    char.send(new TextEncoder().encode('1,2\n'));
    expect(lines).toEqual(['1,2']);
  });

  it('gives up after three tries, with a reason', async () => {
    const { bt, device } = fakeBluetooth({ failConnects: 99 });
    let ended: Error | undefined;
    await bleTransport(bt, instant).open(
      () => {},
      (e) => (ended = e)
    );
    device.dispatchEvent(new Event('gattserverdisconnected'));
    for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, 0));
    expect(ended?.message).toMatch(/out of range/);
  });

  it('explains Bluetooth being off, a cancelled chooser and a refused permission', async () => {
    await expect(
      bleTransport(fakeBluetooth({ available: false }).bt).open(
        () => {},
        () => {}
      )
    ).rejects.toThrow(/Bluetooth is off/);
    expect(bleError(new DOMException('x', 'NotFoundError')).message).toBe('No device chosen.');
    expect(bleError(new DOMException('x', 'NotAllowedError')).message).toMatch(/permission/);
  });

  it('stops notifications and disconnects on close, without reconnecting', async () => {
    const { bt, char, log, gatt } = fakeBluetooth();
    const t = bleTransport(bt, instant);
    await t.open(
      () => {},
      () => {}
    );
    await t.close();
    expect(char.notifying).toBe(false);
    expect(gatt.connected).toBe(false);
    expect(log.filter((l) => l === 'connect')).toHaveLength(1);
  });
});

describe('measured sample rate (issue #104)', () => {
  it('counts readings per second of device time over the last window', () => {
    expect(measuredRate([])).toBeNull();
    expect(measuredRate([5])).toBeNull();
    expect(measuredRate([0, 1, 2, 3, 4])).toBe(1);
    expect(measuredRate([0, 0.5, 1, 1.5, 2])).toBe(2);
    expect(measuredRate([0, 100, 100.5, 101], 10)).toBe(2);
  });
});

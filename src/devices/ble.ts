/**
 * Bluetooth LE with Web Bluetooth (issue #104, ADR 0032): pair a device from
 * the browser's own chooser and subscribe to its readings, with no Wi-Fi
 * setup. Chrome and Edge, desktop and Android; not Safari or Firefox.
 *
 * GATT profile (docs/devices/README.md):
 * - service `GSSK_SERVICE`;
 * - characteristic `GSSK_READINGS` (notify): the line protocol as UTF-8, a
 *   line split over as many notifications as the MTU needs (20 bytes each
 *   at the default MTU); the studio reassembles them;
 * - characteristic `GSSK_INFO` (read, optional): JSON
 *   `{"firmware":"1.0.0","hash":"…","rate":1}`.
 */
import type { Transport } from './transport.ts';

export const GSSK_SERVICE = 'a7f3e2c0-5b1d-4c8e-9f2a-6d0b3e1c4a50';
export const GSSK_READINGS = 'a7f3e2c1-5b1d-4c8e-9f2a-6d0b3e1c4a50';
export const GSSK_INFO = 'a7f3e2c2-5b1d-4c8e-9f2a-6d0b3e1c4a50';

/** Attempts and waits before a dropped connection is given up. */
export const RECONNECT_DELAYS_MS = [1000, 2000, 4000] as const;

/** The parts of Web Bluetooth used here, so a fake can test it. */
export interface CharacteristicLike extends EventTarget {
  readonly value?: DataView | null;
  startNotifications(): Promise<unknown>;
  stopNotifications?(): Promise<unknown>;
  readValue?(): Promise<DataView>;
}
export interface ServiceLike {
  getCharacteristic(uuid: string): Promise<CharacteristicLike>;
}
export interface GattServerLike {
  readonly connected: boolean;
  connect(): Promise<GattServerLike>;
  disconnect(): void;
  getPrimaryService(uuid: string): Promise<ServiceLike>;
}
export interface BluetoothDeviceLike extends EventTarget {
  readonly name?: string;
  readonly gatt?: GattServerLike;
}
export interface BluetoothLike {
  getAvailability?(): Promise<boolean>;
  requestDevice(options: {
    filters: { services: string[] }[];
    optionalServices?: string[];
  }): Promise<BluetoothDeviceLike>;
}

export function webBluetooth(): BluetoothLike | null {
  const n = (globalThis as { navigator?: { bluetooth?: BluetoothLike } }).navigator;
  return n?.bluetooth ?? null;
}

export const BLE_UNSUPPORTED =
  'Bluetooth needs Chrome or Edge (Web Bluetooth), on a computer or Android. In this browser, import the SD card’s CSV instead.';

export function bleError(err: unknown): Error {
  const name = err instanceof DOMException || err instanceof Error ? err.name : '';
  if (name === 'NotFoundError') return new Error('No device chosen.');
  if (name === 'SecurityError' || name === 'NotAllowedError')
    return new Error('The browser did not allow Bluetooth. Check the site’s Bluetooth permission.');
  if (name === 'NetworkError')
    return new Error('Could not reach the device. Is it on and close by?');
  return err instanceof Error ? err : new Error(String(err));
}

export interface Waiter {
  wait(ms: number): Promise<void>;
}
const realWaiter: Waiter = { wait: (ms) => new Promise((r) => setTimeout(r, ms)) };

export function bleTransport(bt: BluetoothLike, waiter: Waiter = realWaiter): Transport {
  let device: BluetoothDeviceLike | null = null;
  let readings: CharacteristicLike | null = null;
  let closing = false;
  let onValue: ((e: Event) => void) | null = null;
  let onDrop: (() => void) | null = null;

  async function subscribe(chunk: (c: Uint8Array) => void): Promise<void> {
    const server = await device!.gatt!.connect();
    const service = await server.getPrimaryService(GSSK_SERVICE);
    readings = await service.getCharacteristic(GSSK_READINGS);
    onValue = (e) => {
      const v = (e.target as CharacteristicLike).value;
      if (v) chunk(new Uint8Array(v.buffer, v.byteOffset, v.byteLength));
    };
    readings.addEventListener('characteristicvaluechanged', onValue);
    await readings.startNotifications();
  }

  return {
    kind: 'Bluetooth',
    async open(
      onChunk: (c: Uint8Array | string) => void,
      onEnd: (error?: Error) => void,
      onNote?: (note: string | null) => void
    ) {
      try {
        if (bt.getAvailability && !(await bt.getAvailability()))
          throw new Error('Bluetooth is off or this computer has none. Turn it on and try again.');
        device = await bt.requestDevice({ filters: [{ services: [GSSK_SERVICE] }] });
        if (!device.gatt) throw new Error('That device has no GATT server.');
        await subscribe(onChunk);
      } catch (err) {
        throw bleError(err);
      }
      onDrop = () => {
        if (closing) return;
        if (readings && onValue)
          readings.removeEventListener('characteristicvaluechanged', onValue);
        void (async () => {
          for (const [i, ms] of RECONNECT_DELAYS_MS.entries()) {
            onNote?.(
              `Connection dropped; reconnecting (try ${i + 1} of ${RECONNECT_DELAYS_MS.length})…`
            );
            await waiter.wait(ms);
            if (closing) return;
            try {
              await subscribe(onChunk);
              onNote?.(null);
              return;
            } catch {
              // Try again after the next wait.
            }
          }
          onEnd(new Error('The device went out of range or switched off.'));
        })();
      };
      device.addEventListener('gattserverdisconnected', onDrop);
    },
    async close() {
      closing = true;
      if (readings && onValue) readings.removeEventListener('characteristicvaluechanged', onValue);
      await readings?.stopNotifications?.().catch(() => undefined);
      if (device && onDrop) device.removeEventListener('gattserverdisconnected', onDrop);
      if (device?.gatt?.connected) device.gatt.disconnect();
      device = null;
      readings = null;
    },
  };
}

/** Split a line into notifications of at most `mtu − 3` bytes, as firmware sends it. */
export function chunkForMtu(line: string, mtu = 23): Uint8Array[] {
  const bytes = new TextEncoder().encode(line);
  const size = Math.max(1, mtu - 3);
  const out: Uint8Array[] = [];
  for (let i = 0; i < bytes.length; i += size) out.push(bytes.slice(i, i + size));
  return out;
}

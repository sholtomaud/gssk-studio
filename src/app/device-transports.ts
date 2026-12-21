/**
 * The ways a device can connect, as the Devices page offers them (issue
 * #103). Each puts its own controls (a button, a baud rate, a host name) into
 * a device's card and returns the transport when clicked. A transport this
 * browser lacks says so in words instead (USB and Bluetooth need Chrome or
 * Edge); the SD card import works everywhere.
 */
import type { DeviceRecord } from '../devices/record.ts';
import { simulatedTransport, type Transport } from '../devices/transport.ts';
import {
  BAUD_RATES,
  DEFAULT_BAUD,
  SERIAL_UNSUPPORTED,
  serialTransport,
  webSerial,
} from '../devices/serial.ts';
import { BLE_UNSUPPORTED, bleTransport, webBluetooth } from '../devices/ble.ts';
import { deviceSocketUrl, socketTransport, type SocketLike } from '../devices/websocket.ts';
import { el } from './ui.ts';

export interface TransportOption {
  kind: string;
  /** Whether this browser has the API. */
  supported(): boolean;
  /** Said when it is not supported. */
  unsupported: string;
  /**
   * Put the controls in `row`; `connect` is called with the transport on a
   * click, `refuse` with what is wrong instead.
   */
  build(
    device: DeviceRecord,
    row: HTMLElement,
    connect: (t: Transport) => void,
    refuse: (why: string) => void
  ): void;
}

/** A stable seed per device, so the same device always simulates the same stream (NFR-DET-001). */
function seedOf(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const TRANSPORTS: TransportOption[] = [
  {
    kind: 'Simulated',
    supported: () => true,
    unsupported: '',
    build(device, row, connect) {
      const b = el('button', { type: 'button', text: 'Simulate a stream' });
      b.onclick = () => connect(simulatedTransport(seedOf(device.id)));
      row.append(b);
    },
  },
  {
    kind: 'USB',
    supported: () => webSerial() !== null,
    unsupported: SERIAL_UNSUPPORTED,
    build(_device, row, connect) {
      const baud = el('select', { class: 'baud', 'aria-label': 'Baud rate' });
      for (const r of BAUD_RATES)
        baud.append(el('option', { value: String(r), text: `${r} baud` }));
      baud.value = String(DEFAULT_BAUD);
      const b = el('button', { type: 'button', text: 'Connect over USB…' });
      b.onclick = () => {
        const serial = webSerial();
        if (serial) connect(serialTransport(serial, Number(baud.value)));
      };
      row.append(baud, b);
    },
  },
  {
    kind: 'Bluetooth',
    supported: () => webBluetooth() !== null,
    unsupported: BLE_UNSUPPORTED,
    build(_device, row, connect) {
      const b = el('button', { type: 'button', text: 'Pair over Bluetooth…' });
      b.onclick = () => {
        const bt = webBluetooth();
        if (bt) connect(bleTransport(bt));
      };
      row.append(b);
    },
  },
  {
    kind: 'Wi-Fi',
    supported: () => typeof WebSocket !== 'undefined',
    unsupported: '',
    build(device, row, connect, refuse) {
      const key = `device.host.${device.id}`;
      const host = el('input', {
        class: 'host',
        'aria-label': 'Device address on your network',
        placeholder: 'gauge.local',
        value: localStorage.getItem(key) ?? '',
      });
      const b = el('button', { type: 'button', text: 'Connect over Wi-Fi' });
      b.onclick = () => {
        let url: string;
        try {
          url = deviceSocketUrl(host.value);
        } catch (err) {
          return refuse(err instanceof Error ? err.message : String(err));
        }
        localStorage.setItem(key, host.value.trim());
        connect(socketTransport(url, (u) => new WebSocket(u) as unknown as SocketLike));
      };
      row.append(host, b);
    },
  },
];

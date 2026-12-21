/**
 * The ways a device can connect, as the Devices page offers them (issue
 * #103). Each puts its own controls (a button, a baud rate, a host name) into
 * a device's card and returns the transport when clicked. A transport this
 * browser lacks says so in words instead (USB and Bluetooth need Chrome or
 * Edge); the SD card import works everywhere.
 */
import type { DeviceRecord } from '../devices/record.ts';
import { simulatedTransport, type Transport } from '../devices/transport.ts';
import { el } from './ui.ts';

export interface TransportOption {
  kind: string;
  /** Whether this browser has the API. */
  supported(): boolean;
  /** Said when it is not supported. */
  unsupported: string;
  /** Put the controls in `row`; `connect` is called with the transport on a click. */
  build(device: DeviceRecord, row: HTMLElement, connect: (t: Transport) => void): void;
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
];

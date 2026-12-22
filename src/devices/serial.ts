/**
 * USB with Web Serial (issue #106): read the lines a device prints over its
 * USB serial port, for setup, debugging and bench checks. Chrome and Edge on
 * desktop only. `requestPort` shows the browser's own port chooser, so it must
 * run from a click (NFR-PRIV-003). No network, so no CSP change.
 */
import type { Transport } from './transport.ts';

/** Baud rates offered; the reference sketch uses 115200. */
export const BAUD_RATES = [9600, 19200, 38400, 57600, 115200, 230400, 460800, 921600] as const;
export const DEFAULT_BAUD = 115200;

/** The parts of Web Serial used here, so a fake can test it. */
export interface SerialReader {
  read(): Promise<{ value?: Uint8Array; done: boolean }>;
  cancel(): Promise<void>;
  releaseLock(): void;
}
export interface SerialPortLike {
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  readonly readable: { getReader(): SerialReader } | null;
}
export interface SerialLike {
  requestPort(options?: object): Promise<SerialPortLike>;
}

/** Web Serial, where this browser has it. */
export function webSerial(): SerialLike | null {
  const n = (globalThis as { navigator?: { serial?: SerialLike } }).navigator;
  return n?.serial ?? null;
}

export const SERIAL_UNSUPPORTED =
  'USB needs Chrome or Edge on a computer (Web Serial). In this browser, import the SD card’s CSV instead.';

/** What a failed connection means to a person. */
export function serialError(err: unknown): Error {
  const name = err instanceof DOMException || err instanceof Error ? err.name : '';
  if (name === 'NotFoundError') return new Error('No port chosen.');
  if (name === 'SecurityError')
    return new Error('The browser did not allow access to serial ports.');
  if (name === 'InvalidStateError')
    return new Error('That port is already open, perhaps in another tab or the Arduino IDE.');
  if (name === 'NetworkError')
    return new Error('Could not open the port. Is the device plugged in?');
  return err instanceof Error ? err : new Error(String(err));
}

export function serialTransport(serial: SerialLike, baudRate: number): Transport {
  let port: SerialPortLike | null = null;
  let reader: SerialReader | null = null;
  let closing = false;
  return {
    kind: 'USB',
    async open(onChunk, onEnd) {
      try {
        port = await serial.requestPort();
        await port.open({ baudRate });
      } catch (err) {
        throw serialError(err);
      }
      const r = port.readable?.getReader();
      if (!r) throw new Error('The port cannot be read.');
      reader = r;
      void (async () => {
        try {
          for (;;) {
            const { value, done } = await r.read();
            if (done) break;
            if (value) onChunk(value);
          }
          onEnd();
        } catch (err) {
          // A device unplugged mid-read rejects here; a close we asked for does not count.
          onEnd(
            closing
              ? undefined
              : new Error(`The device stopped answering: ${serialError(err).message}`)
          );
        } finally {
          r.releaseLock();
        }
      })();
    },
    async close() {
      closing = true;
      await reader?.cancel().catch(() => undefined);
      await port?.close().catch(() => undefined);
      reader = null;
      port = null;
    },
  };
}

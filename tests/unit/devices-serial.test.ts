/** USB with Web Serial (issue #106): line framing over a fake port. */
import { describe, expect, it } from 'vitest';
import { createLineFramer, parseLine } from '../../src/devices/protocol.ts';
import {
  serialError,
  serialTransport,
  type SerialLike,
  type SerialPortLike,
} from '../../src/devices/serial.ts';

function fakeSerial(chunks: string[], opts: { fail?: Error; unplug?: boolean } = {}) {
  const enc = new TextEncoder();
  const state = { baud: 0, closed: false, cancelled: false };
  const queue = chunks.map((c) => enc.encode(c));
  const port: SerialPortLike = {
    async open(o) {
      state.baud = o.baudRate;
    },
    async close() {
      state.closed = true;
    },
    readable: {
      getReader: () => ({
        async read() {
          const value = queue.shift();
          if (value) return { value, done: false };
          if (opts.unplug) throw new DOMException('lost', 'NetworkError');
          return { done: true };
        },
        async cancel() {
          state.cancelled = true;
        },
        releaseLock() {},
      }),
    },
  };
  const serial: SerialLike = {
    async requestPort() {
      if (opts.fail) throw opts.fail;
      return port;
    },
  };
  return { serial, state };
}

const run = async (serial: SerialLike) => {
  const framer = createLineFramer();
  const lines: string[] = [];
  const ended = new Promise<Error | undefined>((resolve) => {
    void serialTransport(serial, 115200).open(
      (c) => lines.push(...framer.push(c)),
      (e) => resolve(e)
    );
  });
  const err = await ended;
  return { lines: [...lines, ...framer.flush()], err };
};

describe('Web Serial transport (issue #106)', () => {
  it('opens at the chosen baud rate and frames lines split across reads', async () => {
    const { serial, state } = fakeSerial([
      '# gssk-device\r\nt,value,unit\r\n0.0',
      '00,231.5,mm\r\n1.000,23',
      '0.9,mm\r\n',
    ]);
    const { lines, err } = await run(serial);
    expect(state.baud).toBe(115200);
    expect(err).toBeUndefined();
    expect(lines).toEqual(['# gssk-device', 't,value,unit', '0.000,231.5,mm', '1.000,230.9,mm']);
    expect(lines.map(parseLine).filter((p) => p?.ok)).toHaveLength(2);
  });

  it('says so when the device is unplugged mid-stream', async () => {
    const { serial } = fakeSerial(['1,2\n'], { unplug: true });
    const { lines, err } = await run(serial);
    expect(lines).toEqual(['1,2']);
    expect(err?.message).toMatch(/stopped answering.*plugged in/);
  });

  it('explains a cancelled chooser and a busy port in words', async () => {
    const t = serialTransport(
      fakeSerial([], { fail: new DOMException('x', 'NotFoundError') }).serial,
      9600
    );
    await expect(
      t.open(
        () => {},
        () => {}
      )
    ).rejects.toThrow('No port chosen.');
    expect(serialError(new DOMException('x', 'InvalidStateError')).message).toMatch(/already open/);
    expect(serialError(new DOMException('x', 'SecurityError')).message).toMatch(/did not allow/);
    expect(serialError(new Error('odd')).message).toBe('odd');
  });

  it('cancels the read and closes the port on close', async () => {
    const { serial, state } = fakeSerial(['1,2\n']);
    const t = serialTransport(serial, 9600);
    await t.open(
      () => {},
      () => {}
    );
    await t.close();
    expect(state).toMatchObject({ cancelled: true, closed: true, baud: 9600 });
  });
});

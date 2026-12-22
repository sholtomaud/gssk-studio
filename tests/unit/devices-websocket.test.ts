/** Wi-Fi with a WebSocket on the local network (issue #105). */
import { describe, expect, it } from 'vitest';
import { createLineFramer } from '../../src/devices/protocol.ts';
import {
  DEVICE_ORIGINS,
  deviceSocketUrl,
  socketHelp,
  socketTransport,
  type SocketLike,
} from '../../src/devices/websocket.ts';

describe('device addresses (issue #105)', () => {
  it('reaches .local names, on port 81 unless one is given, and localhost', () => {
    expect(deviceSocketUrl('gauge.local')).toBe('ws://gauge.local:81/');
    expect(deviceSocketUrl(' Gauge.local:8080 ')).toBe('ws://gauge.local:8080/');
    expect(deviceSocketUrl('ws://tank-2.lab.local/readings')).toBe(
      'ws://tank-2.lab.local:81/readings'
    );
    expect(deviceSocketUrl('localhost:9001')).toBe('ws://localhost:9001/');
    expect(deviceSocketUrl('127.0.0.1:9001/mqtt')).toBe('ws://127.0.0.1:9001/mqtt');
  });

  it('refuses anything else before trying, in words', () => {
    expect(() => deviceSocketUrl('')).toThrow(/gauge\.local/);
    expect(() => deviceSocketUrl('example.com')).toThrow(/Only names ending in \.local/);
    expect(() => deviceSocketUrl('192.168.1.20')).toThrow(/Only names ending in \.local/);
    expect(() => deviceSocketUrl('gauge.local.evil.com')).toThrow(/Only names/);
    expect(() => deviceSocketUrl('wss://gauge.local')).toThrow(/ws:\/\//);
    expect(() => deviceSocketUrl('http://gauge.local')).toThrow(/ws:\/\//);
    expect(() => deviceSocketUrl('ws://u:p@gauge.local')).toThrow(/user name/);
    expect(() => deviceSocketUrl('gauge .local')).toThrow(/not a device address|Only names/);
  });

  it('lists only .local sockets for the CSP', () => {
    expect(DEVICE_ORIGINS).toEqual(['ws://*.local:*']);
  });
});

function fakeSocket() {
  const made: string[] = [];
  let s!: SocketLike & { closed: boolean };
  const make = (url: string) => {
    made.push(url);
    s = {
      binaryType: 'blob',
      onopen: null,
      onmessage: null,
      onerror: null,
      onclose: null,
      closed: false,
      close() {
        this.closed = true;
        this.onclose?.({ code: 1000, wasClean: true });
      },
    };
    return s;
  };
  return {
    make,
    made,
    get socket() {
      return s;
    },
  };
}

describe('WebSocket transport (issue #105)', () => {
  it('streams text and binary messages into lines', async () => {
    const f = fakeSocket();
    const framer = createLineFramer();
    const lines: string[] = [];
    let ended: string | undefined = 'no';
    const t = socketTransport('ws://gauge.local:81/', f.make, async () => 'granted');
    const opening = t.open(
      (c) => lines.push(...framer.push(c)),
      (e) => (ended = e?.message)
    );
    await Promise.resolve();
    await Promise.resolve();
    f.socket.onopen?.({});
    await opening;
    expect(f.socket.binaryType).toBe('arraybuffer');
    f.socket.onmessage?.({ data: '0,400,mm\n1,390,mm\n' });
    f.socket.onmessage?.({ data: '{"t":2,"value":380}' });
    f.socket.onmessage?.({ data: new TextEncoder().encode('3,37').buffer });
    f.socket.onmessage?.({ data: new TextEncoder().encode('0,mm\n').buffer });
    expect(lines).toEqual(['0,400,mm', '1,390,mm', '{"t":2,"value":380}', '3,370,mm']);
    f.socket.onclose?.({ code: 1006, wasClean: false });
    expect(ended).toBe('gauge.local:81 closed the connection.');
  });

  it('fails with what to check when the device cannot be reached', async () => {
    const f = fakeSocket();
    const opening = socketTransport('ws://gauge.local:81/', f.make, async () => 'prompt').open(
      () => {},
      () => {}
    );
    await Promise.resolve();
    await Promise.resolve();
    f.socket.onclose?.({ code: 1006, wasClean: false });
    await expect(opening).rejects.toThrow(/Could not connect to gauge\.local:81.*same Wi-Fi/);
  });

  it('does not connect when local network access is denied, and says how to allow it', async () => {
    const f = fakeSocket();
    await expect(
      socketTransport('ws://gauge.local:81/', f.make, async () => 'denied').open(
        () => {},
        () => {}
      )
    ).rejects.toThrow(/Local network access to Allow/);
    expect(f.made).toEqual([]);
    expect(socketHelp('ws://gauge.local:81/', 'denied')).toMatch(/blocks this site/);
  });

  it('ends quietly when closed by hand', async () => {
    const f = fakeSocket();
    let ended: Error | undefined | 'no' = 'no';
    const t = socketTransport('ws://gauge.local:81/', f.make, async () => null);
    const opening = t.open(
      () => {},
      (e) => (ended = e)
    );
    await Promise.resolve();
    await Promise.resolve();
    f.socket.onopen?.({});
    await opening;
    await t.close();
    expect(f.socket.closed).toBe(true);
    expect(ended).toBeUndefined();
  });
});

/**
 * Wi-Fi with a WebSocket to the device on the local network (issue #105,
 * ADR 0033): for long logging runs from one or several ESP32s on the home or
 * school Wi-Fi. The device announces `<name>.local` by mDNS and serves the
 * line protocol on a WebSocket. From the HTTPS studio, Chrome lets a page open
 * `ws://` to a `.local` name or localhost after the person allows local
 * network access (Local Network Access), from a click.
 *
 * Only `.local` names and localhost are reached: the CSP's connect-src lists
 * `ws://*.local:*` (DEVICE_ORIGINS) beside localhost, and `deviceSocketUrl`
 * refuses anything else before a connection is tried.
 */
import type { Transport } from './transport.ts';

/** Origins device sockets may reach, added to the CSP's connect-src at build time (ADR 0033). */
export const DEVICE_ORIGINS = ['ws://*.local:*'] as const;

/** The port the reference sketch serves its WebSocket on. */
export const DEFAULT_WS_PORT = 81;

const LOCAL = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+local$/i;

/**
 * A device's WebSocket URL from what a person typed: `gauge.local`,
 * `gauge.local:81`, `ws://gauge.local:81/readings` or `localhost:9001` (a
 * bridge such as Mosquitto). Throws, in words, for anything that is not a
 * `.local` name or localhost.
 */
export function deviceSocketUrl(input: string): string {
  const s = input.trim();
  if (!s) throw new Error('Type the device’s name on your network, such as gauge.local.');
  let u: URL;
  try {
    u = new URL(/^[a-z]+:\/\//i.test(s) ? s : `ws://${s}`);
  } catch {
    throw new Error(`“${s}” is not a device address. Use a name such as gauge.local.`);
  }
  if (u.protocol !== 'ws:')
    throw new Error('Devices on your network are reached with ws://, such as ws://gauge.local:81.');
  const host = u.hostname.toLowerCase();
  const local = LOCAL.test(host);
  if (!local && host !== 'localhost' && host !== '127.0.0.1')
    throw new Error(
      `Only names ending in .local (announced by the device) and localhost can be reached; “${host}” is neither.`
    );
  if (!u.port && local) u.port = String(DEFAULT_WS_PORT);
  if (u.username || u.password || u.search || u.hash)
    throw new Error('A device address has no user name, query or #fragment.');
  return u.href;
}

/** The parts of WebSocket used here, so a fake can test it. */
export interface SocketLike {
  binaryType: string;
  onopen: ((e: unknown) => void) | null;
  onmessage: ((e: { data: unknown }) => void) | null;
  onerror: ((e: unknown) => void) | null;
  onclose: ((e: { code: number; wasClean: boolean }) => void) | null;
  close(): void;
}
export type SocketFactory = (url: string) => SocketLike;

/** What to say when a connection could not be made, or was refused. */
export function socketHelp(url: string, permission: string | null): string {
  const host = new URL(url).host;
  if (permission === 'denied')
    return `This browser blocks this site from your local network, so ${host} cannot be reached. To allow it, open the site settings (the icon left of the address), set Local network access to Allow, and try again.`;
  return `Could not connect to ${host}. Check the device is on and on the same Wi-Fi. If the browser asked to allow access to your local network, choose Allow; if it was blocked, set Local network access to Allow in the site settings (the icon left of the address).`;
}

/** The browser's local-network permission, where it can say: 'granted', 'denied', 'prompt' or null. */
export async function localNetworkPermission(): Promise<string | null> {
  const p = (
    globalThis as {
      navigator?: { permissions?: { query(d: { name: string }): Promise<{ state: string }> } };
    }
  ).navigator?.permissions;
  if (!p) return null;
  for (const name of ['local-network-access', 'local-network']) {
    try {
      return (await p.query({ name })).state;
    } catch {
      // Not a permission this browser knows by that name.
    }
  }
  return null;
}

export function socketTransport(
  url: string,
  make: SocketFactory,
  permission: () => Promise<string | null> = localNetworkPermission
): Transport {
  let socket: SocketLike | null = null;
  let closing = false;
  return {
    kind: 'Wi-Fi',
    async open(onChunk, onEnd) {
      const state = await permission();
      if (state === 'denied') throw new Error(socketHelp(url, state));
      await new Promise<void>((resolve, reject) => {
        let opened = false;
        const s = make(url);
        socket = s;
        s.binaryType = 'arraybuffer';
        s.onopen = () => {
          opened = true;
          resolve();
        };
        s.onmessage = (e) => {
          // One message may hold several lines, or part of one; a line without its newline ends at the message.
          if (typeof e.data === 'string') onChunk(e.data.endsWith('\n') ? e.data : `${e.data}\n`);
          else if (e.data instanceof ArrayBuffer) onChunk(new Uint8Array(e.data));
        };
        s.onerror = () => undefined;
        s.onclose = () => {
          socket = null;
          if (!opened) reject(new Error(socketHelp(url, state)));
          else if (closing) onEnd();
          else onEnd(new Error(`${new URL(url).host} closed the connection.`));
        };
      });
    },
    async close() {
      closing = true;
      socket?.close();
    },
  };
}

/**
 * Live device streams (issue #103): a transport's chunks become lines, lines
 * become readings through the device's measurement method, readings are kept
 * in IndexedDB at once and appended to the backup folder in chunks
 * (`data/<device>/<yyyy-mm-dd>.csv`, FR-LIB-003). Nothing connects without a
 * click and the browser's own permission (NFR-PRIV-003).
 */
import { createLineFramer, toReadings, type Reading } from '../devices/protocol.ts';
import { measuredRate } from '../devices/rate.ts';
import { appendReadings, type StreamDir } from '../devices/stream-files.ts';
import type { DeviceRecord } from '../devices/record.ts';
import type { Transport } from '../devices/transport.ts';
import { addReadings } from '../store/devices.ts';
import { backupFolder } from './backup-state.ts';

/** How often readings waiting for the folder are appended to it. */
export const FILE_EVERY_MS = 3000;

export interface LiveStatus {
  device: string;
  kind: string;
  state: 'connecting' | 'live' | 'ended' | 'failed';
  received: number;
  /** Lines that were not the protocol. */
  errors: number;
  last: Reading | null;
  /** Readings appended to the backup folder this session. */
  filed: number;
  /** Why the folder has not been written, if it has not. */
  folderNote: string | null;
  error: string | null;
  /** A passing state from the transport: "Reconnecting…". */
  note: string | null;
  /** Readings per second actually arriving, by the device's own clock. */
  rateHz: number | null;
}

interface Live {
  device: DeviceRecord;
  transport: Transport;
  status: LiveStatus;
  pending: Reading[];
}

const live = new Map<string, Live>();
const listeners = new Set<(s: LiveStatus) => void>();
let timer: ReturnType<typeof setInterval> | null = null;

export function onLiveChange(fn: (s: LiveStatus) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function liveStatus(device: string): LiveStatus | null {
  return live.get(device)?.status ?? null;
}

function set(l: Live, patch: Partial<LiveStatus>): void {
  l.status = { ...l.status, ...patch };
  for (const fn of listeners) fn(l.status);
}

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

let filing: Promise<void> = Promise.resolve();

/**
 * Append what is waiting to the backup folder. Readings stay queued if it
 * cannot. Runs one at a time: two appends to one file at once would both
 * extend it from the same end.
 */
export function fileReadings(): Promise<void> {
  filing = filing.then(fileNow, fileNow);
  return filing;
}

async function fileNow(): Promise<void> {
  const waiting = [...live.values()].filter((l) => l.pending.length);
  if (!waiting.length) return;
  let dir: StreamDir | null = null;
  try {
    dir = (await backupFolder()) as unknown as StreamDir | null;
  } catch {
    dir = null;
  }
  for (const l of waiting) {
    if (!dir) {
      set(l, { folderNote: 'No backup folder: readings are kept in this browser only.' });
      continue;
    }
    const chunk = l.pending.splice(0);
    try {
      await appendReadings(dir, l.device, chunk);
      set(l, { filed: l.status.filed + chunk.length, folderNote: null });
    } catch (err) {
      l.pending.unshift(...chunk);
      set(l, { folderNote: `Could not write to the backup folder: ${message(err)}` });
    }
  }
}

function tick(): void {
  timer ??= setInterval(() => void fileReadings(), FILE_EVERY_MS);
}

/** Connect a device over a transport. Call from a click. */
export async function connect(device: DeviceRecord, transport: Transport): Promise<void> {
  await disconnect(device.id);
  const l: Live = {
    device,
    transport,
    pending: [],
    status: {
      device: device.id,
      kind: transport.kind,
      state: 'connecting',
      received: 0,
      errors: 0,
      last: null,
      filed: 0,
      folderNote: null,
      error: null,
      note: null,
      rateHz: null,
    },
  };
  live.set(device.id, l);
  set(l, {});
  const framer = createLineFramer();
  let recentT: number[] = [];
  let chain = Promise.resolve();
  const take = (lines: string[]) => {
    if (!lines.length) return;
    const { readings, errors } = toReadings(device, lines, new Date());
    l.pending.push(...readings);
    recentT = [...recentT, ...readings.map((r) => r.t)].slice(-200);
    set(l, {
      rateHz: measuredRate(recentT),
      received: l.status.received + readings.length,
      errors: l.status.errors + errors.length,
      last: readings.at(-1) ?? l.status.last,
    });
    chain = chain.then(() => addReadings(device.id, readings)).catch(() => undefined);
  };
  try {
    await transport.open(
      (chunk) => take(framer.push(chunk)),
      (err) => {
        take(framer.flush());
        set(l, err ? { state: 'failed', error: message(err) } : { state: 'ended' });
        void chain.then(fileReadings);
      },
      (note) => set(l, { note })
    );
  } catch (err) {
    set(l, { state: 'failed', error: message(err) });
    throw err;
  }
  set(l, { state: 'live' });
  tick();
  addEventListener('pagehide', () => void fileReadings(), { once: true });
}

/** Stop a device's stream and file what is waiting. */
export async function disconnect(device: string): Promise<void> {
  const l = live.get(device);
  if (!l) return;
  await l.transport.close().catch(() => undefined);
  await fileReadings();
  if (l.status.state === 'live' || l.status.state === 'connecting') set(l, { state: 'ended' });
}

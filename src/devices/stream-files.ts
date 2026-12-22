/**
 * A device's readings in the backup folder (issue #103, FR-LIB-003): one CSV
 * per device per UTC day, appended in chunks, so a long logging run never
 * rewrites what is already on disk:
 *
 *   data/<slug>-<device id>/<yyyy-mm-dd>.csv
 *
 * with the columns `time,t,reading,value,unit`. An SD card's file uses the same
 * layout (or just the line protocol's `t,value,unit`), so it is imported the
 * same way, in every browser, with no network.
 */
import { deviceDirName, transformReading, type DeviceRecord } from './record.ts';
import type { Reading } from './protocol.ts';

export const DATA_DIR = 'data';
export const STREAM_HEADER = 'time,t,reading,value,unit';

export interface StreamWritable {
  seek(position: number): Promise<void>;
  write(data: string): Promise<void>;
  close(): Promise<void>;
  abort?(): Promise<void>;
}

export interface StreamFile {
  readonly kind: 'file';
  readonly name: string;
  getFile(): Promise<{ text(): Promise<string>; readonly size: number }>;
  createWritable(options?: { keepExistingData?: boolean }): Promise<StreamWritable>;
}

/** The File System Access calls the stream uses, so a fake folder can test it. */
export interface StreamDir {
  readonly kind: 'directory';
  readonly name: string;
  getDirectoryHandle(name: string, options?: { create?: boolean }): Promise<StreamDir>;
  getFileHandle(name: string, options?: { create?: boolean }): Promise<StreamFile>;
  entries(): AsyncIterable<[string, StreamDir | StreamFile]>;
}

/** The day's file for a reading taken at `time` (ISO 8601): its UTC date. */
export function dayFileName(time: string): string {
  return `${time.slice(0, 10)}.csv`;
}

const cell = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

function rows(readings: readonly Reading[]): string {
  return readings.map((r) => `${r.time},${r.t},${r.reading},${r.value},${cell(r.unit)}\n`).join('');
}

/** Readings as a whole CSV file, heading included. */
export function streamCsv(readings: readonly Reading[]): string {
  return `${STREAM_HEADER}\n${rows(readings)}`;
}

/**
 * Append readings to their days' files under `root/data/<device>/`. A new file
 * gets the heading; an existing one is extended at its end, never rewritten.
 * `createWritable` swaps the file in on `close()`, so a crash loses at most
 * this chunk, never what was there.
 */
export async function appendReadings(
  root: StreamDir,
  device: DeviceRecord,
  readings: readonly Reading[]
): Promise<string[]> {
  if (!readings.length) return [];
  const byDay = new Map<string, Reading[]>();
  for (const r of readings) {
    const name = dayFileName(r.time);
    byDay.set(name, [...(byDay.get(name) ?? []), r]);
  }
  const data = await root.getDirectoryHandle(DATA_DIR, { create: true });
  const dir = await data.getDirectoryHandle(deviceDirName(device), { create: true });
  for (const [name, day] of byDay) {
    const file = await dir.getFileHandle(name, { create: true });
    const size = (await file.getFile()).size;
    const w = await file.createWritable({ keepExistingData: size > 0 });
    try {
      if (size > 0) await w.seek(size);
      await w.write(size > 0 ? rows(day) : streamCsv(day));
    } catch (err) {
      await w.abort?.().catch(() => undefined);
      throw err;
    }
    await w.close();
  }
  return [...byDay.keys()];
}

/** Every reading the folder holds for a device, day by day; none when it has no folder. */
export async function readStream(root: StreamDir, device: DeviceRecord): Promise<Reading[]> {
  let dir: StreamDir;
  try {
    dir = await (await root.getDirectoryHandle(DATA_DIR)).getDirectoryHandle(deviceDirName(device));
  } catch {
    return [];
  }
  const files: [string, StreamFile][] = [];
  for await (const [name, h] of dir.entries())
    if (h.kind === 'file' && /^\d{4}-\d\d-\d\d\.csv$/.test(name)) files.push([name, h]);
  files.sort((a, b) => a[0].localeCompare(b[0]));
  const out: Reading[] = [];
  for (const [, h] of files) {
    const text = await (await h.getFile()).text();
    out.push(...parseStreamCsv(text, device, new Date(0)).readings);
  }
  return out;
}

const NUM = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;

/**
 * Readings from a CSV: the folder's own files or an SD card's. It needs a
 * heading with a `t` column and a `reading` or `value` column, the raw
 * reading, which goes through the device's measurement method (a `value`
 * column beside `reading` is re-derived, never trusted). A row without a
 * wall-clock `time` is stamped `start` plus its `t` since the first row.
 */
export function parseStreamCsv(
  text: string,
  device: DeviceRecord,
  start: Date
): { readings: Reading[]; errors: string[] } {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const at = lines.findIndex((l) => l.trim() && !l.trim().startsWith('#'));
  const heads = (lines[at] ?? '').split(',').map((h) => h.trim().toLowerCase());
  const col = (n: string) => heads.indexOf(n);
  const ti = col('t');
  const ri = col('reading') >= 0 ? col('reading') : col('value');
  const wi = col('time');
  if (ti < 0) throw new Error('The file needs a heading row with a “t” (time in seconds) column.');
  if (ri < 0) throw new Error('The file needs a “value” or “reading” column.');
  const readings: Reading[] = [];
  const errors: string[] = [];
  let t0: number | null = null;
  for (let i = at + 1; i < lines.length; i++) {
    const l = lines[i]!.trim();
    if (!l || l.startsWith('#')) continue;
    const cells = l.split(',').map((c) => c.trim());
    const ts = cells[ti] ?? '';
    const rs = cells[ri] ?? '';
    if (!NUM.test(ts)) {
      errors.push(`Row ${i + 1}: no time.`);
      continue;
    }
    if (!NUM.test(rs)) {
      errors.push(`Row ${i + 1}: no value.`);
      continue;
    }
    const t = Number(ts);
    const reading = Number(rs);
    t0 ??= t;
    const wall = wi >= 0 ? cells[wi] : undefined;
    const time =
      wall && !Number.isNaN(Date.parse(wall))
        ? wall
        : new Date(start.getTime() + (t - t0) * 1000).toISOString();
    readings.push({
      time,
      t,
      reading,
      value: transformReading(device.method, reading),
      unit: device.sensor.unit,
    });
  }
  return { readings, errors };
}

/**
 * The one line protocol every transport speaks (issue #103, ADR 0031), so one
 * firmware serves USB, Bluetooth, Wi-Fi and the SD card. One reading per line,
 * either `t,value[,unit]` or a JSON object `{"t":…,"value":…,"unit":…}`
 * (`v` for short). `t` is the device's own time in seconds; `value` is the
 * raw reading, before the measurement method's transform. Blank lines, lines
 * starting with `#` and a `t,…` heading row are skipped.
 */
import { transformReading, type DeviceRecord } from './record.ts';

export interface Line {
  t: number;
  value: number;
  unit?: string;
}

export type ParsedLine = { ok: true; line: Line } | { ok: false; error: string };

/** A reading as the studio keeps it: stamped, raw and transformed. */
export interface Reading {
  /** Wall-clock time it was received (or written on the card), ISO 8601 UTC. */
  time: string;
  /** The device's own time, seconds. */
  t: number;
  /** The raw reading the device sent. */
  reading: number;
  /** The measured value: the method's transform of the reading, in the sensor's unit. */
  value: number;
  unit: string;
}

const NUM = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;
const num = (s: string): number => (NUM.test(s) ? Number(s) : NaN);

function fromJson(text: string): ParsedLine {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Not valid JSON.' };
  }
  if (typeof raw !== 'object' || raw === null)
    return { ok: false, error: 'A JSON line must be an object.' };
  const o = raw as Record<string, unknown>;
  const t = o.t;
  const value = o.value ?? o.v;
  if (typeof t !== 'number' || !Number.isFinite(t))
    return { ok: false, error: 'No numeric time “t”.' };
  if (typeof value !== 'number' || !Number.isFinite(value))
    return { ok: false, error: 'No numeric value.' };
  const unit = typeof o.unit === 'string' && o.unit.trim() ? o.unit.trim() : undefined;
  return { ok: true, line: { t, value, ...(unit ? { unit } : {}) } };
}

/** One line of the protocol: a reading, an error, or null for a line to skip. */
export function parseLine(raw: string): ParsedLine | null {
  const s = raw.trim();
  if (!s || s.startsWith('#')) return null;
  if (s.startsWith('{')) return fromJson(s);
  const [ts = '', vs = '', us = ''] = s.split(',').map((x) => x.trim());
  if (/^t$/i.test(ts) || /^time$/i.test(ts)) return null;
  const t = num(ts);
  if (Number.isNaN(t)) return { ok: false, error: `“${ts}” is not a time in seconds.` };
  const value = num(vs);
  if (Number.isNaN(value)) return { ok: false, error: `“${vs}” is not a value.` };
  return { ok: true, line: { t, value, ...(us ? { unit: us } : {}) } };
}

export interface LineFramer {
  /** Add a chunk as it arrived (bytes or text); returns the lines it completed. */
  push(chunk: Uint8Array | string): string[];
  /** The last, unterminated line, at the end of a stream. */
  flush(): string[];
  /** Lines dropped for running past the length limit. */
  readonly dropped: number;
}

/**
 * Splits a transport's chunks into lines. A Bluetooth notification, a serial
 * read or a WebSocket message can end anywhere, even inside a UTF-8 character,
 * so chunks are decoded as one stream. A line longer than `maxLine` (a device
 * sending garbage at the wrong baud rate, say) is dropped, not kept growing.
 */
export function createLineFramer(maxLine = 1024): LineFramer {
  const decoder = new TextDecoder();
  let buf = '';
  let skipping = false;
  let dropped = 0;
  const take = (text: string): string[] => {
    const out: string[] = [];
    buf += text;
    let i: number;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).replace(/\r$/, '');
      buf = buf.slice(i + 1);
      if (skipping) skipping = false;
      else out.push(line);
    }
    if (buf.length > maxLine) {
      if (!skipping) dropped++;
      skipping = true;
      buf = '';
    }
    return out;
  };
  return {
    push(chunk) {
      return take(typeof chunk === 'string' ? chunk : decoder.decode(chunk, { stream: true }));
    },
    flush() {
      const rest = (buf + decoder.decode()).replace(/\r$/, '');
      buf = '';
      const wasSkipping = skipping;
      skipping = false;
      return rest && !wasSkipping ? [rest] : [];
    },
    get dropped() {
      return dropped;
    },
  };
}

/** Lines from a device as readings, stamped `at`, through its measurement method. */
export function toReadings(
  device: DeviceRecord,
  lines: readonly string[],
  at: Date
): { readings: Reading[]; errors: string[] } {
  const time = at.toISOString();
  const readings: Reading[] = [];
  const errors: string[] = [];
  for (const l of lines) {
    const p = parseLine(l);
    if (!p) continue;
    if (!p.ok) {
      errors.push(p.error);
      continue;
    }
    readings.push({
      time,
      t: p.line.t,
      reading: p.line.value,
      value: transformReading(device.method, p.line.value),
      unit: device.sensor.unit,
    });
  }
  return { readings, errors };
}

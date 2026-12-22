/**
 * The device record (issue #103, ADR 0045): what a stream of readings came
 * from, so every reading keeps its provenance (NFR-HON-001). A device is one
 * more kind of data source; the transports (USB, Bluetooth, Wi-Fi) and the SD
 * card all speak the same line protocol (`protocol.ts`).
 */
import { slugify } from '../store/backup-layout.ts';
import type { DeviceRef } from '../model/types.ts';

/** How a raw reading becomes the measured quantity: value = gain × reading + offset. */
export interface MeasurementMethod {
  name: string;
  /** What the device reports, before the transform: "mm", "counts". */
  rawUnit?: string;
  gain: number;
  offset: number;
  /** How and when the sensor was calibrated, in words. */
  calibration?: string;
}

export interface DeviceRecord {
  /** A UUID, made when the record is. */
  id: string;
  name: string;
  firmware: { version: string; hash?: string };
  sensor: { model: string; quantity: string; unit: string };
  method: MeasurementMethod;
  /** Readings per second the firmware is set to send. */
  sampleRateHz: number;
  createdAt: string;
}

export class DeviceFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DeviceFormatError';
  }
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): string | undefined =>
  typeof v === 'string' && v.trim() ? v.trim() : undefined;
const finite = (v: unknown): number | undefined =>
  typeof v === 'number' && Number.isFinite(v) ? v : undefined;

function need<T>(v: T | undefined, what: string): T {
  if (v === undefined) throw new DeviceFormatError(`A device needs ${what}.`);
  return v;
}

/** A device record checked field by field; throws `DeviceFormatError` naming what is missing. */
export function normaliseDevice(raw: unknown): DeviceRecord {
  if (!isObj(raw)) throw new DeviceFormatError('A device record must be an object.');
  const fw = isObj(raw.firmware) ? raw.firmware : {};
  const sensor = isObj(raw.sensor) ? raw.sensor : {};
  const method = isObj(raw.method) ? raw.method : {};
  const rate = finite(raw.sampleRateHz);
  if (rate === undefined || rate <= 0)
    throw new DeviceFormatError('A device needs a sample rate above 0 per second.');
  const hash = text(fw.hash);
  const rawUnit = text(method.rawUnit);
  const calibration = text(method.calibration);
  return {
    id: need(text(raw.id), 'an id'),
    name: need(text(raw.name), 'a name'),
    firmware: { version: need(text(fw.version), 'a firmware version'), ...(hash ? { hash } : {}) },
    sensor: {
      model: need(text(sensor.model), 'a sensor model'),
      quantity: need(text(sensor.quantity), 'the quantity its sensor measures'),
      unit: need(text(sensor.unit), 'the unit its sensor measures in'),
    },
    method: {
      name: need(text(method.name), 'a measurement method'),
      ...(rawUnit ? { rawUnit } : {}),
      gain: need(finite(method.gain), 'a number for the method’s gain'),
      offset: need(finite(method.offset), 'a number for the method’s offset'),
      ...(calibration ? { calibration } : {}),
    },
    sampleRateHz: rate,
    createdAt: need(text(raw.createdAt), 'the time it was made'),
  };
}

/** The device's folder under `data/`: its name for people, its id so a rename finds it. */
export function deviceDirName(d: DeviceRecord): string {
  return `${slugify(d.name)}-${d.id}`;
}

/** The measured value for a raw reading, rounded off float noise (12 significant figures). */
export function transformReading(m: MeasurementMethod, reading: number): number {
  return +(m.gain * reading + m.offset).toPrecision(12);
}

/** The reference a provenance mark or an observation series carries. */
export function deviceRef(d: DeviceRecord): DeviceRef {
  return {
    id: d.id,
    name: d.name,
    firmware: d.firmware.version,
    ...(d.firmware.hash ? { firmwareHash: d.firmware.hash } : {}),
    sensor: d.sensor.model,
    quantity: d.sensor.quantity,
    unit: d.sensor.unit,
    method: d.method.name,
    gain: d.method.gain,
    offset: d.method.offset,
    ...(d.method.calibration ? { calibration: d.method.calibration } : {}),
  };
}

/** A device reference read from a file, or undefined when it is incomplete. */
export function parseDeviceRef(raw: unknown): DeviceRef | undefined {
  if (!isObj(raw)) return undefined;
  const id = text(raw.id);
  const name = text(raw.name);
  const firmware = text(raw.firmware);
  const sensor = text(raw.sensor);
  const quantity = text(raw.quantity);
  const unit = text(raw.unit);
  const method = text(raw.method);
  const gain = finite(raw.gain);
  const offset = finite(raw.offset);
  if (!id || !name || !firmware || !sensor || !quantity || !unit || !method) return undefined;
  if (gain === undefined || offset === undefined) return undefined;
  const firmwareHash = text(raw.firmwareHash);
  const calibration = text(raw.calibration);
  return {
    id,
    name,
    firmware,
    ...(firmwareHash ? { firmwareHash } : {}),
    sensor,
    quantity,
    unit,
    method,
    gain,
    offset,
    ...(calibration ? { calibration } : {}),
  };
}

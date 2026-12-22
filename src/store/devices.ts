/**
 * Devices and their readings in IndexedDB (issue #103): the record, and every
 * reading buffered here first, so a dropped connection or a closed tab never
 * loses what already arrived. The backup folder gets them in chunks
 * (`app/device-state.ts`).
 */
import { normaliseDevice, type DeviceRecord } from '../devices/record.ts';
import type { Reading } from '../devices/protocol.ts';
import { openDb, request, store } from './db.ts';

interface StoredReading extends Reading {
  device: string;
}

export async function listDevices(): Promise<DeviceRecord[]> {
  const all = (await request((await store('devices', 'readonly')).getAll())) as unknown[];
  return all
    .flatMap((d) => {
      try {
        return [normaliseDevice(d)];
      } catch {
        return [];
      }
    })
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function saveDevice(d: DeviceRecord): Promise<void> {
  await request((await store('devices', 'readwrite')).put(normaliseDevice(d)));
}

/** Delete a device and the readings this browser holds for it; its folder files stay. */
export async function deleteDevice(id: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(['devices', 'readings'], 'readwrite');
  tx.objectStore('devices').delete(id);
  const idx = tx.objectStore('readings').index('device');
  const keys = await request(idx.getAllKeys(IDBKeyRange.only(id)));
  for (const k of keys) tx.objectStore('readings').delete(k);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Could not delete the device'));
  });
}

export async function addReadings(device: string, readings: readonly Reading[]): Promise<void> {
  if (!readings.length) return;
  const db = await openDb();
  const tx = db.transaction('readings', 'readwrite');
  const s = tx.objectStore('readings');
  for (const r of readings) s.add({ ...r, device } satisfies StoredReading);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Could not keep the readings'));
  });
}

export async function readingsOf(device: string): Promise<Reading[]> {
  const idx = (await store('readings', 'readonly')).index('device');
  const all = (await request(idx.getAll(IDBKeyRange.only(device)))) as StoredReading[];
  return all.map(({ time, t, reading, value, unit }) => ({ time, t, reading, value, unit }));
}

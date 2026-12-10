import { describe, expect, it, vi } from 'vitest';
import {
  debounce,
  idFromModelFile,
  modelFileName,
  slugify,
  snapshotDue,
  snapshotName,
  snapshotsToPrune,
  snapshotTime,
  type Retention,
} from '../../src/store/backup-layout.ts';
import {
  backupText,
  backupTo,
  readBackup,
  type BackupCache,
  type BackupDirHandle,
  type BackupFileHandle,
  type BackupRecord,
} from '../../src/store/backup.ts';
import { crc32, uniqueNames, zipFiles } from '../../src/store/zip.ts';

/** An in-memory folder, shaped like a File System Access directory handle. */
class FakeDir implements BackupDirHandle {
  readonly kind = 'directory' as const;
  readonly dirs = new Map<string, FakeDir>();
  readonly files = new Map<string, { text: string; lastModified: number }>();
  readonly name: string;
  /** Every file written, as `<dir>/<file>`, shared by a folder and its subfolders. */
  readonly writes: string[];
  constructor(name: string, writes: string[] = []) {
    this.name = name;
    this.writes = writes;
  }
  async getDirectoryHandle(name: string, o?: { create?: boolean }): Promise<FakeDir> {
    let d = this.dirs.get(name);
    if (!d) {
      if (!o?.create) throw new DOMException(name, 'NotFoundError');
      d = new FakeDir(name, this.writes);
      this.dirs.set(name, d);
    }
    return d;
  }
  async getFileHandle(name: string, o?: { create?: boolean }): Promise<BackupFileHandle> {
    if (!this.files.has(name) && !o?.create) throw new DOMException(name, 'NotFoundError');
    const files = this.files;
    const log = this.writes;
    const path = `${this.name}/${name}`;
    return {
      kind: 'file',
      name,
      async getFile() {
        const f = files.get(name) ?? { text: '', lastModified: 0 };
        return { text: async () => f.text, lastModified: f.lastModified };
      },
      async createWritable() {
        // Like the real API: written to a swap file, swapped in on close.
        let pending = '';
        return {
          async write(data: string) {
            pending += data;
          },
          async close() {
            files.set(name, { text: pending, lastModified: Date.now() });
            log.push(path);
          },
        };
      },
    };
  }
  async removeEntry(name: string): Promise<void> {
    if (!this.files.delete(name) && !this.dirs.delete(name)) {
      throw new DOMException(name, 'NotFoundError');
    }
  }
  async *entries(): AsyncIterable<[string, FakeDir | BackupFileHandle]> {
    for (const name of this.dirs.keys()) yield [name, this.dirs.get(name)!];
    for (const name of this.files.keys()) yield [name, await this.getFileHandle(name)];
  }
  dir(...path: string[]): FakeDir {
    let d: FakeDir = this;
    for (const p of path) d = d.dirs.get(p)!;
    return d;
  }
}

const ID1 = '11111111-1111-4111-8111-111111111111';
const ID2 = '22222222-2222-4222-8222-222222222222';
const rec = (id: string, name: string, updatedAt: string, extra = 0): BackupRecord => ({
  id,
  model: { metadata: { name }, nodes: [extra] } as BackupRecord['model'],
  updatedAt,
});
const T0 = new Date('2026-12-10T06:00:00Z');
const later = (min: number) => new Date(T0.getTime() + min * 60_000);

describe('backup folder layout (issue #68)', () => {
  it('names one stable file per model, found again by id after a rename', () => {
    expect(slugify('Grassland food chain')).toBe('grassland-food-chain');
    expect(slugify('Ökonomie: Grüne / Energie!')).toBe('okonomie-grune-energie');
    expect(slugify('***')).toBe('model');
    expect(slugify('x'.repeat(100))).toHaveLength(60);
    const f = modelFileName(ID1, 'Predator–prey');
    expect(f).toBe(`predator-prey-${ID1}.gssk.json`);
    expect(idFromModelFile(f)).toBe(ID1);
    expect(idFromModelFile(`${ID1}.gssk.json`)).toBe(ID1);
    expect(idFromModelFile('notes.txt')).toBeNull();
    expect(idFromModelFile('predator-prey.gssk.json')).toBeNull();
  });

  it('names snapshots by UTC time without colons, and reads the time back', () => {
    const name = snapshotName(new Date('2026-12-10T06:35:39.123Z'));
    expect(name).toBe('2026-12-10T06-35-39Z.json');
    expect(snapshotTime(name)?.toISOString()).toBe('2026-12-10T06:35:39.000Z');
    expect(snapshotTime('readme.json')).toBeNull();
  });

  it('takes a snapshot at most once per interval', () => {
    const rule: Retention = { keepLatest: 3, keepDailyDays: 2, minIntervalMs: 10 * 60_000 };
    expect(snapshotDue([], T0, rule)).toBe(true);
    const names = [snapshotName(T0)];
    expect(snapshotDue(names, later(9), rule)).toBe(false);
    expect(snapshotDue(names, later(10), rule)).toBe(true);
  });

  it('keeps the newest snapshots and one a day for recent days, and prunes the rest', () => {
    const rule: Retention = { keepLatest: 2, keepDailyDays: 3, minIntervalMs: 0 };
    const now = new Date('2026-12-10T12:00:00Z');
    const at = (iso: string) => snapshotName(new Date(iso));
    const names = [
      at('2026-12-10T11:00:00Z'), // newest: kept
      at('2026-12-10T10:00:00Z'), // second newest: kept
      at('2026-12-10T09:00:00Z'), // same day as newer ones: pruned
      at('2026-12-09T20:00:00Z'), // newest of 9 Dec: kept
      at('2026-12-09T08:00:00Z'), // pruned
      at('2026-12-08T08:00:00Z'), // newest of 8 Dec: kept
      at('2026-12-07T08:00:00Z'), // older than three days: pruned
      'notes.txt', // not a snapshot: never touched
    ];
    expect(snapshotsToPrune(names, now, rule).sort()).toEqual(
      [at('2026-12-10T09:00:00Z'), at('2026-12-09T08:00:00Z'), at('2026-12-07T08:00:00Z')].sort()
    );
  });

  it('debounces a burst of saves into one run', () => {
    vi.useFakeTimers();
    try {
      const fn = vi.fn();
      const d = debounce(fn, 2000);
      d.schedule();
      vi.advanceTimersByTime(1500);
      d.schedule();
      vi.advanceTimersByTime(1500);
      d.schedule();
      expect(fn).not.toHaveBeenCalled();
      expect(d.pending).toBe(true);
      vi.advanceTimersByTime(2000);
      expect(fn).toHaveBeenCalledTimes(1);
      expect(d.pending).toBe(false);
      d.schedule();
      d.flush();
      expect(fn).toHaveBeenCalledTimes(2);
      d.flush();
      d.schedule();
      d.cancel();
      vi.advanceTimersByTime(5000);
      expect(fn).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('backing up to a folder (issue #68)', () => {
  it('writes one file per model and a first snapshot', async () => {
    const root = new FakeDir('backup');
    const r = await backupTo(root, [rec(ID1, 'Pond', 'a'), rec(ID2, 'Farm', 'a')], { now: T0 });
    expect(r.written.sort()).toEqual(
      [`models/farm-${ID2}.gssk.json`, `models/pond-${ID1}.gssk.json`].sort()
    );
    expect(root.dir('models').files.get(`pond-${ID1}.gssk.json`)?.text).toBe(
      backupText(rec(ID1, 'Pond', 'a').model)
    );
    expect([...root.dir('history', ID1).files.keys()]).toEqual([snapshotName(T0)]);
  });

  it('rewrites only the models that changed', async () => {
    const root = new FakeDir('backup');
    const cache: BackupCache = new Map();
    await backupTo(root, [rec(ID1, 'Pond', 'a'), rec(ID2, 'Farm', 'a')], { now: T0, cache });
    root.writes.length = 0;
    const r = await backupTo(root, [rec(ID1, 'Pond', 'b', 1), rec(ID2, 'Farm', 'a')], {
      now: later(1),
      cache,
    });
    expect(r.written).toEqual([`models/pond-${ID1}.gssk.json`]);
    expect(r.unchanged).toBe(1);
    // Within the snapshot interval: no new snapshot.
    expect(r.snapshots).toEqual([]);
    expect(root.writes).toEqual([`models/pond-${ID1}.gssk.json`]);
  });

  it('does not rewrite an unchanged file on a fresh start, without a cache', async () => {
    const root = new FakeDir('backup');
    await backupTo(root, [rec(ID1, 'Pond', 'a')], { now: T0 });
    root.writes.length = 0;
    const r = await backupTo(root, [rec(ID1, 'Pond', 'a')], { now: later(60) });
    expect(r.written).toEqual([]);
    expect(r.unchanged).toBe(1);
    expect(root.writes).toEqual([]);
  });

  it('snapshots changes after the interval and prunes by the retention rule', async () => {
    const root = new FakeDir('backup');
    const retention: Retention = { keepLatest: 2, keepDailyDays: 0, minIntervalMs: 10 * 60_000 };
    for (let i = 0; i < 4; i++) {
      await backupTo(root, [rec(ID1, 'Pond', String(i), i)], { now: later(i * 15), retention });
    }
    expect([...root.dir('history', ID1).files.keys()].sort()).toEqual(
      [snapshotName(later(30)), snapshotName(later(45))].sort()
    );
  });

  it('moves the file when a model is renamed', async () => {
    const root = new FakeDir('backup');
    await backupTo(root, [rec(ID1, 'Pond', 'a')], { now: T0 });
    const r = await backupTo(root, [rec(ID1, 'Lake', 'b')], { now: later(1) });
    expect(r.written).toEqual([`models/lake-${ID1}.gssk.json`]);
    expect(r.removed).toEqual([`models/pond-${ID1}.gssk.json`]);
    expect([...root.dir('models').files.keys()]).toEqual([`lake-${ID1}.gssk.json`]);
  });

  it('removes a deleted model’s file only when it was deleted here, keeping its history', async () => {
    const root = new FakeDir('backup');
    await backupTo(root, [rec(ID1, 'Pond', 'a'), rec(ID2, 'Farm', 'a')], { now: T0 });
    // Storage cleared: the library is empty, but nothing was deleted on purpose.
    const cleared = await backupTo(root, [], { now: later(1) });
    expect(cleared.removed).toEqual([]);
    expect(root.dir('models').files.size).toBe(2);

    const r = await backupTo(root, [rec(ID2, 'Farm', 'a')], { now: later(2), deleted: [ID1] });
    expect(r.removed).toEqual([`models/pond-${ID1}.gssk.json`]);
    expect([...root.dir('models').files.keys()]).toEqual([`farm-${ID2}.gssk.json`]);
    // Its last state is a snapshot, even inside the interval.
    expect(root.dir('history', ID1).files.has(snapshotName(later(2)))).toBe(true);
  });

  it('leaves files it did not write alone', async () => {
    const root = new FakeDir('backup');
    const models = await root.getDirectoryHandle('models', { create: true });
    models.files.set('README.txt', { text: 'mine', lastModified: 1 });
    await backupTo(root, [rec(ID1, 'Pond', 'a')], { now: T0, deleted: [ID2] });
    expect(models.files.get('README.txt')?.text).toBe('mine');
  });

  it('gives way between models', async () => {
    const pause = vi.fn(async () => undefined);
    await backupTo(new FakeDir('b'), [rec(ID1, 'A', 'a'), rec(ID2, 'B', 'a')], { pause });
    expect(pause).toHaveBeenCalledTimes(2);
  });

  it('reads the models back for restoring, by id', async () => {
    const root = new FakeDir('backup');
    expect(await readBackup(root)).toEqual([]);
    await backupTo(root, [rec(ID1, 'Pond', 'a'), rec(ID2, 'Farm', 'a')], { now: T0 });
    const back = await readBackup(root);
    expect(back.map((b) => b.id).sort()).toEqual([ID1, ID2]);
    expect(back.find((b) => b.id === ID2)?.text).toBe(backupText(rec(ID2, 'Farm', 'a').model));
  });
});

describe('zip of all models (issue #68)', () => {
  it('computes CRC-32', () => {
    expect(crc32(new TextEncoder().encode('hello'))).toBe(0x3610a686);
    expect(crc32(new Uint8Array())).toBe(0);
  });

  it('makes names unique', () => {
    expect(uniqueNames(['a.gssk.json', 'A.gssk.json', 'a.gssk.json', 'b'])).toEqual([
      'a.gssk.json',
      'A (2).gssk.json',
      'a (3).gssk.json',
      'b',
    ]);
  });

  it('writes a valid stored zip', () => {
    const files = [
      { name: 'models/pond.gssk.json', text: '{"a":1}\n', date: new Date(2026, 11, 10, 6, 30) },
      { name: 'models/größe.gssk.json', text: 'ü' },
    ];
    const zip = zipFiles(files);
    const v = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    const end = zip.length - 22;
    expect(v.getUint32(end, true)).toBe(0x06054b50);
    expect(v.getUint16(end + 10, true)).toBe(2);
    const cdOffset = v.getUint32(end + 16, true);
    const dec = new TextDecoder();
    let at = cdOffset;
    for (const f of files) {
      expect(v.getUint32(at, true)).toBe(0x02014b50);
      const size = v.getUint32(at + 20, true);
      const nameLen = v.getUint16(at + 28, true);
      const local = v.getUint32(at + 42, true);
      expect(dec.decode(zip.subarray(at + 46, at + 46 + nameLen))).toBe(f.name);
      expect(v.getUint32(local, true)).toBe(0x04034b50);
      const localNameLen = v.getUint16(local + 26, true);
      const data = zip.subarray(local + 30 + localNameLen, local + 30 + localNameLen + size);
      expect(dec.decode(data)).toBe(f.text);
      expect(v.getUint32(at + 16, true)).toBe(crc32(data));
      at += 46 + nameLen;
    }
    expect(at).toBe(end);
  });
});

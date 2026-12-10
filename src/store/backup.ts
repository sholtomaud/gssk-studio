/**
 * Writing the model library to a backup folder (issue #68), against a minimal
 * directory-handle interface so a fake folder tests it. In the app the folder
 * is a File System Access handle, written from `backup.worker.ts`.
 *
 * Safety rules:
 * - Only changed files are rewritten.
 * - `createWritable` writes to a temporary file that replaces the real one on
 *   `close()`, so a crash never leaves a half-written model.
 * - A model file is removed only when the person deleted that model here, and
 *   its last state is kept in `history/` first. A model missing from this
 *   browser for any other reason (storage cleared) stays in the folder, ready
 *   to restore.
 */
import {
  HISTORY_DIR,
  MODELS_DIR,
  RETENTION,
  idFromModelFile,
  modelFileName,
  snapshotDue,
  snapshotName,
  snapshotsToPrune,
  type Retention,
} from './backup-layout.ts';

export interface BackupWritable {
  write(data: string): Promise<void>;
  close(): Promise<void>;
  abort?(): Promise<void>;
}

export interface BackupFileHandle {
  readonly kind: 'file';
  readonly name: string;
  getFile(): Promise<{ text(): Promise<string>; readonly lastModified: number }>;
  createWritable(options?: { keepExistingData?: boolean }): Promise<BackupWritable>;
}

export interface BackupDirHandle {
  readonly kind: 'directory';
  readonly name: string;
  getDirectoryHandle(name: string, options?: { create?: boolean }): Promise<BackupDirHandle>;
  getFileHandle(name: string, options?: { create?: boolean }): Promise<BackupFileHandle>;
  removeEntry(name: string, options?: { recursive?: boolean }): Promise<void>;
  entries(): AsyncIterable<[string, BackupDirHandle | BackupFileHandle]>;
}

/** A saved model as IndexedDB holds it; only what the backup needs. */
export interface BackupRecord {
  id: string;
  model: { metadata: { name: string } };
  updatedAt: string;
}

/** What the backup remembers between runs, so it need not re-read unchanged files. */
export type BackupCache = Map<string, { file: string; updatedAt: string }>;

export interface BackupOptions {
  now?: Date;
  retention?: Retention;
  /** Ids the person deleted since the last run. */
  deleted?: readonly string[];
  cache?: BackupCache;
  /** Called between models, so a long run can give way to other work. */
  pause?: () => Promise<void>;
}

export interface BackupResult {
  /** `models/` files written (new or changed). */
  written: string[];
  /** `models/` files removed (renamed or deleted models). */
  removed: string[];
  /** `history/` snapshots written. */
  snapshots: string[];
  /** `history/` snapshots removed by the retention rule. */
  pruned: string[];
  unchanged: number;
}

/** The text a model is backed up as: the same as an export (FR-IO-001). */
export function backupText(model: unknown): string {
  return `${JSON.stringify(model, null, 2)}\n`;
}

async function fileNames(dir: BackupDirHandle): Promise<string[]> {
  const names: string[] = [];
  for await (const [name, h] of dir.entries()) if (h.kind === 'file') names.push(name);
  return names;
}

async function readText(dir: BackupDirHandle, name: string): Promise<string | null> {
  try {
    return await (await (await dir.getFileHandle(name)).getFile()).text();
  } catch {
    return null;
  }
}

export async function writeText(dir: BackupDirHandle, name: string, text: string): Promise<void> {
  const file = await dir.getFileHandle(name, { create: true });
  const w = await file.createWritable({ keepExistingData: false });
  try {
    await w.write(text);
  } catch (err) {
    await w.abort?.().catch(() => undefined);
    throw err;
  }
  await w.close();
}

async function snapshot(
  history: BackupDirHandle,
  id: string,
  text: string,
  now: Date,
  rule: Retention,
  result: BackupResult,
  force = false
): Promise<void> {
  const dir = await history.getDirectoryHandle(id, { create: true });
  const names = await fileNames(dir);
  if (force || snapshotDue(names, now, rule)) {
    const name = snapshotName(now);
    await writeText(dir, name, text);
    result.snapshots.push(`${HISTORY_DIR}/${id}/${name}`);
    if (!names.includes(name)) names.push(name);
  }
  for (const name of snapshotsToPrune(names, now, rule)) {
    await dir.removeEntry(name);
    result.pruned.push(`${HISTORY_DIR}/${id}/${name}`);
  }
}

/** Back `records` up into `root`. */
export async function backupTo(
  root: BackupDirHandle,
  records: readonly BackupRecord[],
  options: BackupOptions = {}
): Promise<BackupResult> {
  const now = options.now ?? new Date();
  const rule = options.retention ?? RETENTION;
  const cache = options.cache ?? new Map();
  const result: BackupResult = {
    written: [],
    removed: [],
    snapshots: [],
    pruned: [],
    unchanged: 0,
  };
  const models = await root.getDirectoryHandle(MODELS_DIR, { create: true });
  const history = await root.getDirectoryHandle(HISTORY_DIR, { create: true });

  // Which files each model already has (more than one after a rename).
  const filesById = new Map<string, string[]>();
  for (const name of await fileNames(models)) {
    const id = idFromModelFile(name);
    if (id) filesById.set(id, [...(filesById.get(id) ?? []), name]);
  }

  for (const id of options.deleted ?? []) {
    if (records.some((r) => r.id === id)) continue;
    for (const name of filesById.get(id) ?? []) {
      const text = await readText(models, name);
      if (text !== null) await snapshot(history, id, text, now, rule, result, true);
      await models.removeEntry(name);
      result.removed.push(`${MODELS_DIR}/${name}`);
    }
    filesById.delete(id);
    cache.delete(id);
  }

  for (const r of records) {
    const file = modelFileName(r.id, r.model.metadata.name);
    const existing = filesById.get(r.id) ?? [];
    const known = cache.get(r.id);
    const onDisk = existing.includes(file);
    if (onDisk && known?.file === file && known.updatedAt === r.updatedAt) {
      result.unchanged++;
    } else {
      const text = backupText(r.model);
      if (onDisk && (await readText(models, file)) === text) {
        result.unchanged++;
      } else {
        await writeText(models, file, text);
        result.written.push(`${MODELS_DIR}/${file}`);
        await snapshot(history, r.id, text, now, rule, result);
      }
      cache.set(r.id, { file, updatedAt: r.updatedAt });
    }
    for (const old of existing) {
      if (old === file) continue;
      await models.removeEntry(old);
      result.removed.push(`${MODELS_DIR}/${old}`);
    }
    await options.pause?.();
  }
  return result;
}

export interface BackedUpModel {
  id: string;
  text: string;
  lastModified: number;
}

/** Every model file in a backup folder's `models/`, for restoring. */
export async function readBackup(root: BackupDirHandle): Promise<BackedUpModel[]> {
  let models: BackupDirHandle;
  try {
    models = await root.getDirectoryHandle(MODELS_DIR);
  } catch {
    return [];
  }
  const out: BackedUpModel[] = [];
  for await (const [name, h] of models.entries()) {
    const id = idFromModelFile(name);
    if (!id || h.kind !== 'file') continue;
    const f = await h.getFile();
    out.push({ id, text: await f.text(), lastModified: f.lastModified });
  }
  return out;
}

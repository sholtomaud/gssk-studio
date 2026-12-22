/**
 * Backing the library up outside the browser's own storage (issue #68), which
 * the browser may clear. Where the File System Access API exists (Chrome,
 * Edge), the person picks a folder once and every saved change is written
 * there in the background by `backup.worker.ts`. Elsewhere (Firefox, Safari)
 * they can download every model as one zip, and are reminded to. Nothing goes
 * over the network (NFR-PRIV-003).
 */
import { request, store } from '../store/db.ts';
import { debounce, modelFileName, MODELS_DIR } from '../store/backup-layout.ts';
import { readBackup, type BackupDirHandle } from '../store/backup.ts';
import {
  allSavedModels,
  onModelsChange,
  restoreModels,
  type RestoreResult,
} from '../store/models.ts';
import { zipFiles } from '../store/zip.ts';
import { wrap, type Remote } from '../workers/rpc.ts';
import type { BackupApi } from '../workers/backup.worker.ts';
import { downloadBlob } from './ui.ts';

/** Quiet time after the last save before a backup runs. */
export const BACKUP_DELAY_MS = 2000;
/** Remind people without folder backups to download a zip after this long. */
export const ZIP_REMINDER_DAYS = 7;

const KEY_DIR = 'backup.dir';
const KEY_LAST = 'backup.lastAt';
const KEY_ZIP = 'backup.lastZipAt';
const KEY_PERSIST_ASKED = 'storage.persistAsked';

type Mode = { mode: 'readwrite' };
/** A File System Access directory handle, as far as the backup uses it. */
type FolderHandle = BackupDirHandle & {
  queryPermission(o: Mode): Promise<PermissionState>;
  requestPermission(o: Mode): Promise<PermissionState>;
};
type Picker = (o: { id?: string; mode?: 'readwrite' }) => Promise<FolderHandle>;

export type BackupState = 'off' | 'ok' | 'running' | 'needs-permission' | 'failing';

export interface BackupStatus {
  /** Whether this browser can back up to a folder. */
  supported: boolean;
  /** The chosen folder's name. */
  folder: string | null;
  state: BackupState;
  lastAt: string | null;
  error: string | null;
  lastZipAt: string | null;
}

let status: BackupStatus = {
  supported: typeof window !== 'undefined' && 'showDirectoryPicker' in window,
  folder: null,
  state: 'off',
  lastAt: null,
  error: null,
  lastZipAt: null,
};
let handle: FolderHandle | null = null;
let worker: Remote<BackupApi> | null = null;
let deleted: string[] = [];
let running = false;
let again = false;
let started: Promise<void> | null = null;
const listeners = new Set<(s: BackupStatus) => void>();

export function backupStatus(): BackupStatus {
  return status;
}

export function onBackupChange(fn: (s: BackupStatus) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function set(patch: Partial<BackupStatus>): void {
  status = { ...status, ...patch };
  for (const fn of listeners) fn(status);
}

async function kvGet<T>(key: string): Promise<T | undefined> {
  return request((await store('kv', 'readonly')).get(key) as IDBRequest<T | undefined>);
}

async function kvSet(key: string, value: unknown): Promise<void> {
  const s = await store('kv', 'readwrite');
  if (value === undefined) await request(s.delete(key));
  else await request(s.put(value, key));
}

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

const soon = debounce(() => void backupNow(), BACKUP_DELAY_MS);

/** Load the chosen folder and start listening for saves. Safe to call more than once. */
export function startBackup(): Promise<void> {
  started ??= (async () => {
    onModelsChange((c) => {
      if (c.kind === 'deleted') deleted.push(c.id);
      else void askPersistOnce();
      if (handle) soon.schedule();
    });
    addEventListener('pagehide', () => soon.flush());
    try {
      const [dir, lastAt, lastZipAt] = await Promise.all([
        kvGet<FolderHandle>(KEY_DIR),
        kvGet<string>(KEY_LAST),
        kvGet<string>(KEY_ZIP),
      ]);
      set({ lastAt: lastAt ?? null, lastZipAt: lastZipAt ?? null });
      if (dir && status.supported) {
        handle = dir;
        set({ folder: dir.name });
        if ((await dir.queryPermission({ mode: 'readwrite' })) === 'granted') await backupNow();
        else set({ state: 'needs-permission' });
      }
    } catch (err) {
      set({ state: 'failing', error: message(err) });
    }
  })();
  return started;
}

/** Back up now, if a folder is chosen and permission holds. */
export async function backupNow(): Promise<void> {
  soon.cancel();
  if (!handle) return;
  if (running) {
    again = true;
    return;
  }
  running = true;
  try {
    if ((await handle.queryPermission({ mode: 'readwrite' })) !== 'granted') {
      set({ state: 'needs-permission' });
      return;
    }
    set({ state: 'running' });
    const dir = handle;
    const ids = deleted;
    deleted = [];
    worker ??= wrap<BackupApi>(
      new Worker(new URL('../workers/backup.worker.ts', import.meta.url), {
        type: 'module',
        name: 'backup',
      })
    );
    const w = worker;
    // One tab writes at a time, so two open tabs never interleave writes.
    const go = () => w.run(dir, ids);
    try {
      await (navigator.locks ? navigator.locks.request('gssk-studio-backup', go) : go());
    } catch (err) {
      deleted = [...ids, ...deleted];
      throw err;
    }
    const lastAt = new Date().toISOString();
    set({ state: 'ok', lastAt, error: null });
    await kvSet(KEY_LAST, lastAt);
  } catch (err) {
    set({ state: 'failing', error: message(err) });
  } finally {
    running = false;
    if (again) {
      again = false;
      void backupNow();
    }
  }
}

function picker(): Picker {
  const pick = (window as unknown as { showDirectoryPicker?: Picker }).showDirectoryPicker;
  if (!pick) throw new Error('This browser cannot back up to a folder.');
  return pick.bind(window);
}

async function useFolder(dir: FolderHandle): Promise<void> {
  handle = dir;
  await kvSet(KEY_DIR, dir);
  set({ folder: dir.name, error: null });
}

/**
 * Ask for a folder and back up to it. Returns false if the person cancelled.
 * Call from a click: the browser shows its folder picker.
 */
export async function chooseBackupFolder(): Promise<boolean> {
  let dir: FolderHandle;
  try {
    dir = await picker()({ id: 'gssk-studio-backup', mode: 'readwrite' });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return false;
    throw err;
  }
  await useFolder(dir);
  await backupNow();
  return true;
}

/** Ask again for permission to the chosen folder (call from a click), then back up. */
export async function resumeBackup(): Promise<void> {
  if (!handle) return;
  if ((await handle.requestPermission({ mode: 'readwrite' })) === 'granted') await backupNow();
  else set({ state: 'needs-permission' });
}

/** Stop backing up. The folder and its files are left as they are. */
export async function forgetBackupFolder(): Promise<void> {
  soon.cancel();
  handle = null;
  deleted = [];
  await kvSet(KEY_DIR, undefined);
  set({ folder: null, state: 'off', error: null });
}

/**
 * Restore models from a backup folder: the chosen one, or one the person
 * picks, which then becomes the backup folder. Models already here are kept.
 * Call from a click. Returns null if the person cancelled.
 */
export async function restoreFromFolder(): Promise<RestoreResult | null> {
  let dir = handle;
  if (dir) {
    if ((await dir.requestPermission({ mode: 'readwrite' })) !== 'granted') {
      set({ state: 'needs-permission' });
      return null;
    }
  } else {
    try {
      dir = await picker()({ id: 'gssk-studio-backup', mode: 'readwrite' });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return null;
      throw err;
    }
    await useFolder(dir);
  }
  const result = await restoreModels(await readBackup(dir));
  await backupNow();
  return result;
}

/** Download every model as one zip, laid out like the backup folder. */
export async function downloadAllModels(): Promise<number> {
  const all = await allSavedModels();
  const zip = zipFiles(
    all.map((s) => ({
      name: `${MODELS_DIR}/${modelFileName(s.id, s.model.metadata.name)}`,
      text: `${JSON.stringify(s.model, null, 2)}\n`,
      date: new Date(s.updatedAt),
    }))
  );
  const now = new Date();
  downloadBlob(
    `gssk-studio-models-${now.toISOString().slice(0, 10)}.zip`,
    new Blob([zip as BlobPart], { type: 'application/zip' })
  );
  const lastZipAt = now.toISOString();
  set({ lastZipAt });
  await kvSet(KEY_ZIP, lastZipAt);
  return all.length;
}

/** Whether to remind someone without folder backups to download a zip. */
export function zipReminderDue(s: BackupStatus, now = new Date()): boolean {
  if (s.folder) return false;
  if (!s.lastZipAt) return true;
  return now.getTime() - new Date(s.lastZipAt).getTime() > ZIP_REMINDER_DAYS * 86_400_000;
}

export interface StorageReport {
  /** null where the browser cannot say. */
  persisted: boolean | null;
  usage: number | null;
  quota: number | null;
}

export async function storageReport(): Promise<StorageReport> {
  const s = navigator.storage;
  const [persisted, est] = await Promise.all([
    s?.persisted ? s.persisted().catch(() => null) : null,
    s?.estimate ? s.estimate().catch(() => null) : null,
  ]);
  return { persisted, usage: est?.usage ?? null, quota: est?.quota ?? null };
}

/** Ask the browser not to clear this site's storage under pressure. */
export async function requestPersistence(): Promise<boolean | null> {
  const s = navigator.storage;
  if (!s?.persist) return null;
  const granted = await s.persist().catch(() => false);
  for (const fn of listeners) fn(status);
  return granted;
}

/** On the first save ever, ask for persistent storage (some browsers ask the person). */
async function askPersistOnce(): Promise<void> {
  try {
    if (await kvGet<boolean>(KEY_PERSIST_ASKED)) return;
    await kvSet(KEY_PERSIST_ASKED, true);
    if (!(await navigator.storage?.persisted?.())) await requestPersistence();
  } catch {
    // Persistence lowers the risk of eviction; failing to ask is not an error.
  }
}

/** A time as people read it, in their locale. */
export function when(iso: string): string {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

/** One line on the backup's state, for Settings and the library. */
export function describeBackup(s: BackupStatus): { text: string; kind: 'good' | 'bad' | '' } {
  const last = s.lastAt ? ` Last backup ${when(s.lastAt)}.` : '';
  switch (s.state) {
    case 'off':
      return { text: 'Not backing up to a folder.', kind: '' };
    case 'running':
      return { text: `Backing up to “${s.folder}”…${last}`, kind: '' };
    case 'ok':
      return { text: `Backing up to “${s.folder}”.${last}`, kind: 'good' };
    case 'needs-permission':
      return {
        text: `Backups to “${s.folder}” are paused: the browser needs your permission again.${last}`,
        kind: 'bad',
      };
    case 'failing':
      return {
        text: `Backups to “${s.folder ?? 'the folder'}” are failing: ${(s.error ?? 'unknown error').replace(/\.$/, '')}.${last}`,
        kind: 'bad',
      };
  }
}

/**
 * The backup folder, when one is chosen and writable now, for device streams
 * (issue #103) to append to; null otherwise. Never asks: asking needs a click.
 */
export async function backupFolder(): Promise<BackupDirHandle | null> {
  await startBackup();
  if (!handle) return null;
  return (await handle.queryPermission({ mode: 'readwrite' })) === 'granted' ? handle : null;
}

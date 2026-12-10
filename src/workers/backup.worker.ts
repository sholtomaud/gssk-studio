/**
 * The background backup (issue #68): reads the library from IndexedDB and
 * writes changed models to the backup folder, off the main thread so editing
 * stays responsive however many models there are. The folder's handle comes
 * from the UI, which asks for permission; a worker cannot.
 */
import { request, store } from '../store/db.ts';
import {
  backupTo,
  type BackupCache,
  type BackupDirHandle,
  type BackupRecord,
} from '../store/backup.ts';
import { expose, type Endpoint } from './rpc.ts';

/** Per folder: what was last written, so unchanged models are not re-read. */
const caches = new Map<string, BackupCache>();

/** Read straight from IndexedDB, keeping the model code out of this worker. */
async function records(): Promise<BackupRecord[]> {
  return request((await store('models', 'readonly')).getAll() as IDBRequest<BackupRecord[]>);
}

const api = {
  async run(dir: BackupDirHandle, deleted: string[]) {
    const cache = caches.get(dir.name) ?? new Map();
    caches.set(dir.name, cache);
    try {
      return await backupTo(dir, await records(), { deleted, cache });
    } catch (err) {
      caches.delete(dir.name);
      throw err;
    }
  },
};

export type BackupApi = typeof api;

expose(api, self as unknown as Endpoint);

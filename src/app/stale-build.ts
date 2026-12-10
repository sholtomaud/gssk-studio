/**
 * A page left open across a deploy still runs the old build. When it first opens the code view
 * or runs a script, it asks for lazy chunks under assets/code/ by the old build's hashes, and the
 * new deploy no longer has them, so the import fails with a 404. Reloading once picks up the new
 * shell and its chunks. DOM-free so that it is unit-testable; the caller passes storage and reload.
 */

const KEY = 'gssk-studio:stale-build-reload';
/** A second failure this soon after a reload is a real fault, not a stale page: don't loop. */
export const RELOAD_GUARD_MS = 60_000;

/** True when an error is a failed fetch of a lazily imported module or its CSS. */
export function isChunkLoadError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return /dynamically imported module|Importing a module script failed|Unable to preload CSS/i.test(
    message
  );
}

export interface ReloadDeps {
  storage: Pick<Storage, 'getItem' | 'setItem'>;
  reload: () => void;
  now?: () => number;
}

/** Reloads the page unless it already reloaded for this within RELOAD_GUARD_MS. */
export function reloadOnce({ storage, reload, now = Date.now }: ReloadDeps): boolean {
  const last = Number(storage.getItem(KEY) ?? 0);
  if (now() - last < RELOAD_GUARD_MS) return false;
  storage.setItem(KEY, String(now()));
  reload();
  return true;
}

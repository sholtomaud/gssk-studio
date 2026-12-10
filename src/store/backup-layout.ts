/**
 * The backup folder's layout and rules (issue #68), DOM-free so they are
 * unit-tested. One stable file per model, so rsync and other sync tools copy
 * only what changed, plus dated snapshots kept by a retention rule:
 *
 *   models/<slug>-<id>.gssk.json      the model as it is now
 *   history/<id>/<timestamp>.json     earlier states of it
 */

export const MODELS_DIR = 'models';
export const HISTORY_DIR = 'history';
const MODEL_SUFFIX = '.gssk.json';
const SNAPSHOT_SUFFIX = '.json';
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const MODEL_FILE = new RegExp(`^(?:.*-)?(${UUID})${MODEL_SUFFIX.replace(/\./g, '\\.')}$`, 'i');

/** A file-name-safe, lower-case form of a model's name, at most 60 characters. */
export function slugify(name: string): string {
  const slug = name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');
  return slug || 'model';
}

/** `models/` file name for a model: its slug for people, its id so a rename is still found. */
export function modelFileName(id: string, name: string): string {
  return `${slugify(name)}-${id}${MODEL_SUFFIX}`;
}

/** The model id in a `models/` file name, or null for a file the backup did not write. */
export function idFromModelFile(fileName: string): string | null {
  return MODEL_FILE.exec(fileName)?.[1]?.toLowerCase() ?? null;
}

/** Snapshot file name for a time: ISO 8601 in UTC, without colons (Windows forbids them). */
export function snapshotName(at: Date): string {
  return `${at.toISOString().slice(0, 19).replace(/:/g, '-')}Z${SNAPSHOT_SUFFIX}`;
}

/** The time a snapshot file name stands for, or null for any other file. */
export function snapshotTime(fileName: string): Date | null {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})Z\.json$/.exec(fileName);
  if (!m) return null;
  const d = new Date(`${m[1]}T${m[2]}:${m[3]}:${m[4]}Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export interface Retention {
  /** Always keep this many of the newest snapshots. */
  keepLatest: number;
  /** Also keep the newest snapshot of each of this many most recent days (UTC). */
  keepDailyDays: number;
  /** Take a snapshot at most this often per model, so typing does not make one per keystroke. */
  minIntervalMs: number;
}

export const RETENTION: Retention = {
  keepLatest: 10,
  keepDailyDays: 30,
  minIntervalMs: 10 * 60_000,
};

function snapshots(names: readonly string[]): { name: string; at: number }[] {
  return names
    .map((name) => ({ name, at: snapshotTime(name)?.getTime() }))
    .filter((s): s is { name: string; at: number } => s.at !== undefined)
    .sort((a, b) => b.at - a.at);
}

/** Whether a changed model is due a new snapshot, given the snapshots it has. */
export function snapshotDue(names: readonly string[], now: Date, rule = RETENTION): boolean {
  const newest = snapshots(names)[0];
  return !newest || now.getTime() - newest.at >= rule.minIntervalMs;
}

/**
 * Snapshots to delete under the retention rule. Only files named like
 * snapshots are ever considered, so anything else in the folder is left alone.
 */
export function snapshotsToPrune(names: readonly string[], now: Date, rule = RETENTION): string[] {
  const all = snapshots(names);
  const keep = new Set(all.slice(0, rule.keepLatest).map((s) => s.name));
  const day = (t: number) => Math.floor(t / 86_400_000);
  const today = day(now.getTime());
  const seenDays = new Set<number>();
  for (const s of all) {
    const d = day(s.at);
    if (today - d >= rule.keepDailyDays || seenDays.has(d)) continue;
    seenDays.add(d);
    keep.add(s.name);
  }
  return all.filter((s) => !keep.has(s.name)).map((s) => s.name);
}

export interface Timers {
  set(fn: () => void, ms: number): unknown;
  clear(handle: unknown): void;
}

const realTimers: Timers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
};

export interface Debounced {
  /** Run after `ms` of quiet; each call restarts the wait. */
  schedule(): void;
  /** Run now if a run is scheduled. */
  flush(): void;
  cancel(): void;
  readonly pending: boolean;
}

/** Debounce `fn`: many saves in a burst become one backup after the burst. */
export function debounce(fn: () => void, ms: number, timers: Timers = realTimers): Debounced {
  let handle: unknown = null;
  const fire = () => {
    handle = null;
    fn();
  };
  return {
    schedule() {
      if (handle !== null) timers.clear(handle);
      handle = timers.set(fire, ms);
    },
    flush() {
      if (handle === null) return;
      timers.clear(handle);
      fire();
    },
    cancel() {
      if (handle !== null) timers.clear(handle);
      handle = null;
    },
    get pending() {
      return handle !== null;
    },
  };
}

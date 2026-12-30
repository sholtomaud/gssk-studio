/**
 * The data sources' settings and their way out (ADR 0040), shared by Settings
 * and, later, the inspector (issue #52) and the assistant (issue #53).
 *
 * - Which sources are on is remembered in this browser; all are off by default.
 * - The local server's address is remembered too (it is not a secret).
 * - One data gate for the whole app, asking through the consent dialog, with
 *   one call log for the session.
 * - Fetched series go to the IndexedDB cache.
 * - Keys are held in memory for this page only (issue #51, ADR 0031): the
 *   origin is shared with other apps, so nothing secret is stored.
 */
import { createSeriesCache, type SeriesCache } from '../data/cache.ts';
import { createDataGate, type DataGate } from '../data/egress.ts';
import { createKeyRing } from '../data/keys.ts';
import { SOURCES, sourceById } from '../data/registry.ts';
import { LOCAL_DEFAULT_BASE } from '../data/sources/local-server.ts';
import type {
  AdapterContext,
  Series,
  SeriesRequest,
  Site,
  SourceDescriptor,
  Variable,
} from '../data/types.ts';
import { idbSeriesStore } from '../store/series-store.ts';
import { consentDialog } from './components/consent-dialog/consent-dialog.ts';

const KEY = 'gssk-studio-data-sources';

export interface DataSettings {
  /** Ids of the sources turned on. */
  enabled: string[];
  /** The local data server's address. */
  localBase: string;
}

function load(): DataSettings {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Record<string, unknown> | null;
    if (raw)
      return {
        enabled: Array.isArray(raw.enabled)
          ? raw.enabled.filter((id): id is string => typeof id === 'string' && !!sourceById(id))
          : [],
        localBase:
          typeof raw.localBase === 'string' && raw.localBase ? raw.localBase : LOCAL_DEFAULT_BASE,
      };
  } catch {
    // Defaults.
  }
  return { enabled: [], localBase: LOCAL_DEFAULT_BASE };
}

let settings = load();
const listeners = new Set<() => void>();
const changed = () => {
  for (const f of listeners) f();
};

function save(next: DataSettings): void {
  settings = next;
  localStorage.setItem(KEY, JSON.stringify(settings));
  changed();
}

export function dataSettings(): DataSettings {
  return { ...settings, enabled: [...settings.enabled] };
}

export function isSourceOn(id: string): boolean {
  return settings.enabled.includes(id);
}

export function setSourceOn(id: string, on: boolean): void {
  const enabled = settings.enabled.filter((x) => x !== id);
  if (on) enabled.push(id);
  else gate?.resetAlways();
  save({ ...settings, enabled });
}

export function setLocalBase(base: string): void {
  save({ ...settings, localBase: base.trim() || LOCAL_DEFAULT_BASE });
}

export function onDataChange(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

const keys = createKeyRing();

/** Hold a source's key for this page; an empty one removes it. */
export function setSourceKey(id: string, key: string): void {
  keys.set(id, key);
  changed();
}

/** The last characters of a held key (never the key), or undefined. */
export function sourceKeyHint(id: string): string | undefined {
  return keys.hint(id);
}

export function hasSourceKey(id: string): boolean {
  return keys.has(id);
}

export function heldSourceKeys(): string[] {
  return keys.held();
}

export function forgetSourceKeys(): void {
  keys.forgetAll();
  changed();
}

let gate: DataGate | null = null;

export function dataGate(): DataGate {
  gate ??= createDataGate({
    isEnabled: isSourceOn,
    consent: (call) => consentDialog().ask(call, false),
    keyFor: (id) => keys.get(id),
  });
  return gate;
}

let cache: SeriesCache | null = null;
export function seriesCache(): SeriesCache {
  cache ??= createSeriesCache(idbSeriesStore);
  return cache;
}

function context(source: SourceDescriptor): AdapterContext {
  return {
    get: async (url, purpose) => {
      try {
        return await dataGate().get(source, url, purpose);
      } finally {
        changed();
      }
    },
    base: source.id === 'local-server' ? settings.localBase : undefined,
  };
}

export function searchSource(source: SourceDescriptor, query: string): Promise<Site[]> {
  return source.adapter.search(query, context(source));
}

export function sourceVariables(source: SourceDescriptor, site: string): Promise<Variable[]> {
  return source.adapter.series(site, context(source));
}

/** A series from the cache, or fetched (with consent) and cached; `fresh` skips the cache. */
export async function fetchSeries(
  source: SourceDescriptor,
  req: SeriesRequest,
  fresh = false
): Promise<Series> {
  const hit = fresh ? undefined : await seriesCache().get(source.id, req);
  if (hit) return hit;
  const s = await source.adapter.fetch(req, context(source));
  await seriesCache().put(source.id, req, s);
  return s;
}

export { SOURCES };

/**
 * Fetched series, kept in this browser beside the models (NFR-PRIV-001) and
 * never in the repository or a model file unless the person exports them
 * (NFR-PRIV-002, ADR 0040). The storage is a small key-value interface:
 * IndexedDB in the app (`src/store/series-store.ts`), a Map in tests.
 */
import type { Series, SeriesRequest } from './types.ts';

export interface CachedSeries {
  key: string;
  source: string;
  req: SeriesRequest;
  series: Series;
}

export interface KeyValue<T> {
  get(key: string): Promise<T | undefined>;
  put(key: string, value: T): Promise<void>;
  delete(key: string): Promise<void>;
  values(): Promise<T[]>;
}

export function memoryStore<T>(): KeyValue<T> {
  const m = new Map<string, T>();
  return {
    get: async (k) => m.get(k),
    put: async (k, v) => void m.set(k, v),
    delete: async (k) => void m.delete(k),
    values: async () => [...m.values()],
  };
}

const part = (s: string) => s.replace(/[%|]/g, (c) => encodeURIComponent(c));

export function cacheKey(source: string, r: SeriesRequest): string {
  return [source, r.site, r.variable, String(r.from), String(r.to), r.step].map(part).join('|');
}

export interface SeriesCache {
  get(source: string, req: SeriesRequest): Promise<Series | undefined>;
  put(source: string, req: SeriesRequest, series: Series): Promise<void>;
  list(): Promise<CachedSeries[]>;
  forgetSource(source: string): Promise<void>;
  clear(): Promise<void>;
}

export function createSeriesCache(kv: KeyValue<CachedSeries>): SeriesCache {
  return {
    async get(source, req) {
      return (await kv.get(cacheKey(source, req)))?.series;
    },
    async put(source, req, series) {
      const key = cacheKey(source, req);
      await kv.put(key, { key, source, req, series });
    },
    list: () => kv.values(),
    async forgetSource(source) {
      for (const c of await kv.values()) if (c.source === source) await kv.delete(c.key);
    },
    async clear() {
      for (const c of await kv.values()) await kv.delete(c.key);
    },
  };
}

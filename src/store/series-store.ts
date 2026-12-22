/**
 * The series cache in IndexedDB (ADR 0040): fetched data-source series, beside
 * the models in this browser, never in a model file unless exported with it.
 */
import type { CachedSeries, KeyValue } from '../data/cache.ts';
import { request, store } from './db.ts';

export const idbSeriesStore: KeyValue<CachedSeries> = {
  async get(key) {
    return request(
      (await store('series', 'readonly')).get(key) as IDBRequest<CachedSeries | undefined>
    );
  },
  async put(key, value) {
    await request((await store('series', 'readwrite')).put(value, key));
  },
  async delete(key) {
    await request((await store('series', 'readwrite')).delete(key));
  },
  async values() {
    return request((await store('series', 'readonly')).getAll() as IDBRequest<CachedSeries[]>);
  },
};

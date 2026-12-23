/**
 * Keys for data sources (issue #51, ADR 0031, ADR 0040). The studio shares its
 * origin (`sholtomaud.github.io`) with other apps, any of which could read what
 * it stores, so a key is held in memory for this page only: never in
 * IndexedDB, `localStorage`, Cache Storage or the password manager, and gone
 * on reload or "Forget all keys". Only the data gate reads a key, to attach it
 * to a request to that key's own source; adapters, the assistant, model files,
 * manifests and logs never see it. Pure: no DOM.
 */

/** The last 4 characters, for telling keys apart; nothing of a key under 8. */
export function keyHint(key: string): string {
  return key.length >= 8 ? `…${key.slice(-4)}` : '…';
}

export interface KeyRing {
  get(sourceId: string): string | undefined;
  has(sourceId: string): boolean;
  /** Hold a key; an empty one removes it. */
  set(sourceId: string, key: string): void;
  delete(sourceId: string): void;
  forgetAll(): void;
  /** The ids of the sources whose key is held. */
  held(): string[];
  hint(sourceId: string): string | undefined;
}

export function createKeyRing(): KeyRing {
  const keys = new Map<string, string>();
  const ring: KeyRing = {
    get: (id) => keys.get(id),
    has: (id) => keys.has(id),
    set(id, key) {
      const k = key.trim();
      if (k) keys.set(id, k);
      else keys.delete(id);
    },
    delete: (id) => void keys.delete(id),
    forgetAll: () => keys.clear(),
    held: () => [...keys.keys()].sort(),
    hint(id) {
      const k = keys.get(id);
      return k === undefined ? undefined : keyHint(k);
    },
  };
  // Printing or serialising the ring shows which sources have a key, never the key.
  Object.defineProperty(ring, 'toJSON', { value: () => ({ held: ring.held() }) });
  Object.defineProperty(ring, 'toString', { value: () => `KeyRing(${ring.held().join(', ')})` });
  return ring;
}

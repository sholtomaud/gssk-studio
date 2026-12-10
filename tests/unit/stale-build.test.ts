import { describe, expect, it, vi } from 'vitest';
import { isChunkLoadError, RELOAD_GUARD_MS, reloadOnce } from '../../src/app/stale-build.ts';

function memoryStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
}

describe('stale build after a deploy (NFR-STO-005)', () => {
  it('recognises a failed lazy chunk in Chrome, Firefox and Safari, and Vite CSS preload', () => {
    for (const message of [
      'Failed to fetch dynamically imported module: https://x/gssk-studio/assets/code/code-view-C-khcNAR.js',
      'error loading dynamically imported module: https://x/a.js',
      'Importing a module script failed.',
      'Unable to preload CSS for /gssk-studio/assets/code/code-view-I6VTSRPU.css',
    ]) {
      expect(isChunkLoadError(new TypeError(message))).toBe(true);
    }
    expect(isChunkLoadError(new Error('tsrs failed to compile'))).toBe(false);
  });

  it('reloads once, and not again within the guard', () => {
    const storage = memoryStorage();
    const reload = vi.fn();
    let t = 1_000_000;
    const now = () => t;
    expect(reloadOnce({ storage, reload, now })).toBe(true);
    t += RELOAD_GUARD_MS - 1;
    expect(reloadOnce({ storage, reload, now })).toBe(false);
    t += 2;
    expect(reloadOnce({ storage, reload, now })).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });
});

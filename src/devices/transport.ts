/**
 * A way readings reach the studio (issue #103): the simulated device here,
 * USB (Web Serial), Bluetooth LE (Web Bluetooth) and Wi-Fi (WebSocket) in
 * their own modules. Each delivers chunks of the line protocol, ending
 * anywhere; `createLineFramer` makes lines of them. A transport opens only
 * from a click, behind the browser's own permission (NFR-PRIV-003).
 */
import { simulatedLines } from './simulated.ts';

export interface Transport {
  /** "Simulated", "USB", "Bluetooth", "Wi-Fi". */
  readonly kind: string;
  /**
   * Start delivering chunks. Resolves once connected; rejects if it cannot
   * connect. `onNote` reports a passing state ("Reconnecting…"), null when it
   * clears.
   */
  open(
    onChunk: (chunk: Uint8Array | string) => void,
    onEnd: (error?: Error) => void,
    onNote?: (note: string | null) => void
  ): Promise<void>;
  close(): Promise<void>;
}

export interface Clock {
  every(fn: () => void, ms: number): unknown;
  stop(handle: unknown): void;
}

const realClock: Clock = {
  every: (fn, ms) => setInterval(fn, ms),
  stop: (h) => clearInterval(h as ReturnType<typeof setInterval>),
};

/**
 * The simulated device: its seconds pass `speed` times faster than real ones,
 * one line each, so a demo or a test shows a stream in moments.
 */
export function simulatedTransport(seed: number, speed = 10, clock: Clock = realClock): Transport {
  let handle: unknown = null;
  let t = 0;
  return {
    kind: 'Simulated',
    async open(onChunk) {
      handle = clock.every(() => onChunk(`${simulatedLines(seed, t++, 1)[0]}\n`), 1000 / speed);
    },
    async close() {
      if (handle !== null) clock.stop(handle);
      handle = null;
    },
  };
}

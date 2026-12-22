/**
 * A simulated device (issue #103): a cistern refilling after a flush, read by
 * an ultrasonic sensor as millimetres from the lid to the water, with seeded
 * noise (NFR-DET-001). It speaks the line protocol, so people can try the
 * device flow without hardware, and the e2e tests have a stream to record.
 * Synthetic, never a measurement (NFR-PRIV-002).
 */

/** mulberry32: small, fast and seedable. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lines `from` to `from + count − 1` seconds of the simulated stream. */
export function simulatedLines(seed: number, from: number, count: number): string[] {
  const out: string[] = [];
  for (let t = from; t < from + count; t++) {
    const noise = rng(seed * 100_003 + t)() - 0.5;
    // 400 mm to the water when empty, filling towards 100 mm with a 60 s time constant.
    const mm = 100 + 300 * Math.exp(-t / 60) + 2 * noise;
    out.push(`${t},${mm.toFixed(1)},mm`);
  }
  return out;
}

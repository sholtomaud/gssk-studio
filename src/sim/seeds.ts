/**
 * Seeds for parallel work (NFR-DET-001, #59). A task's seed is derived from
 * the person's seed and the task's index alone, never from which worker runs
 * it, so the same seed gives the same answer on 1 worker or 8.
 */

const MASK = (1n << 64n) - 1n;

/** SplitMix64 (Steele, Lea & Flood 2014): one well-mixed uint64 from another. */
export function splitmix64(x: bigint): bigint {
  let z = (x + 0x9e3779b97f4a7c15n) & MASK;
  z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK;
  z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & MASK;
  return (z ^ (z >> 31n)) & MASK;
}

/** The seed of task `index` (decimal uint64). Task 0 keeps the person's seed. */
export function taskSeed(seed: string, index: number): string {
  if (index === 0) return seed;
  return splitmix64((BigInt(seed) + BigInt(index) * 0x9e3779b97f4a7c15n) & MASK).toString();
}

/** A deterministic stream of uniforms in [0, 1) from a decimal uint64 seed. */
export function uniforms(seed: string): () => number {
  let state = BigInt(seed) & MASK;
  return () => {
    state = (state + 0x9e3779b97f4a7c15n) & MASK;
    // The top 53 bits of a SplitMix64 output.
    return Number(splitmix64(state - 0x9e3779b97f4a7c15n) >> 11n) / 2 ** 53;
  };
}

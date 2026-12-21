/**
 * The sample rate a stream is actually arriving at (issue #104), from the
 * device's own times `t` of its recent readings, so a slow radio link or a
 * firmware set to the wrong rate shows against the device record's rate.
 */

/** Readings per second over the last `window` seconds of device time; null with too few. */
export function measuredRate(ts: readonly number[], window = 10): number | null {
  if (ts.length < 2) return null;
  const last = ts[ts.length - 1]!;
  const recent = ts.filter((t) => t >= last - window && t <= last);
  if (recent.length < 2) return null;
  const span = last - recent[0]!;
  return span > 0 ? (recent.length - 1) / span : null;
}

/**
 * A tiny multilayer perceptron for one learned term (issue #70, ADR 0038):
 * scalar in, scalar out, one tanh hidden layer, softplus output so a learned
 * outflow is never negative. Weights are a flat array so the studio's own
 * Levenberg–Marquardt can fit them. Research code: not imported by the app.
 */

export interface MlpShape {
  hidden: number;
  /** Inputs are divided by this, so tanh sees values of order one. */
  inputScale: number;
  /** Outputs are multiplied by this. */
  outputScale: number;
}

/** 1→h (weights, biases), h→1 (weights, bias). */
export function weightCount(s: MlpShape): number {
  return 3 * s.hidden + 1;
}

const softplus = (z: number) => (z > 30 ? z : Math.log1p(Math.exp(z)));

export function evaluate(s: MlpShape, w: readonly number[], x: number): number {
  const u = x / s.inputScale;
  const h = s.hidden;
  let z = w[3 * h]!;
  for (let i = 0; i < h; i++) z += w[2 * h + i]! * Math.tanh(w[i]! * u + w[h + i]!);
  return s.outputScale * softplus(z);
}

/** A seeded 32-bit generator (mulberry32), enough for initial weights in a spike. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Small random weights, uniform in ±0.5, with the output bias set so it starts near `start`. */
export function initialWeights(s: MlpShape, seed: number, start = 0): number[] {
  const r = rng(seed);
  const w = Array.from({ length: weightCount(s) }, () => r() - 0.5);
  // softplus⁻¹(start / outputScale), clamped so a zero start is a small positive outflow.
  const y = Math.max(start / s.outputScale, 1e-3);
  w[3 * s.hidden] = Math.log(Math.expm1(y));
  return w;
}

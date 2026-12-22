/**
 * Sparse identification of a term (SINDy, Brunton et al. 2016, PNAS 113:3932):
 * sequentially thresholded least squares over a library of candidate terms,
 * which turns a learned function back into a few readable terms (issue #70).
 */
import { solve } from '../../fit/lm.ts';

export interface LibraryTerm {
  name: string;
  f: (x: number) => number;
}

/** 1, x, x², …, x^degree. */
export function polynomialLibrary(degree: number, variable = 'x'): LibraryTerm[] {
  return Array.from({ length: degree + 1 }, (_, p) => ({
    name: p === 0 ? '1' : p === 1 ? variable : `${variable}^${p}`,
    f: (x: number) => x ** p,
  }));
}

/**
 * Coefficients ξ minimising ‖Θξ − y‖² with every |ξ_j·scale_j| below `threshold`
 * (relative to the largest) set to zero, refitting the rest, until nothing changes.
 * Columns are scaled to unit norm first, so the threshold compares contributions.
 */
export function stlsq(
  library: readonly LibraryTerm[],
  xs: readonly number[],
  ys: readonly number[],
  threshold = 0.05,
  maxRounds = 10
): number[] {
  const p = library.length;
  const cols = library.map((term) => xs.map((x) => term.f(x)));
  const norms = cols.map((c) => Math.hypot(...c) || 1);
  let active = library.map(() => true);
  let xi = new Array<number>(p).fill(0);
  for (let round = 0; round < maxRounds; round++) {
    const idx = active.flatMap((a, j) => (a ? [j] : []));
    const A = idx.map((a) =>
      idx.map((b) =>
        cols[a]!.reduce((s, v, i) => s + (v / norms[a]!) * (cols[b]![i]! / norms[b]!), 0)
      )
    );
    const rhs = idx.map((a) => cols[a]!.reduce((s, v, i) => s + (v / norms[a]!) * ys[i]!, 0));
    const sol = solve(A, rhs) ?? idx.map(() => 0);
    const scaled = new Array<number>(p).fill(0);
    idx.forEach((j, k) => (scaled[j] = sol[k]!));
    xi = scaled.map((v, j) => v / norms[j]!);
    const big = Math.max(...scaled.map(Math.abs));
    const next = scaled.map((v) => Math.abs(v) >= threshold * big);
    if (next.every((a, j) => a === active[j])) break;
    active = next;
  }
  return xi;
}

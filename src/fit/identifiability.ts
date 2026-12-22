/**
 * Which parameters the data can pin down (#63). Pure and unit-tested.
 *
 * Before a fit, from the scaled Jacobian J at the starting point (rows =
 * residuals, each series divided by its spread; columns = parameters on their
 * fitting scale, ln x or x / s): each parameter's influence (its column's
 * norm, relative to the largest), and near-collinear groups from the
 * eigen-decomposition of JᵀJ (the right singular vectors of J). A direction
 * whose singular value is under `COLLINEAR` of the largest is one the data
 * barely see: moving the parameters along it leaves the fit unchanged.
 *
 * After a fit, also from the linearised uncertainty (#45): a relative
 * standard error over `REL_SE`, an interval spanning more than a factor of
 * `SPAN`, and pairs correlated beyond `CORRELATED`.
 *
 * Every flag comes with plain advice. Profile likelihood, which says whether
 * a flagged parameter is bounded at all, is in `profile.ts`.
 */
import type { Scale } from './parameters.ts';

/** σ_i / σ_max below this: a direction the data do not inform. */
export const COLLINEAR = 1e-3;
/** A column norm below this fraction of the largest: a parameter the data do not see. */
export const UNINFORMED = 1e-6;
export const CORRELATED = 0.95;
export const REL_SE = 0.5;
export const SPAN = 10;

export interface ParamInfo {
  key: string;
  label: string;
  scale: Scale;
}

export type FlagKind = 'uninformed' | 'collinear' | 'poorly-determined' | 'correlated';

export interface IdentifiabilityFlag {
  kind: FlagKind;
  keys: string[];
  message: string;
}

export interface IdentifiabilityReport {
  stage: 'before' | 'after';
  /** Column norms relative to the largest, most influential first. */
  influence: { key: string; label: string; relative: number }[];
  /** σ_max / σ_min of the scaled Jacobian (Infinity when singular). */
  condition: number;
  flags: IdentifiabilityFlag[];
  /** One line per flag, in plain words. */
  advice: string[];
  /** Keys with no flag: the ones worth fitting. */
  identifiable: string[];
}

/** Eigenvalues and eigenvectors (columns) of a symmetric matrix, by cyclic Jacobi rotations. */
export function symmetricEigen(A: readonly (readonly number[])[]): {
  values: number[];
  vectors: number[][];
} {
  const n = A.length;
  const a = A.map((r) => [...r]);
  const v = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i]![j]! ** 2;
    if (off < 1e-30 * Math.max(1, ...a.map((r, i) => r[i]! ** 2))) break;
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        const apq = a[p]![q]!;
        if (apq === 0) continue;
        const theta = (a[q]![q]! - a[p]![p]!) / (2 * apq);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = a[k]![p]!;
          const akq = a[k]![q]!;
          a[k]![p] = c * akp - s * akq;
          a[k]![q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = a[p]![k]!;
          const aqk = a[q]![k]!;
          a[p]![k] = c * apk - s * aqk;
          a[q]![k] = s * apk + c * aqk;
        }
        for (let k = 0; k < n; k++) {
          const vkp = v[k]![p]!;
          const vkq = v[k]![q]!;
          v[k]![p] = c * vkp - s * vkq;
          v[k]![q] = s * vkp + c * vkq;
        }
      }
  }
  return { values: a.map((r, i) => r[i]!), vectors: v };
}

const names = (ps: readonly ParamInfo[]) =>
  ps.length <= 1
    ? (ps[0]?.label ?? '')
    : `${ps
        .slice(0, -1)
        .map((p) => p.label)
        .join(', ')} and ${ps[ps.length - 1]!.label}`;

/** What a null direction means, in words. */
function collinearMessage(group: readonly ParamInfo[], loadings: readonly number[]): string {
  if (group.length === 2 && group.every((p) => p.scale === 'log')) {
    const same = Math.sign(loadings[0]!) === Math.sign(loadings[1]!);
    return `${names(group)} only appear together in this data, as their ${same ? 'ratio' : 'product'}: any pair with the same ${same ? 'ratio' : 'product'} fits as well.`;
  }
  return `${names(group)} act together in this data: it informs only a combination of them, not each one.`;
}

function adviceFor(f: IdentifiabilityFlag, ps: readonly ParamInfo[]): string {
  const of = (k: string) => ps.find((p) => p.key === k)?.label ?? k;
  switch (f.kind) {
    case 'uninformed':
      return `The observations do not change with ${of(f.keys[0]!)}: leave it out of the fit, or observe something it drives.`;
    case 'collinear':
    case 'correlated':
      return `${f.message} Fix all but one of ${f.keys.map(of).join(', ')} at a known value, or add an observation that sees one of them alone.`;
    case 'poorly-determined':
      return `${f.message} Treat its value as a guess; more or longer observations, or fewer fitted values, would narrow it.`;
  }
}

/** The screen from a scaled Jacobian (before a fit, or at the optimum). */
export function screen(
  J: readonly (readonly number[])[],
  params: readonly ParamInfo[],
  stage: 'before' | 'after' = 'before'
): IdentifiabilityReport {
  const norms = params.map((_, j) => Math.sqrt(J.reduce((a, row) => a + (row[j] ?? 0) ** 2, 0)));
  const biggest = Math.max(0, ...norms);
  const influence = params
    .map((q, j) => ({
      key: q.key,
      label: q.label,
      relative: biggest > 0 ? norms[j]! / biggest : 0,
    }))
    .sort((a, b) => b.relative - a.relative);
  const flags: IdentifiabilityFlag[] = [];
  const uninformed = new Set(
    params.filter((_, j) => !(norms[j]! > biggest * UNINFORMED)).map((q) => q.key)
  );
  for (const k of uninformed)
    flags.push({
      kind: 'uninformed',
      keys: [k],
      message: `${params.find((q) => q.key === k)!.label} does not change the observed series.`,
    });
  // Collinearity among the informed parameters, on unit-norm columns so scale doesn't decide.
  const idx = params.flatMap((q, j) => (uninformed.has(q.key) ? [] : [j]));
  let condition = uninformed.size ? Infinity : 1;
  if (idx.length >= 1) {
    const JtJ = idx.map((a) =>
      idx.map(
        (b) =>
          J.reduce((acc, row) => acc + (row[a] ?? 0) * (row[b] ?? 0), 0) / (norms[a]! * norms[b]!)
      )
    );
    const { values, vectors } = symmetricEigen(JtJ);
    const sv = values.map((x) => Math.sqrt(Math.max(0, x)));
    const smax = Math.max(...sv);
    const smin = Math.min(...sv);
    if (!uninformed.size) condition = smin > 0 ? smax / smin : Infinity;
    sv.forEach((s, i) => {
      if (!(s < smax * COLLINEAR) || idx.length < 2) return;
      const vec = vectors.map((r) => r[i]!);
      const members = idx.flatMap((j, r) => (Math.abs(vec[r]!) > 0.2 ? [j] : []));
      if (members.length < 2) return;
      const group = members.map((j) => params[j]!);
      flags.push({
        kind: 'collinear',
        keys: group.map((g) => g.key),
        message: collinearMessage(
          group,
          members.map((j) => vec[idx.indexOf(j)]!)
        ),
      });
    });
  }
  return finish(stage, influence, condition, flags, params);
}

/** Labels such as "rate k of runoff" begin sentences, so capitalise them there. */
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function finish(
  stage: 'before' | 'after',
  influence: IdentifiabilityReport['influence'],
  condition: number,
  flags: IdentifiabilityFlag[],
  params: readonly ParamInfo[]
): IdentifiabilityReport {
  const flagged = new Set(flags.flatMap((f) => f.keys));
  return {
    stage,
    influence,
    condition,
    flags: flags.map((f) => ({ ...f, message: cap(f.message) })),
    advice: flags.map((f) => cap(adviceFor({ ...f, message: cap(f.message) }, params))),
    identifiable: params.filter((q) => !flagged.has(q.key)).map((q) => q.key),
  };
}

export interface FittedInfo extends ParamInfo {
  after: number;
  se: number | null;
  interval: [number, number] | null;
}

/**
 * After a fit: the screen at the optimum, plus the uncertainty's warnings.
 * `correlation` is that of the fitted θ (null when JᵀJ was singular).
 */
export function afterFit(
  J: readonly (readonly number[])[],
  fitted: readonly FittedInfo[],
  correlation: readonly (readonly number[])[] | null
): IdentifiabilityReport {
  const base = screen(J, fitted, 'after');
  const flags = [...base.flags];
  const taken = new Set(flags.flatMap((f) => f.keys));
  fitted.forEach((q) => {
    if (taken.has(q.key)) return;
    const rel = q.se !== null && q.after !== 0 ? q.se / Math.abs(q.after) : null;
    const iv = q.interval;
    const span = iv && iv[0] > 0 && iv[1] > 0 ? iv[1] / iv[0] : null;
    if ((rel !== null && rel > REL_SE) || (span !== null && span > SPAN))
      flags.push({
        kind: 'poorly-determined',
        keys: [q.key],
        message:
          span !== null && span > SPAN
            ? `${q.label}'s 95% interval spans a factor of ${Math.round(span)}.`
            : `${q.label}'s standard error is ${Math.round((rel ?? 0) * 100)} % of its value.`,
      });
  });
  if (correlation)
    for (let i = 0; i < fitted.length; i++)
      for (let j = i + 1; j < fitted.length; j++) {
        const r = correlation[i]?.[j] ?? 0;
        const a = fitted[i]!;
        const b = fitted[j]!;
        if (Math.abs(r) <= CORRELATED) continue;
        if (
          flags.some(
            (f) => f.kind === 'collinear' && f.keys.includes(a.key) && f.keys.includes(b.key)
          )
        )
          continue;
        flags.push({
          kind: 'correlated',
          keys: [a.key, b.key],
          message: `${a.label} and ${b.label} are correlated (r = ${r.toFixed(3)}): the data trade one against the other.`,
        });
      }
  return finish('after', base.influence, base.condition, flags, fitted);
}

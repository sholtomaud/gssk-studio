/**
 * Dimensions of UCUM units (issue #62, FR-TYP-002, ADR 0022). A unit code
 * parses to a scale factor and a dimension: exponents over base quantities
 * (length m, mass g, time s, information bit, amount mol, temperature K),
 * plus one base each for an annotation (`{subscription}`) and a currency
 * (`¤AUD`), so a count of subscriptions never silently matches a count of
 * people, nor AUD matches USD. Two units convert when their dimensions are
 * equal; the factor says how.
 *
 * The parser covers the UCUM grammar the studio needs: prefixed atoms,
 * integer exponents (`m3`, `s-1`), `.` and `/` (left to right), whole-number
 * factors and `10*n`, and annotations. It is not the whole of UCUM:
 * parentheses and special units (degrees Celsius, pH) are refused by name.
 */
import type { Carrier, StudioModel } from './types.ts';

export type Dim = Readonly<Record<string, number>>;

export interface Unit {
  /** The unit in coherent base units: 1 kL is 1 m³, factor 1; 1 L is 0.001 m³. */
  factor: number;
  dim: Dim;
}

export type Parsed = { ok: true; unit: Unit } | { ok: false; error: string };

const J: Dim = { g: 1, m: 2, s: -2 };

/** Atoms, with the factor and dimension of one of them, and whether metric prefixes apply. */
const ATOMS: Record<string, { factor: number; dim: Dim; metric: boolean }> = {
  m: { factor: 1, dim: { m: 1 }, metric: true },
  g: { factor: 1, dim: { g: 1 }, metric: true },
  s: { factor: 1, dim: { s: 1 }, metric: true },
  min: { factor: 60, dim: { s: 1 }, metric: false },
  h: { factor: 3600, dim: { s: 1 }, metric: false },
  d: { factor: 86_400, dim: { s: 1 }, metric: false },
  wk: { factor: 604_800, dim: { s: 1 }, metric: false },
  // UCUM's mean Julian month and year.
  mo: { factor: 2_629_800, dim: { s: 1 }, metric: false },
  a: { factor: 31_557_600, dim: { s: 1 }, metric: false },
  L: { factor: 1e-3, dim: { m: 3 }, metric: true },
  l: { factor: 1e-3, dim: { m: 3 }, metric: true },
  t: { factor: 1e6, dim: { g: 1 }, metric: true },
  '[gal_us]': { factor: 3.785411784e-3, dim: { m: 3 }, metric: false },
  // UCUM's international foot, cubic foot and inch (USGS reports ft³/s, ft and in).
  '[ft_i]': { factor: 0.3048, dim: { m: 1 }, metric: false },
  '[cft_i]': { factor: 0.028316846592, dim: { m: 3 }, metric: false },
  '[in_i]': { factor: 0.0254, dim: { m: 1 }, metric: false },
  J: { factor: 1000, dim: J, metric: true },
  W: { factor: 1000, dim: { g: 1, m: 2, s: -3 }, metric: true },
  N: { factor: 1000, dim: { g: 1, m: 1, s: -2 }, metric: true },
  Pa: { factor: 1000, dim: { g: 1, m: -1, s: -2 }, metric: true },
  Hz: { factor: 1, dim: { s: -1 }, metric: true },
  cal: { factor: 4184, dim: J, metric: true },
  eV: { factor: 1.602176634e-16, dim: J, metric: true },
  '[Btu_IT]': { factor: 1_055_055.85262, dim: J, metric: false },
  // Not UCUM (which writes W.h), but common and accepted by the kind check.
  Wh: { factor: 3_600_000, dim: J, metric: true },
  bit: { factor: 1, dim: { bit: 1 }, metric: true },
  By: { factor: 8, dim: { bit: 1 }, metric: true },
  mol: { factor: 1, dim: { mol: 1 }, metric: true },
  K: { factor: 1, dim: { K: 1 }, metric: true },
  '%': { factor: 0.01, dim: {}, metric: false },
  '1': { factor: 1, dim: {}, metric: false },
};

const PREFIXES: Record<string, number> = {
  Y: 1e24,
  Z: 1e21,
  E: 1e18,
  P: 1e15,
  T: 1e12,
  G: 1e9,
  M: 1e6,
  k: 1e3,
  h: 1e2,
  da: 1e1,
  d: 1e-1,
  c: 1e-2,
  m: 1e-3,
  u: 1e-6,
  n: 1e-9,
  p: 1e-12,
  f: 1e-15,
  Ki: 1024,
  Mi: 1024 ** 2,
  Gi: 1024 ** 3,
  Ti: 1024 ** 4,
};

const SPECIAL = new Set(['Cel', '[degF]', '[pH]', 'dB', 'B', 'Np']);

function mul(a: Dim, b: Dim, power = 1): Dim {
  const out: Record<string, number> = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const x = (out[k] ?? 0) + v * power;
    if (x === 0) delete out[k];
    else out[k] = x;
  }
  return out;
}

/** a × bᵖ, as units. */
export function multiply(a: Unit, b: Unit, power = 1): Unit {
  return { factor: a.factor * b.factor ** power, dim: mul(a.dim, b.dim, power) };
}

export function divide(a: Unit, b: Unit): Unit {
  return multiply(a, b, -1);
}

export function sameDim(a: Dim, b: Dim): boolean {
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
}

/** One atom with its prefix, e.g. `kW`, `ms`, `[gal_us]`. */
function atom(code: string): { factor: number; dim: Dim } | undefined {
  const whole = ATOMS[code];
  if (whole) return whole;
  for (const [p, f] of Object.entries(PREFIXES)) {
    if (!code.startsWith(p)) continue;
    const a = ATOMS[code.slice(p.length)];
    if (a?.metric) return { factor: f * a.factor, dim: a.dim };
  }
  return undefined;
}

function term(raw: string): Parsed {
  let t = raw;
  let dim: Dim = {};
  // Annotations: a base of their own, so different counts do not mix.
  const ann = /\{([^{}]*)\}$/.exec(t);
  if (ann) {
    dim = { [`{${ann[1]!.trim().toLowerCase()}}`]: 1 };
    t = t.slice(0, ann.index);
    if (t === '') return { ok: true, unit: { factor: 1, dim } };
  }
  if (/^\d+$/.test(t)) return { ok: true, unit: { factor: Number(t), dim } };
  const pow10 = /^10[*^](-?\d+)$/.exec(t);
  if (pow10) return { ok: true, unit: { factor: 10 ** Number(pow10[1]), dim } };
  const m = /^(.*?[^\d-])(-?\d+)?$/.exec(t);
  if (!m) return { ok: false, error: `“${raw}” is not a UCUM unit` };
  const code = m[1]!;
  const exp = m[2] === undefined ? 1 : Number(m[2]);
  if (SPECIAL.has(code))
    return {
      ok: false,
      error: `“${code}” is a special unit (an offset or logarithm), not checked`,
    };
  const a = atom(code);
  if (!a) return { ok: false, error: `“${code}” is not a UCUM unit the studio knows` };
  return { ok: true, unit: { factor: a.factor ** exp, dim: mul(dim, a.dim, exp) } };
}

/** Parse a UCUM code such as `kW.h`, `m3/s`, `/d` or `{subscription}`. */
export function parseUnit(code: string): Parsed {
  const s = code.trim();
  if (!s) return { ok: false, error: 'no unit given' };
  if (/[()\s]/.test(s))
    return { ok: false, error: `“${s}” uses parentheses or spaces, which the studio cannot read` };
  let unit: Unit = { factor: 1, dim: {} };
  let sign = 1;
  let rest = s;
  if (rest.startsWith('/')) {
    sign = -1;
    rest = rest.slice(1);
  }
  // Split on . and / outside annotations, keeping the operator.
  const parts: { op: 1 | -1; text: string }[] = [];
  let buf = '';
  let depth = 0;
  let op: 1 | -1 = sign as 1 | -1;
  for (const ch of rest) {
    if (ch === '{') depth++;
    if (ch === '}') depth--;
    if (depth === 0 && (ch === '.' || ch === '/')) {
      parts.push({ op, text: buf });
      buf = '';
      op = ch === '/' ? -1 : 1;
    } else buf += ch;
  }
  parts.push({ op, text: buf });
  for (const p of parts) {
    if (!p.text) return { ok: false, error: `“${s}” has an empty term` };
    const r = term(p.text);
    if (!r.ok) return r;
    unit = multiply(unit, r.unit, p.op);
  }
  return { ok: true, unit };
}

export function unitOrUndefined(code: string | undefined): Unit | undefined {
  if (!code) return undefined;
  const r = parseUnit(code);
  return r.ok ? r.unit : undefined;
}

const REL = 1e-9;

/**
 * The factor that turns a value in `from` into the same value in `to`
 * (1 ML → 1000 m³: factor 1000), or undefined when they measure different things.
 */
export function conversionFactor(from: Unit, to: Unit): number | undefined {
  if (!sameDim(from.dim, to.dim)) return undefined;
  const f = from.factor / to.factor;
  return Math.abs(f - 1) < REL ? 1 : f;
}

export function isOne(f: number): boolean {
  return Math.abs(f - 1) < REL;
}

/** What a carrier is measured in, as a unit: its currency or DTI as a base of its own. */
export function carrierUnit(c: Carrier | undefined): Unit | undefined {
  if (!c) return undefined;
  if (c._currency) return { factor: 1, dim: { [`¤${c._currency}`]: 1 } };
  if (c._dti) return { factor: 1, dim: { [`¤${c._dti}`]: 1 } };
  if (c._coin) return { factor: 1, dim: { [`¤${c._coin}`]: 1 } };
  return unitOrUndefined(c.unit);
}

/** UCUM codes offered for the run's time unit. */
export const TIME_UNITS: readonly { code: string; label: string }[] = [
  { code: 's', label: 'second (s)' },
  { code: 'min', label: 'minute (min)' },
  { code: 'h', label: 'hour (h)' },
  { code: 'd', label: 'day (d)' },
  { code: 'wk', label: 'week (wk)' },
  { code: 'mo', label: 'month (mo)' },
  { code: 'a', label: 'year (a)' },
];

/** The run's time unit (`metadata._time_unit`), if it is set and is a time. */
export function timeUnitOf(m: StudioModel): Unit | undefined {
  const u = unitOrUndefined(m.metadata._time_unit);
  return u && sameDim(u.dim, { s: 1 }) ? u : undefined;
}

/** Plural exponents as UCUM writes them: a multiset of codes, e.g. {kL: 1, d: -1}. */
export type Codes = Record<string, number>;

/** `kL/(d.MJ)`-style text for a multiset of unit codes, cancelling what cancels. */
export function formatCodes(c: Codes): string {
  const num = Object.entries(c).filter(([, v]) => v > 0);
  const den = Object.entries(c).filter(([, v]) => v < 0);
  const one = ([k, v]: [string, number]) => (Math.abs(v) === 1 ? k : `${k}${Math.abs(v)}`);
  const top = num.length ? num.map(one).join('.') : '1';
  if (!den.length) return top;
  const bottom = den.map(one).join('.');
  return `${top}/${den.length > 1 ? `(${bottom})` : bottom}`;
}

export function addCodes(a: Codes, code: string, power: number): Codes {
  const out = { ...a };
  const x = (out[code] ?? 0) + power;
  if (x === 0) delete out[code];
  else out[code] = x;
  return out;
}

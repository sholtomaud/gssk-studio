/**
 * Emergy indices (issue #67), as defined by Brown and Ulgiati (1997),
 * "Emergy-based indices and ratios to evaluate sustainability", Ecological
 * Engineering 9, 51–69, after Odum (1996), Environmental Accounting. Inputs
 * are emergy flows (sej per unit time) the person classifies: local
 * renewable R, local non-renewable N, and purchased (fed back from the
 * economy) F. Emergy accounting itself is issue #35; these take its totals.
 */

export interface EmergyInputs {
  renewable: number;
  nonRenewable: number;
  purchased: number;
}

export interface EmergyIndices {
  /** Y = R + N + F. */
  yield: number;
  /** Emergy yield ratio: Y / F. */
  eyr?: number;
  /** Environmental loading ratio: (N + F) / R. */
  elr?: number;
  /** Emergy sustainability index: EYR / ELR. */
  esi?: number;
  /** Emergy investment ratio: F / (R + N). */
  eir?: number;
  /** Percent renewable, as a fraction: R / Y. */
  renewableShare?: number;
}

const div = (a: number, b: number): number | undefined =>
  b === 0 || !Number.isFinite(a / b) ? undefined : a / b;

export function emergyIndices(x: EmergyInputs): EmergyIndices {
  const { renewable: R, nonRenewable: N, purchased: F } = x;
  const Y = R + N + F;
  const eyr = div(Y, F);
  const elr = div(N + F, R);
  const out: EmergyIndices = { yield: Y };
  if (eyr !== undefined) out.eyr = eyr;
  if (elr !== undefined) out.elr = elr;
  const esi = eyr !== undefined && elr !== undefined ? div(eyr, elr) : undefined;
  if (esi !== undefined) out.esi = esi;
  const eir = div(F, R + N);
  if (eir !== undefined) out.eir = eir;
  const share = div(R, Y);
  if (share !== undefined) out.renewableShare = share;
  return out;
}

/** Transformity: emergy per unit of available energy out (sej/J). */
export function transformity(emergy: number, energy: number): number | undefined {
  return div(emergy, energy);
}

/** Specific emergy: emergy per unit mass out (sej/g). */
export function specificEmergy(emergy: number, mass: number): number | undefined {
  return div(emergy, mass);
}

/** Emergy money ratio: an economy's total emergy use over its GDP (sej per currency unit). */
export function emergyMoneyRatio(emergy: number, gdp: number): number | undefined {
  return div(emergy, gdp);
}

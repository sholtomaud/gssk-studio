/**
 * Known interactions (issue #75, ADR 0033): Odum's standard production
 * forms, each with its inputs' energy forms, mechanism class, product and a
 * typical efficiency range (product energy over energy in), with a citation.
 * A starting library; a model can add its own once a pairing passes the checks.
 */
import type { EnergyForm, MechanismClass, Phase } from '../types.ts';

export interface LibraryEntry {
  id: string;
  title: string;
  /** The energy form of each input it needs (one of each, in any order). */
  inputs: EnergyForm[];
  mechanism: MechanismClass;
  /** What it makes. */
  product: string;
  /** The product's phase, when the mechanism changes it. */
  productPhase?: Phase;
  /** Typical product energy over energy in, low to high. */
  efficiency: [number, number];
  citation: string;
}

const MFAS = 'H.T. Odum and E.C. Odum 2000, Modeling for All Scales, Academic Press, ch. 2';
const EA = 'H.T. Odum 1996, Environmental Accounting, Wiley';

export const LIBRARY: readonly LibraryEntry[] = [
  {
    id: 'evaporation',
    title: 'Sun + water → evaporation',
    inputs: ['radiant', 'none'],
    mechanism: 'radiative',
    product: 'water vapour',
    productPhase: 'gas',
    // Latent heat taken up over solar energy absorbed at a wet surface.
    efficiency: [0.2, 0.8],
    citation: MFAS,
  },
  {
    id: 'photosynthesis',
    title: 'Sun + nutrients + water → plant production',
    inputs: ['radiant', 'none', 'none'],
    mechanism: 'biological',
    product: 'biomass',
    // Gross production over incident sunlight; the theoretical ceiling is about 0.046 (C3)
    // and 0.06 (C4): X.-G. Zhu, S.P. Long and D.R. Ort 2008, Curr. Opin. Biotechnol. 19, 153–159.
    efficiency: [0.001, 0.06],
    citation: `${MFAS}; Zhu, Long and Ort 2008`,
  },
  {
    id: 'consumption',
    title: 'Consumer + food → growth',
    inputs: ['chemical', 'chemical'],
    mechanism: 'biological',
    product: 'consumer biomass',
    efficiency: [0.01, 0.3],
    citation: `${MFAS}; ${EA}, ch. 2`,
  },
  {
    id: 'goods',
    title: 'Labour + assets + materials → goods',
    inputs: ['chemical', 'none', 'none'],
    mechanism: 'labour',
    product: 'goods',
    efficiency: [0, 1],
    citation: `${EA}, ch. 11`,
  },
  {
    id: 'engine',
    title: 'Fuel + machine → work',
    inputs: ['chemical', 'none'],
    mechanism: 'heat',
    product: 'mechanical work',
    // Below Carnot; practical engines and turbines run at about 0.2–0.45.
    efficiency: [0.1, 0.45],
    citation: MFAS,
  },
];

/**
 * Entries whose inputs the given energy forms cover (each needed form
 * present), and whose product phase matches when the entry changes phase.
 */
export function matchLibrary(forms: readonly EnergyForm[], productPhase?: Phase): LibraryEntry[] {
  return LIBRARY.filter((e) => {
    const pool = [...forms];
    for (const need of e.inputs) {
      const i = pool.indexOf(need);
      if (i < 0) return false;
      pool.splice(i, 1);
    }
    return !e.productPhase || e.productPhase === productPhase;
  });
}

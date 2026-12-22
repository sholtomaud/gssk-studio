/**
 * Transformity presets for sources and constants (issue #35). Each value
 * names its table, its year and its baseline, because transformities move
 * with the global emergy baseline edition (ADR 0046). Values from a table are
 * marked `checked: false` until someone has compared them with the printed
 * table: the inspector says so beside the value.
 */
export interface TransformityPreset {
  id: string;
  label: string;
  /** Emergy per unit of what it supplies. */
  value: number;
  /** sej/J, sej/g or sej per currency unit. */
  unit: string;
  /** The global emergy baseline the value is on, sej/yr. */
  baseline: string;
  citation: string;
  /** Compared against the printed source by a person. */
  checked: boolean;
}

const ODUM_1996 = 'H.T. Odum 1996, Environmental Accounting, Wiley, Appendix C';
const BASE_1996 = '9.44E24 sej/yr';

export const TRANSFORMITY_PRESETS: readonly TransformityPreset[] = [
  {
    id: 'sunlight',
    label: 'Sunlight',
    value: 1,
    unit: 'sej/J',
    baseline: 'any (solar emjoule by definition)',
    citation: 'Odum 1996, ch. 1: 1 sej/J by definition',
    checked: true,
  },
  {
    id: 'wind',
    label: 'Wind, kinetic energy',
    value: 1496,
    unit: 'sej/J',
    baseline: BASE_1996,
    citation: ODUM_1996,
    checked: false,
  },
  {
    id: 'rain-chemical',
    label: 'Rain, chemical potential',
    value: 18_199,
    unit: 'sej/J',
    baseline: BASE_1996,
    citation: ODUM_1996,
    checked: false,
  },
  {
    id: 'rain-geopotential',
    label: 'Rain, geopotential',
    value: 10_488,
    unit: 'sej/J',
    baseline: BASE_1996,
    citation: ODUM_1996,
    checked: false,
  },
  {
    id: 'coal',
    label: 'Coal',
    value: 39_800,
    unit: 'sej/J',
    baseline: BASE_1996,
    citation: ODUM_1996,
    checked: false,
  },
  {
    id: 'natural-gas',
    label: 'Natural gas',
    value: 48_000,
    unit: 'sej/J',
    baseline: BASE_1996,
    citation: ODUM_1996,
    checked: false,
  },
  {
    id: 'crude-oil',
    label: 'Crude oil',
    value: 54_000,
    unit: 'sej/J',
    baseline: BASE_1996,
    citation: ODUM_1996,
    checked: false,
  },
  {
    id: 'electricity',
    label: 'Electricity',
    value: 160_000,
    unit: 'sej/J',
    baseline: BASE_1996,
    citation: ODUM_1996,
    checked: false,
  },
];

/** The text kept with a value taken from a preset: what, from where, on which baseline. */
export function presetSource(p: TransformityPreset): string {
  return `${p.label}: ${p.value} ${p.unit}, ${p.citation}, baseline ${p.baseline}${p.checked ? '' : ' (not yet checked against the printed table)'}`;
}

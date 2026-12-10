/**
 * A switch's on/off pattern (FR-RES-003, FR-FRC-001, ADR 0023): a forcing on
 * the switch, in the kernel's own vocabulary, saying when it passes flow in
 * place of a sensor. The level is read as the kernel reads a sensor: **on
 * while it is above 0.5**, so a step, square or table of 0s and 1s is off at 0
 * and on at 1.
 *
 * The pinned kernel accepts a forcing on a switch but does not gate by it
 * (kernel request K-12, SPEC §17), so `toKernelModel` compiles the pattern
 * into what it does gate by: a forced constant wired in as the switch's
 * sensor, with threshold 0.5. `tests/kernel/switch-pattern.test.ts` holds the
 * app's on/off to the kernel's flow.
 */
import { evaluateForcing } from './forcing.ts';
import type { Forcing, ModelConfig, Waveform } from './types.ts';

/** On while the pattern's level is strictly above this, as a sensor is read. */
export const PATTERN_THRESHOLD = 0.5;

/** The pattern shapes the inspector offers: on/off in time. */
export const PATTERN_WAVEFORMS = ['step', 'square', 'table'] as const satisfies readonly Waveform[];
export type PatternWaveform = (typeof PATTERN_WAVEFORMS)[number];

export const PATTERN_LABELS: Record<PatternWaveform, string> = {
  step: 'Step: on (or off) from a time',
  square: 'Square: on for a share of each period',
  table: 'Table: on/off times',
};

/** Hidden kernel ids are namespaced as a composite's members are: `{id}__{member}`. */
const hidden = (id: string, member: string) => `${id.slice(0, 29)}__${member}`;

/** The hidden constant that carries a switch's pattern into the kernel. */
export function patternNodeId(switchId: string): string {
  return hidden(switchId, 'pattern');
}

/** The hidden flow that wires the pattern in as the switch's sensor. */
export function patternEdgeId(switchId: string): string {
  return hidden(switchId, 'pattern_in');
}

/** The pattern's level at t, by the kernel's formulas. */
export function patternLevel(f: Forcing, t: number, cfg: ModelConfig): number {
  return evaluateForcing(f, t, cfg);
}

/** Whether the pattern has the switch on at t. */
export function patternOn(f: Forcing, t: number, cfg: ModelConfig): boolean {
  return patternLevel(f, t, cfg) > PATTERN_THRESHOLD;
}

/** Off and on as a square wave's mean and amplitude. */
const SQUARE_01 = { mean: 0.5, amplitude: 0.5 } as const;

/** A first pattern of each shape, over the run. */
export function defaultPattern(waveform: PatternWaveform, cfg: ModelConfig): Forcing {
  const span = cfg.t_end - cfg.t_start;
  const mid = cfg.t_start + span / 2;
  switch (waveform) {
    case 'step':
      return { waveform, t_on: mid, v0: 0, v1: 1 };
    case 'square':
      return { waveform, ...SQUARE_01, period: span / 4, duty: 0.5 };
    case 'table':
      return {
        waveform,
        times: [cfg.t_start, cfg.t_start + span / 4, mid, cfg.t_start + (3 * span) / 4],
        values: [0, 1, 0, 1],
        interpolation: 'step',
        extrapolation: 'hold',
      };
  }
}

/** Whether a step pattern turns the switch off at t_on (rather than on). */
export function stepTurnsOff(f: Forcing): boolean {
  return (f.v0 ?? 0) > PATTERN_THRESHOLD && !((f.v1 ?? 0) > PATTERN_THRESHOLD);
}

/**
 * A repeating on/off table from intervals within one cycle: `[on, off]`
 * pairs, increasing, all within [0, period].
 */
export function onOffTable(period: number, intervals: readonly [number, number][]): Forcing {
  const times: number[] = [0];
  const values: number[] = [0];
  for (const [on, off] of intervals) {
    if (on === times.at(-1)) values[values.length - 1] = 1;
    else {
      times.push(on);
      values.push(1);
    }
    times.push(off);
    values.push(0);
  }
  if (times.at(-1) !== period) {
    times.push(period);
    values.push(values[0]!);
  } else values[values.length - 1] = values[0]!;
  return { waveform: 'table', times, values, interpolation: 'step', extrapolation: 'cycle' };
}

export interface PatternExample {
  id: string;
  label: string;
  /** What the shape is, in words, with its time unit. */
  description: string;
  /** The published profile its shape follows (NFR-HON-001); the numbers here are synthetic. */
  source: { title: string; url: string };
  forcing: Forcing;
}

const DAY = 24;
const WEEK = 7 * DAY;

/** Weekday mornings and evenings, longer and later at the weekend (days 5 and 6). */
function waterWeek(): [number, number][] {
  const out: [number, number][] = [];
  for (let d = 0; d < 7; d++) {
    const at = d * DAY;
    const daily: [number, number][] =
      d < 5
        ? [
            [6.5, 7.5],
            [18, 19.5],
          ]
        : [
            [8, 10],
            [12, 13],
            [18, 20],
          ];
    for (const [on, off] of daily) out.push([at + on, at + off]);
  }
  return out;
}

/**
 * Example patterns (issue #71), each synthetic: the shape follows a published
 * profile, the numbers are round illustrative values, not data from it
 * (NFR-PRIV-002). Times are in hours.
 */
export const PATTERN_EXAMPLES: readonly PatternExample[] = [
  {
    id: 'light',
    label: 'Light switch over a day',
    description:
      'Example, synthetic, in hours: on from 06:00 to 07:30 and from 17:30 to 23:00, repeating every 24 h.',
    source: {
      title: 'Household Electricity Survey: lighting report (DECC, Defra and Energy Saving Trust)',
      url: 'https://assets.publishing.service.gov.uk/media/5a7dbc54e5274a5eaea66049/Lighting_Report.pdf',
    },
    forcing: onOffTable(DAY, [
      [6, 7.5],
      [17.5, 23],
    ]),
  },
  {
    id: 'fridge',
    label: 'Fridge compressor duty cycle',
    description:
      'Example, synthetic, in hours: the compressor runs for about a third of each 45-minute cycle (duty 0.35).',
    source: {
      title:
        'An experimental analysis of cycling losses in domestic refrigerator-freezers (OSTI 345262)',
      url: 'https://www.osti.gov/biblio/345262',
    },
    forcing: { waveform: 'square', ...SQUARE_01, period: 0.75, duty: 0.35 },
  },
  {
    id: 'smelter',
    label: 'Aluminium smelter with demand response',
    description:
      'Example, synthetic, in hours: runs continuously, off for two evening hours on two days of each week when the grid asks.',
    source: {
      title: 'Alcoa and Oak Ridge National Laboratory: demand response white paper (2009)',
      url: 'https://www.energy.gov/sites/prod/files/2015/04/f21/Alcoa%20%26%20ORNL%20Demand%20Response%20White%20Paper%20-%20Jan.%202009.pdf',
    },
    forcing: {
      waveform: 'table',
      times: [0, 2 * DAY + 17, 2 * DAY + 19, 4 * DAY + 17, 4 * DAY + 19, WEEK],
      values: [1, 0, 1, 0, 1, 1],
      interpolation: 'step',
      extrapolation: 'cycle',
    },
  },
  {
    id: 'water',
    label: 'Household water use over a week',
    description:
      'Example, synthetic, in hours: taps on in weekday morning and evening peaks, longer and later at the weekend (days 6 and 7), repeating every week.',
    source: {
      title:
        'Residential End Uses of Water, Version 2 (DeOreo et al., Water Research Foundation, 2016)',
      url: 'https://hero.epa.gov/reference/5915146',
    },
    forcing: onOffTable(WEEK, waterWeek()),
  },
];

export function patternExample(id: string): PatternExample | undefined {
  return PATTERN_EXAMPLES.find((x) => x.id === id);
}

/** A one-line summary in on/off terms, for the canvas tooltip and the inspector. */
export function describePattern(f: Forcing): string {
  const n = (v: number | undefined) => (v === undefined ? '?' : String(+v.toPrecision(4)));
  switch (f.waveform) {
    case 'step':
      return `${stepTurnsOff(f) ? 'off' : 'on'} from t ${f.t_on === undefined ? 'start' : n(f.t_on)}`;
    case 'square':
      return `on for ${n((f.duty ?? 0.5) * 100)}% of every ${n(f.period)}`;
    case 'table': {
      const on = (f.values ?? []).filter((v) => v > PATTERN_THRESHOLD).length;
      return `table of ${f.times?.length ?? 0} points, ${on} on${f.extrapolation === 'cycle' ? ', repeating' : ''}`;
    }
    default:
      return `${f.waveform}, on above ${PATTERN_THRESHOLD}`;
  }
}

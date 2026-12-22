#!/usr/bin/env node
/**
 * Builds the physiological building blocks (issue #44, ADR 0017):
 * node blocks/physio/build.ts. Each block's structure is a published model's
 * equations drawn in Odum's symbols; each test reproduces that model's closed
 * form, computed here from the same equations, so a test checks the drawing
 * against the paper's mathematics rather than against a number typed in.
 *
 * Parameter values are typical magnitudes of the kind the cited papers report.
 * They were not checked against the papers in the session that wrote them,
 * so every one is marked an assumption (`by: "user"`, with why), never cited
 * data: calibrate them to a person's own measurements (issue #46).
 *
 * No block claims clinical validity.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import {
  BLOCK_FORMAT,
  BLOCK_FORMAT_VERSION,
  serialiseBlock,
  type Block,
  type BlockTest,
} from '../../src/model/blocks.ts';
import type { ModelEdge, ModelNode, NodeType, Provenance } from '../../src/model/types.ts';

const AT = '2026-12-21T00:00:00.000Z';
const NOT_CHECKED = 'Typical magnitude for this model; not yet checked against the source table.';

const node = (
  id: string,
  type: NodeType,
  value: number,
  x: number,
  y: number,
  label: string,
  extra: Partial<ModelNode> = {}
): ModelNode => ({ id, type, value, visual: { x, y, label }, ...extra });

const flow = (
  id: string,
  origin: string,
  target: string,
  logic: ModelEdge['logic'],
  k: number,
  control?: string,
  carrier?: string
): ModelEdge => ({
  id,
  origin,
  target,
  logic,
  params: { k, ...(control ? { control_node: control } : {}) },
  ...(carrier ? { carrier } : {}),
});

const assumed = (cite: string, why = NOT_CHECKED): Provenance => ({
  by: 'user',
  at: AT,
  why,
  cite,
});
const structural = (why: string): Provenance => ({ by: 'user', at: AT, why });

const range = (t0: number, t1: number, step: number) => {
  const out: number[] = [];
  for (let t = t0; t <= t1 + 1e-9; t += step) out.push(Math.round(t * 1e6) / 1e6);
  return out;
};

function block(b: Omit<Block, 'format' | 'format_version'>): Block {
  return { format: BLOCK_FORMAT, format_version: BLOCK_FORMAT_VERSION, ...b };
}

// ---- W′ balance --------------------------------------------------------------

/**
 * Skiba's W′ balance in its differential form, as W′ expended:
 *   dW′exp/dt = max(0, P − CP) − W′exp · max(0, CP − P) / W′0
 * W′ balance is W′0 − W′exp. Power above critical power draws W′ down one for
 * one; below it, W′ recovers in proportion to how far below CP the power is.
 *
 * The recovery's max(0, CP − P) is a level the kernel's logics cannot hold
 * directly, so a fast storage tracks it with a 1 s time constant (k = 1 /s):
 * an approximation, a lag of about a second against recovery times of
 * minutes, and it is said so in the block.
 */
const CP = 250; // W
const W0 = 20000; // J
const TRACK = 1; // 1/s

function wPrime(): Block {
  const above = 400;
  const below = 150;
  // Work at 400 W for 60 s, then recover at 150 W for 600 s.
  const power = {
    waveform: 'table' as const,
    times: [0, 60],
    values: [above, below],
    interpolation: 'step' as const,
    extrapolation: 'hold' as const,
  };
  // Closed forms: linear draw-down, then exponential recovery at rate (CP − P)/W′0.
  const drawn = (above - CP) * 60;
  const depletion = range(0, 60, 10).map((t) => (above - CP) * t);
  const tRec = range(120, 600, 60);
  const recovery = tRec.map((t) => drawn * Math.exp(-((CP - below) / W0) * (t - 60)));
  const tests: BlockTest[] = [
    {
      id: 'skiba-closed-form',
      label: 'Above CP, then recovery below it',
      source:
        'Closed form of the model: W′exp = (P − CP)·t above CP, then W′exp(60)·e^(−(CP − P)(t − 60)/W′0) below it (Skiba et al. 2015).',
      config: { t_start: 0, t_end: 600, dt: 0.1, method: 'rk4' },
      forcing: { 'node:power': power },
      observations: [
        { target: 'w_exp', times: range(0, 60, 10), values: depletion, unit: 'J' },
        { target: 'w_exp', times: tRec, values: recovery, unit: 'J' },
      ],
      // The tracker's 1 s lag costs about 15 J RMS against a W′exp of 9 kJ (0.2 %).
      fitness: { stat: 'rmse', max: 30 },
    },
  ];
  return block({
    id: 'physio/exercise/w-prime-balance',
    version: '0.1.0',
    name: 'W′ balance',
    description:
      'W′ (the work capacity above critical power) drawn down above critical power and recovered below it, after Skiba’s W′ balance in its differential form. Model time is seconds; power in watts, W′ in joules. For a handgrip critical-force test, read force for power and impulse for work.',
    references: [
      'Skiba PF, Chidnok W, Vanhatalo A, Jones AM (2012). Modeling the expenditure and reconstitution of work capacity above critical power. Med Sci Sports Exerc 44(8):1526–1532.',
      'Skiba PF, Fulford J, Clarke DC, Vanhatalo A, Jones AM (2015). Intramuscular determinants of the ability to recover work capacity above critical power. Eur J Appl Physiol 115(4):703–713.',
      'Monod H, Scherrer J (1965). The work capacity of a synergic muscular group. Ergonomics 8(3):329–338.',
    ],
    population:
      'Healthy, recreationally active or trained adults in laboratory cycling tests; not patients, children or older adults. Not a clinical model.',
    time_unit: 's',
    config: { t_start: 0, t_end: 600, dt: 0.1, method: 'rk4' },
    nodes: [
      node('power', 'source', CP, 0, 0, 'Power', { forcing: power }),
      node('cp', 'constant', CP, 0, 220, 'Critical power'),
      node('w_exp', 'storage', 0, 260, 0, 'W′ expended', {
        visual: { x: 260, y: 0, label: 'W′ expended', capacity: W0 },
      }),
      node('deficit', 'storage', 0, 260, 220, 'Below CP'),
      node('recovered', 'sink', 0, 480, 0, 'W′ recovered'),
      node('tracked', 'sink', 0, 480, 220, 'Tracker out'),
    ],
    edges: [
      flow('draw', 'power', 'w_exp', 'subtract', 1, 'cp'),
      flow('recover', 'w_exp', 'recovered', 'interaction', 1 / W0, 'deficit'),
      flow('track_in', 'cp', 'deficit', 'subtract', TRACK, 'power'),
      flow('track_out', 'deficit', 'tracked', 'linear', TRACK),
    ],
    ports: [
      { node: 'power', label: 'Power', direction: 'out' },
      { node: 'w_exp', label: 'W′ expended', direction: 'both' },
    ],
    provenance: {
      'node:power:value': structural(
        'Held at critical power until a forcing (the session’s power) drives it.'
      ),
      'node:power:forcing': structural('A synthetic test session: 60 s above CP, then recovery.'),
      'node:cp:value': assumed('Skiba et al. 2012, critical power of trained cyclists'),
      'node:w_exp:value': structural('Starts fully recovered: nothing expended.'),
      'node:w_exp:capacity': assumed('Skiba et al. 2012, W′ of trained cyclists (W′0)'),
      'node:deficit:value': structural('Starts at zero: the tracker settles within seconds.'),
      'edge:draw:params.k': structural(
        'One joule of W′ per joule above CP: the model’s definition.'
      ),
      'edge:recover:params.k': assumed(
        'Skiba et al. 2015: recovery rate is (CP − P)/W′0, so k = 1/W′0'
      ),
      'edge:track_in:params.k': structural(
        'Tracker time constant 1 s: fast against recovery, slow enough for dt = 0.1 s.'
      ),
      'edge:track_out:params.k': structural('Tracker time constant 1 s, equal to its inflow’s.'),
    },
    measures: [
      {
        column: 'power_W',
        target: 'node:power:forcing',
        unit: 'W',
        label: 'Power (or force for a handgrip test)',
      },
      { column: 'w_prime_expended_J', target: 'w_exp', unit: 'J', label: 'W′ expended' },
    ],
    tests,
  });
}

// ---- heart-rate kinetics -------------------------------------------------------

/**
 * First-order heart-rate kinetics: HR approaches its steady state for the work
 * rate, HR0 + g·P, with time constant τ. The same τ for on- and off-kinetics.
 *   dHR/dt = (HR0 + g·P − HR)/τ
 */
const HR0 = 70; // beats/min
const GAIN = 0.3; // (beats/min)/W
const TAU = 40; // s

function hrKinetics(): Block {
  const P = 200;
  const power = { waveform: 'step' as const, t_on: 60, v0: 0, v1: P };
  const times = range(0, 600, 20);
  const hr = times.map((t) => (t < 60 ? HR0 : HR0 + GAIN * P * (1 - Math.exp(-(t - 60) / TAU))));
  return block({
    id: 'physio/exercise/heart-rate-kinetics',
    version: '0.1.0',
    name: 'Heart-rate kinetics',
    description:
      'Heart rate approaching the steady state for the work rate (resting rate plus a gain times power) with a first-order time constant, on and off. Model time is seconds; heart rate in beats per minute.',
    references: [
      'Hickson RC, Bomze HA, Holloszy JO (1978). Faster adjustment of O2 uptake to the energy requirement of exercise in the trained state. J Appl Physiol 44(6):877–881.',
      'Stirling JR, Zakynthinaki MS, Saltin B (2005). A model of heart rate kinetics in response to exercise. J Nonlinear Math Phys 12(Suppl 2):718–731.',
    ],
    population:
      'Healthy adults in moderate, steady cycling below the lactate threshold; not heavy or severe exercise, where a slow component adds to the response.',
    time_unit: 's',
    config: { t_start: 0, t_end: 600, dt: 0.1, method: 'rk4' },
    nodes: [
      node('rest', 'constant', HR0, 0, 0, 'Resting heart rate'),
      node('power', 'source', 0, 0, 220, 'Power', { forcing: power }),
      node('hr', 'storage', HR0, 260, 100, 'Heart rate'),
      node('settle', 'sink', 0, 480, 100, 'Settling'),
    ],
    edges: [
      flow('rest_drive', 'rest', 'hr', 'linear', 1 / TAU),
      flow('work_drive', 'power', 'hr', 'linear', GAIN / TAU),
      flow('relax', 'hr', 'settle', 'linear', 1 / TAU),
    ],
    ports: [
      { node: 'power', label: 'Power', direction: 'out' },
      { node: 'hr', label: 'Heart rate', direction: 'both' },
    ],
    provenance: {
      'node:rest:value': assumed('Typical resting heart rate of healthy adults'),
      'node:power:value': structural('No work before the forcing drives it.'),
      'node:power:forcing': structural('A synthetic test: a 200 W step at 60 s.'),
      'node:hr:value': structural('Starts at rest.'),
      'edge:rest_drive:params.k': assumed(
        'Stirling et al. 2005: 1/τ, τ ≈ 30–60 s for moderate work'
      ),
      'edge:work_drive:params.k': assumed(
        'g/τ, with g ≈ 0.3 (beats/min)/W for a trained adult on a cycle ergometer'
      ),
      'edge:relax:params.k': assumed(
        'Stirling et al. 2005: 1/τ, equal to the drive’s, for a first-order response'
      ),
    },
    measures: [
      { column: 'power_W', target: 'node:power:forcing', unit: 'W', label: 'Power' },
      { column: 'heart_rate_bpm', target: 'hr', unit: '/min', label: 'Heart rate' },
    ],
    tests: [
      {
        id: 'step-response',
        label: 'A step in work rate',
        source: 'Closed form of the model: HR = HR0 + g·P·(1 − e^(−(t − t_on)/τ)).',
        observations: [{ target: 'hr', times, values: hr, unit: '/min' }],
        fitness: { stat: 'rmse', max: 0.05 },
      },
    ],
  });
}

// ---- glucose–insulin minimal model ------------------------------------------------

/**
 * Bergman's minimal model of glucose kinetics:
 *   dG/dt = −(p1 + X)·G + p1·Gb
 *   dX/dt = −p2·X + p3·(I − Ib)
 * with plasma insulin I given (a forcing). The kernel's flows do not run
 * backwards, so insulin action is driven by max(0, I − Ib): insulin below
 * basal does not make X negative. A difference from the paper, said here.
 */
const P1 = 0.03; // /min
const P2 = 0.02; // /min
const P3 = 1e-5; // /min² per µU/mL
const GB = 90; // mg/dL
const IB = 7; // µU/mL

function minimalModel(): Block {
  const G0 = 280;
  const dI = 50;
  const insulin = { waveform: 'step' as const, t_on: 0, v0: IB + dI, v1: IB + dI };
  const times = range(0, 180, 10);
  const xs = times.map((t) => ((P3 * dI) / P2) * (1 - Math.exp(-P2 * t)));
  // With basal insulin X stays 0 and G returns to Gb exponentially at p1.
  const gBasal = times.map((t) => GB + (G0 - GB) * Math.exp(-P1 * t));
  return block({
    id: 'physio/metabolism/glucose-minimal-model',
    version: '0.1.0',
    name: 'Glucose–insulin minimal model',
    description:
      'Plasma glucose returns to its basal level by its own effectiveness (p1) and by remote insulin action X, which builds up while insulin is above basal. Model time is minutes; glucose in mg/dL, insulin in µU/mL.',
    references: [
      'Bergman RN, Ider YZ, Bowden CR, Cobelli C (1979). Quantitative estimation of insulin sensitivity. Am J Physiol 236(6):E667–E677.',
      'Bergman RN, Phillips LS, Cobelli C (1981). Physiologic evaluation of factors controlling glucose tolerance in man. J Clin Invest 68(6):1456–1467.',
    ],
    population:
      'Dogs (1979) and healthy adults in intravenous glucose tolerance tests (1981); not people with diabetes on treatment, and not meals or continuous glucose data without recalibration.',
    time_unit: 'min',
    config: { t_start: 0, t_end: 180, dt: 0.05, method: 'rk4' },
    nodes: [
      node('basal', 'constant', GB, 0, 0, 'Basal glucose'),
      node('glucose', 'storage', G0, 260, 0, 'Plasma glucose'),
      node('used', 'sink', 0, 520, 0, 'Glucose taken up'),
      node('insulin', 'source', IB, 0, 240, 'Plasma insulin'),
      node('basal_insulin', 'constant', IB, 0, 400, 'Basal insulin'),
      node('action', 'storage', 0, 260, 240, 'Insulin action X'),
      node('cleared', 'sink', 0, 520, 240, 'Action cleared'),
    ],
    edges: [
      flow('return', 'basal', 'glucose', 'linear', P1),
      flow('effectiveness', 'glucose', 'used', 'linear', P1),
      flow('insulin_uptake', 'glucose', 'used', 'interaction', 1, 'action'),
      flow('act', 'insulin', 'action', 'subtract', P3, 'basal_insulin'),
      flow('clear', 'action', 'cleared', 'linear', P2),
    ],
    ports: [
      { node: 'glucose', label: 'Plasma glucose', direction: 'both' },
      { node: 'insulin', label: 'Plasma insulin', direction: 'out' },
    ],
    provenance: {
      'node:basal:value': assumed('Bergman et al. 1981, fasting glucose of healthy adults'),
      'node:glucose:value': structural('A synthetic test: glucose raised by an intravenous bolus.'),
      'node:insulin:value': assumed('Bergman et al. 1981, fasting insulin of healthy adults'),
      'node:basal_insulin:value': assumed('Bergman et al. 1981, fasting insulin of healthy adults'),
      'node:action:value': structural('No insulin action above basal at the start.'),
      'edge:return:params.k': assumed('Bergman et al. 1981, glucose effectiveness p1'),
      'edge:effectiveness:params.k': assumed(
        'Bergman et al. 1981, glucose effectiveness p1 (equal to the return’s)'
      ),
      'edge:insulin_uptake:params.k': structural('The model’s X·G term: k = 1.'),
      'edge:act:params.k': assumed('Bergman et al. 1981, p3 (insulin sensitivity is p3/p2)'),
      'edge:clear:params.k': assumed('Bergman et al. 1981, p2'),
    },
    measures: [
      {
        column: 'glucose_mg_dL',
        target: 'glucose',
        unit: 'mg/dL',
        label: 'Plasma or interstitial glucose',
      },
      {
        column: 'insulin_uU_mL',
        target: 'node:insulin:forcing',
        unit: 'u[IU]/mL',
        label: 'Plasma insulin',
      },
    ],
    tests: [
      {
        id: 'basal-insulin',
        label: 'Glucose falls back with insulin at basal',
        source: 'Closed form of the model with I = Ib: X = 0, G = Gb + (G0 − Gb)·e^(−p1·t).',
        observations: [{ target: 'glucose', times, values: gBasal, unit: 'mg/dL' }],
        fitness: { stat: 'rmse', max: 0.01 },
      },
      {
        id: 'insulin-action',
        label: 'Insulin action under a step in insulin',
        source: 'Closed form of the model: X = (p3·ΔI/p2)·(1 − e^(−p2·t)).',
        forcing: { 'node:insulin': insulin },
        observations: [{ target: 'action', times, values: xs }],
        fitness: { stat: 'rmse', max: 1e-6 },
      },
    ],
  });
}

// ---- thermoregulation ---------------------------------------------------------------

/**
 * Two-compartment heat balance, core and shell, with heat contents
 * H = C·T (kJ, from 0 °C):
 *   dHc/dt = M − K·(Tc − Ts)
 *   dHs/dt = K·(Tc − Ts) − h·(Ts − Ta)
 * Conduction core ↔ shell is two flows, K/Cc·Hc out of the core and K/Cs·Hs
 * back, so it is exact for unequal heat capacities; loss to the air is
 * h/Cs·Hs out and h·Ta in. No sweating or shivering: passive only.
 */
const CC = 200; // kJ/°C, core (about 70 % of a 70 kg body at 3.5 kJ/(kg·°C) is 170; rounded)
const CS = 50; // kJ/°C, shell
const K = 0.8; // kJ/(min·°C)
const H = 0.25; // kJ/(min·°C)
const M = 5; // kJ/min, about 83 W at rest
const TA = 25; // °C

function thermo(): Block {
  // Steady state: Ts = Ta + M/h, Tc = Ts + M/K.
  const ts = TA + M / H;
  const tc = ts + M / K;
  const times = range(19000, 20000, 100);
  return block({
    id: 'physio/thermal/two-compartment',
    version: '0.1.0',
    name: 'Core and shell heat balance',
    description:
      'A passive two-compartment heat balance: metabolic heat into the core, conducted to the shell, and lost from the shell to the air. Model time is minutes; heat contents in kJ from 0 °C, so a temperature is a content divided by its heat capacity.',
    references: [
      'Stolwijk JAJ, Hardy JD (1966). Temperature regulation in man: a theoretical study. Pflügers Arch 291(2):129–162.',
      'Gagge AP, Stolwijk JAJ, Nishi Y (1971). An effective temperature scale based on a simple model of human physiological regulatory response. ASHRAE Trans 77(1):247–262.',
    ],
    population:
      'Resting adults in still air, with the active controls (sweating, shivering, blood flow to the skin) left out; not exercise, heat stress or illness.',
    time_unit: 'min',
    config: { t_start: 0, t_end: 20000, dt: 1, method: 'rk4' },
    nodes: [
      node('metabolism', 'source', M, 0, 0, 'Metabolic heat'),
      node('core', 'storage', CC * 37, 260, 0, 'Core heat'),
      node('shell', 'storage', CS * 33, 260, 240, 'Shell heat'),
      node('air', 'constant', TA, 0, 240, 'Air temperature'),
      node('lost', 'sink', 0, 520, 240, 'Heat lost to the air'),
    ],
    edges: [
      flow('produce', 'metabolism', 'core', 'constant', M),
      flow('conduct_out', 'core', 'shell', 'linear', K / CC),
      flow('conduct_back', 'shell', 'core', 'linear', K / CS),
      flow('lose', 'shell', 'lost', 'linear', H / CS),
      flow('gain', 'air', 'shell', 'linear', H),
    ],
    ports: [
      { node: 'core', label: 'Core heat', direction: 'both' },
      { node: 'shell', label: 'Shell heat', direction: 'both' },
    ],
    provenance: {
      'node:metabolism:value': assumed('Resting metabolic heat of an adult, about 80 W'),
      'node:core:value': structural('Starts at 37 °C: CC × 37.'),
      'node:shell:value': structural('Starts at 33 °C: CS × 33.'),
      'node:air:value': structural('A synthetic test: still air at 25 °C.'),
      'edge:produce:params.k': assumed('Resting metabolic heat of an adult, about 80 W'),
      'edge:conduct_out:params.k': assumed(
        'Stolwijk & Hardy 1966: K/Cc, core–shell conductance over core heat capacity'
      ),
      'edge:conduct_back:params.k': assumed(
        'Stolwijk & Hardy 1966: K/Cs, the same conductance over shell heat capacity'
      ),
      'edge:lose:params.k': assumed(
        'Gagge et al. 1971: h/Cs, skin-to-air conductance over shell heat capacity'
      ),
      'edge:gain:params.k': assumed('Gagge et al. 1971: h, skin-to-air conductance'),
    },
    measures: [
      {
        column: 'core_heat_kJ',
        target: 'core',
        unit: 'kJ',
        label: `Core temperature × ${CC} kJ/°C`,
      },
      {
        column: 'shell_heat_kJ',
        target: 'shell',
        unit: 'kJ',
        label: `Skin temperature × ${CS} kJ/°C`,
      },
    ],
    tests: [
      {
        id: 'steady-state',
        label: 'Settles where heat in equals heat out',
        source: 'Steady state of the model: Ts = Ta + M/h, Tc = Ts + M/K.',
        observations: [
          { target: 'core', times, values: times.map(() => CC * tc), unit: 'kJ' },
          { target: 'shell', times, values: times.map(() => CS * ts), unit: 'kJ' },
        ],
        fitness: { stat: 'rmse', max: 0.5 },
      },
    ],
  });
}

/** Every physiological block, as this script builds it. */
export function physioBlocks(): Block[] {
  return [wPrime(), hrKinetics(), minimalModel(), thermo()];
}

const here = new URL('./', import.meta.url);
if (process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url)
  for (const b of physioBlocks()) {
    const name = b.id.split('/').pop()!;
    const dir = new URL(`${name}/`, here);
    mkdirSync(dir, { recursive: true });
    writeFileSync(new URL(`${name}.gssk-block.json`, dir), serialiseBlock(b));
    console.log(`wrote ${name}`);
  }

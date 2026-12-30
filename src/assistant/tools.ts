/**
 * The assistant's tools (M12, ADR 0016): thin wrappers over the app's own
 * model operations, with strict JSON Schemas a provider can call. DOM-free,
 * so they are unit-tested against the real operations.
 *
 * Tools act on a draft: the model as it was when the turn began, with this
 * turn's edits applied in order, so a later call can wire what an earlier one
 * added. Nothing reaches the person's model until they apply the turn's card.
 * Every input the assistant sets is marked (NFR-HON-002). A refused edit is
 * answered with the reason, and every edit with the checks' own messages, so
 * the model learns what is valid from the app.
 */
import { equationsLatex, modelEquations, parameterTableLatex } from '../model/equations.ts';
import { CATALOGUE, isNodeType, logicFor, PALETTE, symbolFor } from '../model/catalogue.ts';
import {
  addCarrier,
  declaredCarrier,
  findCarrier,
  isCurrency,
  kindOf,
  kindOfCarrierId,
  unitOf,
} from '../model/carriers.ts';
import { REFERENCE, referenceEntry, SOURCES } from './odum.ts';
import { isMetricKind, METRIC_KINDS } from '../metrics/catalogue.ts';
import { addMetric, evaluateMetric } from '../metrics/evaluate.ts';
import {
  addControl,
  createProcess,
  describeProcess,
  findProcess,
  flowToProcess,
  pathways,
  processesOf,
  processGaps,
  processOfEdge,
  removeProcess,
} from '../model/processes.ts';
import { diagramView, findGroup, groupNodes, groupOfNode, setCollapsed } from '../model/groups.ts';
import { toKernelModel } from '../model/kernel-json.ts';
import {
  addNode,
  connect,
  findEdge,
  findNode,
  moveNode,
  removeEdge,
  removeNode,
  updateEdge,
  updateNode,
} from '../model/ops.ts';
import {
  compareInputs,
  inputKey,
  markInputs,
  marksFor,
  type InputField,
} from '../model/provenance.ts';
import type { CalibrationOptions, CalibrationResult } from '../fit/calibrate.ts';
import type { ForecastOptions, ForecastResult } from '../fit/forecast.ts';
import { evaluateAcceptance, type RunLike } from '../fit/acceptance.ts';
import { addCriteria } from '../model/acceptance.ts';
import type { AcceptanceCriterion, AcceptanceStatistic } from '../model/types.ts';
import {
  addCounterFlow,
  partnerOf,
  toggleTransaction,
  transactionOf,
  updateTransaction,
} from '../model/transactions.ts';
import {
  CARRIER_ROLES,
  type CarrierRole,
  cloneModel,
  EDGE_LOGICS,
  type EdgeLogic,
  ENERGY_FORMS,
  type EnergyForm,
  MECHANISM_CLASSES,
  type MechanismClass,
  type MetricDefinition,
  type ModelNode,
  PHASES,
  type Phase,
  type Point,
  type Provenance,
  type StudioModel,
} from '../model/types.ts';
import { checkInteraction, parseFormula, parseMechanism } from '../model/interactions/check.ts';
import { hasErrors, validate } from '../model/validate.ts';
import { rateUnit } from '../model/unit-checks.ts';
import { TIME_UNITS } from '../model/units.ts';
import { layoutIssues, placeAdded, placeBeside, tidyLayout } from '../diagram/layout.ts';
import { BUILD_TOOLS, runBuildTool } from './build-tools.ts';
import { DATA_TOOLS, describeBindings, runDataTool, type DataAccess } from './data-tools.ts';
import {
  n,
  num,
  oneOf,
  optNum,
  optOneOf,
  optStr,
  refuse,
  Refused,
  s,
  schema,
  str,
  type Args,
  type ToolSpec,
} from './tool-schema.ts';

export type { JsonSchema, ToolSpec } from './tool-schema.ts';

/** What a run tool reports: the kernel's numbers, with the run's identity (NFR-HON-001). */
export interface RunSummary {
  /** The first 12 hex digits of the model hash: the run's identity in the manifest. */
  runId: string;
  steps: number;
  method: string;
  assumedInputs: number;
  solverConfident: boolean;
  /** What the solver diagnostics mean, in words: an RK4 fallback or a blow-up, and why (issue #36). */
  solver?: string;
  /** Each node's level at the end of the run. */
  final: Record<string, number>;
}

/** A turn's working state. */
export interface ToolContext {
  /** The draft the turn's edits build up, starting from the person's model. */
  draft: StudioModel;
  /** One line per edit, for the card the person applies or discards. */
  steps: string[];
  /** Who is setting values, for their marks. */
  author: Pick<Provenance, 'provider' | 'model'>;
  /** Run a model on the kernel (the app's worker); absent in contexts that cannot run. */
  run?: (m: StudioModel) => Promise<RunSummary>;
  /** The last run in this conversation, if any. */
  lastRun?: RunSummary;
  /** Run a model and keep its series, for compute_metric (issue #67) and the acceptance criteria (#58). */
  runSeries?: (m: StudioModel) => Promise<RunLike>;
  /** Calibrate rates to the model's observations on the kernel (the app's worker, ADR 0008). */
  calibrate?: (
    m: StudioModel,
    edgeIds: string[],
    maxIterations: number
  ) => Promise<CalibrationResult>;
  /**
   * Calibrate the rates, then forecast with bands on the kernel (#64), without
   * changing the draft.
   */
  forecast?: (
    m: StudioModel,
    edgeIds: string[],
    calibration: CalibrationOptions,
    options: ForecastOptions
  ) => Promise<ForecastResult>;
  /** Check and run an Energese script in the script sandbox (ADR 0013), building on `previous`. */
  runEnergese?: (source: string, previous: StudioModel) => Promise<EnergeseOutcome>;
  /** The person's data sources, through the data egress gate (issue #53); absent where none can be reached. */
  data?: DataAccess;
  /** The last calibration this turn, and the draft it produced (#58: identifiability, parsimony). */
  lastCalibration?: { model: StudioModel; result: CalibrationResult };
  now?: () => string;
  /** Symbols added this turn without a position: placed by rank when the turn ends (issue #31). */
  unplaced?: Set<string>;
}

/**
 * Place the symbols the turn added without a position around the fixed ones
 * (issue #31), as one step. Leaves the draft alone when nothing moves.
 */
export function placeUnplaced(ctx: ToolContext): void {
  const ids = [...(ctx.unplaced ?? [])].filter((id) => findNode(ctx.draft, id));
  ctx.unplaced?.clear();
  if (ids.length === 0) return;
  const next = placeAdded(ctx.draft, ids);
  if (next === ctx.draft) return;
  ctx.draft = next;
  ctx.steps.push(`Place ${ids.length} new symbol${ids.length === 1 ? '' : 's'} by rank`);
}

/** What running an Energese script gave: the model it builds, or why it did not build. */
export type EnergeseOutcome =
  | { ok: true; model: StudioModel; logs: string[] }
  | { ok: false; problems: string[]; logs: string[] };

export interface ToolResult {
  ok: boolean;
  /** Sent back to the provider as the tool's answer (JSON). */
  result: unknown;
}

// ---- schemas ---------------------------------------------------------------

const WHY = optStr(
  'Why you chose any number you set here, in a few words. Every number you set is shown to the person as your assumption, not data.'
);

export const TOOLS: readonly ToolSpec[] = [
  {
    name: 'odum_reference',
    description:
      'Read the app’s reference on Odum’s energy systems language: a symbol (what it means, how to draw it here, common mistakes) or a convention (losses, money, materials, layout, flow logics, how to build a model). Read it before explaining a symbol or convention, or when unsure how to draw something; quote it rather than guess. "index" lists every entry.',
    parameters: schema({
      topic: oneOf(['index', ...REFERENCE.map((e) => e.id)], 'An entry id, or index'),
    }),
  },
  {
    name: 'describe_model',
    description:
      'The model as it stands in this turn: its symbols, flows, carriers and groups, the symbol types you can add and the flow logics with what each needs.',
    parameters: schema({}),
  },
  {
    name: 'get_checks',
    description:
      'The app’s checks on the model: errors that stop a run, warnings and notes. Errors marked blocks: "calibration" are unit and dimension errors: a run still works, but calibrate refuses until they are fixed.',
    parameters: schema({}),
  },
  {
    name: 'get_kernel_json',
    description:
      'The exact JSON the GSSK kernel would be given for a run: no layout, no groups. Use it to check wiring.',
    parameters: schema({}),
  },
  {
    name: 'get_equations',
    description:
      'The model’s equations in LaTeX, written from what the kernel runs: one balance dQ/dt per stock, each flow from its logic, functions of time, initial levels, and a booktabs table of every symbol with its value, unit and who set it. Use it to explain the model in maths; quote it rather than derive your own. `unsupported` lists symbols whose equations are not written yet.',
    parameters: schema({}),
  },
  {
    name: 'add_symbol',
    description:
      'Add an Odum symbol. Its id is made from the label. Leave x and y null to place it clear of the others.',
    parameters: schema({
      type: oneOf(
        PALETTE.map((s) => s.type),
        'The symbol type'
      ),
      label: str('A short name, such as “Water tank”'),
      x: optNum('Canvas x, or null'),
      y: optNum('Canvas y, or null'),
      value: optNum('Initial level, supply or value; null keeps the default'),
      capacity: optNum('For a storage: the level its gauge reads as full; null keeps the default'),
      carrier: optStr(
        'A declared carrier id (see add_carrier), a currency code such as aud (built in), or null'
      ),
      why: WHY,
    }),
  },
  {
    name: 'connect',
    description:
      'Add a flow from one symbol to another. A second flow between the same two symbols is a separate pathway.',
    parameters: schema({
      from: str('The origin symbol id'),
      to: str('The target symbol id'),
      logic: {
        type: ['string', 'null'],
        enum: [...EDGE_LOGICS, null],
        description: 'The flow logic; null for linear (J = k·Q of the origin)',
      },
      k: optNum('The rate k; null keeps the default 0.1'),
      carrier: optStr('A declared carrier id, a currency code such as aud (built in), or null'),
      why: WHY,
    }),
  },
  {
    name: 'set_control',
    description:
      'Make a symbol the control of a flow: the flow becomes the product of an interaction process, J = k·Q₀·Qc, with a used-energy pathway to a heat sink. The control is only read; use add_interaction for an ingredient that is used up.',
    parameters: schema({ flow: str('The flow id'), control: str('The controlling symbol id') }),
  },
  {
    name: 'add_interaction',
    description:
      'Odum’s interaction (work gate) as a production process: the main input (most energy, from the left) and the controls (from the right) combine by the production function into a product, with the used energy to a heat sink. Every pathway is a flow with its own k. A control that is an ingredient is used up (drawn down in proportion); a force or information is only read. A unit feeding back to its own intake is a control that is also the product.',
    parameters: schema({
      input: str('The main input'),
      controls: {
        type: 'array',
        description: 'The other inputs, each used up or only read',
        items: {
          type: 'object',
          properties: {
            node: str('A symbol id'),
            used: {
              type: 'boolean',
              description: 'Drawn down in proportion (an ingredient), or only read',
            },
          },
          required: ['node', 'used'],
          additionalProperties: false,
        },
      },
      product: str('What it makes: the target of the product pathway'),
      op: oneOf(
        ['product', 'divide', 'subtract'],
        'product k·A·B…; divide k·A/B (dilution); subtract k·(A − B)'
      ),
      k: optNum('The product pathway’s k, or null for 0.1'),
      heat_k: optNum('The used-energy pathway’s k, or null for 0.01'),
      label: optStr('A name for the process, or null'),
      mechanism: optOneOf(
        MECHANISM_CLASSES,
        'How it makes its product (issue #75): radiative absorption, heat transfer and phase change, a chemical reaction, mechanical work, biological production, labour and assets on materials, or control by information or money; or null if not yet known'
      ),
      citation: optStr('Where the mechanism comes from (author, year), or null'),
      why: WHY,
    }),
  },
  {
    name: 'describe_carrier',
    description:
      'Say what a declared carrier is physically, so interactions can be checked (issue #75): the form of available energy it brings, its phase, its chemical formula, and its role in a process.',
    parameters: schema({
      id: str('A declared carrier id'),
      energy_form: optOneOf(ENERGY_FORMS, 'The energy it brings; “none” for inert matter; or null'),
      phase: optOneOf(PHASES, 'solid, liquid or gas, or null'),
      species: optStr('Its chemical formula, such as H2O or CO2, or null'),
      role: optOneOf(
        CARRIER_ROLES,
        'donor (brings energy), ingredient (made into the product) or control (steers), or null'
      ),
    }),
  },
  {
    name: 'set_mechanism',
    description:
      'Name an interaction’s mechanism and write its balance (issue #75). The checks then decide; your proposal never marks itself valid. balance is JSON with any of: reaction {reactants:{formula:coefficient}, products:{…}}, mass {in:{species:amount}, out:{…}}, energy {in, product, heat, unit}, temperatures {hot, cold} in kelvin.',
    parameters: schema({
      process: str('The interaction’s id'),
      mechanism: oneOf(MECHANISM_CLASSES, 'The mechanism class'),
      citation: optStr('Where it comes from (author, year), or null'),
      balance: optStr('The balance as JSON, or null'),
    }),
  },
  {
    name: 'check_interaction',
    description:
      'Run the interaction checks on a process: an energy donor, a mechanism whose conditions hold, mass and energy balance, the second law. Each passes, warns or fails with a reason. On a warn, follow the method: classify each input, name a mechanism with a citation, write the balance, check again.',
    parameters: schema({ process: str('The interaction’s id') }),
  },
  {
    name: 'set_values',
    description:
      'Set a symbol’s or flow’s numbers. Each one you set is shown as your assumption until the person or calibration replaces it.',
    parameters: schema({
      kind: oneOf(['node', 'edge'], 'A symbol (node) or a flow (edge)'),
      id: str('Its id'),
      value: optNum('A symbol’s initial value, or null'),
      capacity: optNum('A storage’s full-gauge level, or null'),
      k: optNum('A flow’s or symbol’s rate k, or null'),
      threshold: optNum('A flow’s threshold, or null'),
      why: str('Why these numbers, in a few words'),
    }),
  },
  {
    name: 'add_carrier',
    description:
      'Declare what flows: money by its ISO 4217 currency, or a physical thing by its UCUM unit (kW.h, kL, kg, GBy).',
    parameters: schema({
      id: str('A short id, such as “water” or “aud”'),
      label: str('Its name'),
      unit: optStr('A UCUM unit for a physical carrier, or null'),
      currency: optStr('An ISO 4217 code for money, or null'),
    }),
  },
  {
    name: 'set_carrier',
    description:
      'Say what a symbol holds or a flow carries, by a declared carrier id or a currency code (aud, usd: fiat money is built in). A flow with no carrier carries what the store it leaves holds.',
    parameters: schema({
      kind: oneOf(['node', 'edge'], 'A symbol (node) or a flow (edge)'),
      id: str('Its id'),
      carrier: str('A declared carrier id, or a currency code such as aud'),
    }),
  },
  {
    name: 'set_time_unit',
    description:
      'Say what one unit of model time is (the time in every rate), so units can be checked: a UCUM time code.',
    parameters: schema({
      unit: oneOf(
        TIME_UNITS.map((t) => t.code),
        'The time unit: s, min, h, d, wk, mo (month) or a (year)'
      ),
    }),
  },
  {
    name: 'move',
    description: 'Move a symbol on the canvas.',
    parameters: schema({ id: str('The symbol id'), x: num('Canvas x'), y: num('Canvas y') }),
  },
  {
    name: 'place',
    description:
      'Put a symbol beside another, the way Odum lays out by energy quality: left of what it feeds, right of what feeds it, a heat sink below. Use this rather than move when you can; it keeps clear of the other symbols.',
    parameters: schema({
      id: str('The symbol to put'),
      beside: str('The symbol it goes beside'),
      side: oneOf(['left', 'right', 'above', 'below'], 'Which side of it'),
    }),
  },
  {
    name: 'tidy_layout',
    description:
      'Tidy the diagram in the energese style: sources on the left, ranks left to right by depth from them, heat sinks under their parents, feedback over the top, flows clear of symbols. Only layout changes. Symbols you add without x and y are placed around the existing ones at the end of your turn anyway; call this when the whole diagram is untidy or the person asks.',
    parameters: schema({
      ids: {
        type: ['array', 'null'],
        items: { type: 'string' },
        description: 'Tidy only these symbols, around the rest; null for the whole diagram',
      },
    }),
  },
  {
    name: 'remove',
    description: 'Remove a symbol (and its flows) or a flow.',
    parameters: schema({ kind: oneOf(['node', 'edge'], 'What to remove'), id: str('Its id') }),
  },
  {
    name: 'group',
    description:
      'Pack symbols into one group (a zoom group: drawn as one symbol, run as all of them).',
    parameters: schema({
      ids: { type: 'array', items: { type: 'string' }, description: 'The symbol ids' },
      label: str('The group’s name'),
      packed: { type: 'boolean', description: 'Draw it packed (true) or as a frame (false)' },
    }),
  },
  {
    name: 'add_loss',
    description:
      'Odum’s depreciation pathway: drain a storage to a heat sink with a linear flow, J = k·Q. Every storage loses something as it stores (leaks, evaporation, wear, decay). Adds a heat sink below it unless you name one.',
    parameters: schema({
      from: str('The storage that loses'),
      sink: optStr('An existing heat sink id to drain into, or null to add one below the storage'),
      k: optNum('The loss rate k per unit time (a fraction of the store); null for 0.01'),
      why: WHY,
    }),
  },
  {
    name: 'pack',
    description: 'Pack a group into one symbol, or unpack it to show what it holds. Layout only.',
    parameters: schema({
      group: str('The group id'),
      packed: { type: 'boolean', description: 'true to pack, false to unpack' },
    }),
  },
  {
    name: 'add_transaction',
    description:
      'Mark a flow as bought: Odum’s transaction. It is invalid until a money counter-flow runs the other way (add_counter_flow).',
    parameters: schema({
      flow: str('The flow of what is bought'),
      purpose: optStr(
        'A COICOP 2018 code for the household purpose (04 housing, water, electricity…), or null'
      ),
    }),
  },
  {
    name: 'add_counter_flow',
    description:
      'Draw the money flow that pays for a marked flow, from the payer to the payee, at k money per unit time. Null payer or payee places a new money storage.',
    parameters: schema({
      flow: str('The marked flow'),
      payer: optStr(
        'The symbol that pays (on the receiving side), or null for a new money storage'
      ),
      payee: optStr('The symbol paid (on the supplying side), or null for a new money storage'),
      currency: str('A declared monetary carrier id, or an ISO 4217 code'),
      k: num('Money per unit time'),
      why: str('Why this amount'),
    }),
  },
  {
    name: 'add_purchase',
    description:
      'A purchase in one step (Odum’s transaction, FR-TRX-001): the flow of what is bought, its transaction marking, and the money counter-flow running the other way. Use it whenever the person says buy, pay, bill, sell or purchase. Give an existing flow to mark it, or from and to to draw a new one. Null payer or payee uses the money storage in the same group as the buyer or seller, or places a new one.',
    parameters: schema({
      flow: optStr('An existing flow of what is bought, or null to draw a new one'),
      from: optStr('For a new flow: the seller’s symbol (where the goods come from), or null'),
      to: optStr('For a new flow: the buyer’s symbol (where the goods go), or null'),
      carrier: optStr('For a new flow: the declared carrier of what is bought, or null'),
      logic: {
        type: ['string', 'null'],
        enum: [...EDGE_LOGICS, null],
        description: 'For a new flow: its logic; null for linear',
      },
      k: optNum('For a new flow: its rate k; null keeps the default 0.1'),
      purpose: optStr('A COICOP 2018 code for the household purpose, or null'),
      payer: optStr('The symbol that pays (the buyer’s money), or null'),
      payee: optStr('The symbol paid (the seller’s money), or null'),
      currency: str('A declared monetary carrier id, or an ISO 4217 code'),
      price_k: num('The money flow’s rate: money per unit time'),
      why: str('Why these numbers, in a few words'),
    }),
  },
  {
    name: 'run_model',
    description:
      'Run the model as it stands in this turn on the GSSK kernel. Returns the run id and each symbol’s final level: the only numbers you may report as results.',
    parameters: schema({}),
  },
  {
    name: 'calibrate',
    description:
      'Fit flow rates k to the observation series the model is compared with, by least squares on the GSSK kernel (the app’s own calibration). The fitted rates are marked as calibrated, not as your assumption. Needs observations (the person adds them); returns each rate before and after, its standard error and approximate 95% interval, the rates’ correlation with the assumptions behind them, AIC/BIC and a likelihood-ratio test of calibrated against starting rates, and the fit before and after: the only fit figures you may report, always with their assumptions.',
    parameters: schema({
      flows: {
        type: 'array',
        items: { type: 'string' },
        description: 'Ids of the flows whose rates to fit; fewer fit faster and more reliably',
      },
      max_iterations: optNum('At most this many iterations (default 40, at most 500)'),
    }),
  },
  {
    name: 'forecast',
    description:
      'Forecast the model past its data with uncertainty bands, on the GSSK kernel (the app’s own forecast): fits the named flow rates to the observations (optionally holding out the observations from a time on, to back-test), then runs parameter sets drawn from the fit’s uncertainty, plus observation noise, to the horizon. Does not change the model. Returns, per observed series, the median and the 50 % and 90 % prediction intervals at the data end and at the horizon, the held-out coverage when there is a hold-out, and what the bands include and leave out: the only forecast figures you may quote, always with what they include.',
    parameters: schema({
      flows: {
        type: 'array',
        items: { type: 'string' },
        description: 'Ids of the flows whose rates to fit before forecasting',
      },
      horizon: optNum('Forecast to this model time (default: the run’s end)'),
      holdout_from: optNum(
        'Leave observations from this time on out of the fit, and score the bands on them'
      ),
      samples: optNum('Parameter sets (default 200, 20 to 1000)'),
      seed: optStr('Seed, a whole number (default "1")'),
    }),
  },
  {
    name: 'propose_energese',
    description:
      "Build the model from an Energese TypeScript script instead of tool by tool: `import * as ener from 'energese';`, build `const m = new ener.Model(…)`, then `export default m;`. get_kernel_json and the code view show the form. The app type-checks it and runs it in a sandbox with no network; what it builds replaces the draft, keeping positions of symbols it keeps. Every number it sets differently is marked as your assumption.",
    parameters: schema({
      source: str('The whole script'),
      why: WHY,
    }),
  },
  {
    name: 'compute_metric',
    description:
      'Compute a financial or emergy metric on a kernel run of the model as it stands, with the app’s own code (issue #67): NPV, IRR, ROI, payback, Sharpe, Sortino, drawdown, Calmar, alpha, beta, profit factor, expectancy, EYR, ELR, ESI, EIR, percent renewable. A storage is read as its value at each period’s end, a flow (`flow:<id>`) as what it moved per period. Returns the value with its formula, inputs and source: the only figure you may quote, always with them. save adds it to the model’s metrics.',
    parameters: schema({
      metric: oneOf(METRIC_KINDS, 'Which metric'),
      target: optStr('The series: a symbol id, or flow:<flow id>; null for emergy indices'),
      benchmark: optStr('For alpha and beta: the benchmark series'),
      renewable: optStr('Emergy indices: the series whose total over the run is R (sej)'),
      non_renewable: optStr('Emergy indices: the series whose total is N (sej)'),
      purchased: optStr('Emergy indices: the series whose total is F (sej)'),
      period: num('Model time per period (cash flows and returns are taken once per period)'),
      rate: optNum('Discount rate per period (NPV, discounted payback)'),
      risk_free: optNum('Risk-free return per period (Sharpe, alpha)'),
      target_return: optNum('Target return per period (Sortino)'),
      periods_per_year: optNum('Periods per year, to annualise'),
      initial: optNum('Initial outlay at the start (NPV, IRR, ROI, payback)'),
      save: { type: 'boolean', description: 'Also keep it in the model’s metrics' },
    }),
  },
  {
    name: 'get_run_summary',
    description: 'The last run in this conversation: its id and final levels.',
    parameters: schema({}),
  },
];

/**
 * The model's acceptance criteria (#58, ADR 0037). For the chat only: the
 * iterate loop never gets them, so a loop cannot see or change what judges it
 * (issue #60, ADR 0044).
 */
export const ACCEPTANCE_TOOLS: readonly ToolSpec[] = [
  {
    name: 'get_acceptance',
    description:
      'The model’s acceptance criteria: when the person says it is good enough (fit statistics, hold-out validation, bounds, balance, steady state, peak timing, oscillation period, parsimony, identifiability), each with who set it and whether it is active.',
    parameters: schema({}),
  },
  {
    name: 'evaluate_acceptance',
    description:
      'Run the draft on the kernel and judge it against its active acceptance criteria: pass, fail or n/a, each with the figure and where it comes from. Inactive criteria (including any you proposed and the person has not approved) are listed apart and do not count. The only acceptance verdicts you may report.',
    parameters: schema({}),
  },
  {
    name: 'propose_acceptance',
    description:
      'Propose acceptance criteria. They are added inactive, marked as yours, and count only after the person approves them in the Acceptance dialog: never say the model is accepted on criteria you proposed. Give each kind only its own fields and null for the rest. fit/validation: obs, statistic, op, threshold, holdout_from (validation needs it). bounds: target, min and/or max. balance: tolerance. steady: target, from, tolerance. peak: target, from, to (the window). period: target, from, to (the range). parsimony: max_params. identifiability: max_correlation and/or max_rel_se.',
    parameters: schema({
      criteria: {
        type: 'array',
        items: schema({
          kind: oneOf(
            [
              'fit',
              'validation',
              'bounds',
              'balance',
              'steady',
              'peak',
              'period',
              'parsimony',
              'identifiability',
            ],
            'What is tested'
          ),
          name: str('A short name the person will recognise'),
          obs: optStr('Observation series id (fit, validation)'),
          statistic: {
            type: ['string', 'null'],
            enum: ['nse', 'kge', 'r2', 'rmse', 'mae', 'pbias', 'abs-pbias', null],
            description: 'Fit statistic (fit, validation)',
          },
          op: { type: ['string', 'null'], enum: ['>=', '<=', null], description: 'Comparison' },
          threshold: optNum('Threshold for the statistic'),
          holdout_from: optNum('Judge only observations from this time on'),
          target: optStr('Symbol id, or flow:<id> for a flow (bounds, steady, peak, period)'),
          min: optNum('Lowest allowed value (bounds)'),
          max: optNum('Highest allowed value (bounds)'),
          tolerance: optNum('Relative tolerance (balance, steady)'),
          from: optNum('Start time (steady), window or range start (peak, period)'),
          to: optNum('Window or range end (peak, period)'),
          max_params: optNum('Most fitted values allowed (parsimony)'),
          max_correlation: optNum('Largest |correlation| between fitted values (identifiability)'),
          max_rel_se: optNum('Largest relative standard error (identifiability)'),
        }),
      },
      why: optStr('Why these criteria, with a source if you have one'),
    }),
  },
];

/**
 * Every tool the chat offers. The data tools (issue #53) are for the chat
 * only: a bound observation is what a fit is judged against, so the iterate
 * loop may not change one (ADR 0044).
 */
export const CHAT_TOOLS: readonly ToolSpec[] = [
  ...TOOLS,
  ...DATA_TOOLS,
  ...BUILD_TOOLS,
  ...ACCEPTANCE_TOOLS,
];

// ---- running a tool ----------------------------------------------------------

const labelOf = (m: StudioModel, id: string) => findNode(m, id)?.visual.label ?? id;

/** A free spot on a 180 × 160 grid, right of and level with what is there. */
function freeSpot(m: StudioModel): Point {
  const taken = (p: Point) =>
    m.nodes.some((x) => Math.hypot(x.visual.x - p.x, x.visual.y - p.y) < 140);
  for (let row = 0; row < 40; row++) {
    for (let col = 0; col < 8; col++) {
      const p = { x: 120 + col * 180, y: 140 + row * 160 };
      if (!taken(p)) return p;
    }
  }
  return { x: 120, y: 140 };
}

/**
 * The money storage that pays or is paid for a symbol: one holding money in
 * the same group, if there is exactly one.
 */
function moneyNear(m: StudioModel, nodeId: string): string | undefined {
  const g = groupOfNode(m, nodeId);
  if (!g) return undefined;
  const found = g.nodes
    .map((id) => findNode(m, id))
    .filter(
      (x): x is ModelNode =>
        !!x &&
        symbolFor(x.type).holdsState &&
        x.type !== 'sink' &&
        kindOfCarrierId(m, x.carrier) === 'monetary'
    );
  return found.length === 1 ? found[0]!.id : undefined;
}

/** The checks a reply should see after an edit: errors and warnings, briefly. */
function checksOf(m: StudioModel): { errors: string[]; warnings: string[]; runs: boolean } {
  const issues = validate(m);
  return {
    // Unit errors (#62) block calibration, not a run.
    runs: !hasErrors(issues),
    errors: issues
      .filter((i) => i.severity === 'error')
      .map((i) => i.message)
      .slice(0, 8),
    warnings: issues
      .filter((i) => i.severity === 'warning')
      .map((i) => i.message)
      .slice(0, 8),
  };
}

function describe(m: StudioModel): unknown {
  const view = diagramView(m);
  return {
    name: m.metadata.name,
    config: m.config,
    symbols: m.nodes.map((x) => ({
      id: x.id,
      type: x.type,
      label: x.visual.label ?? x.id,
      value: x.value,
      ...(x.visual.capacity !== undefined ? { capacity: x.visual.capacity } : {}),
      ...(x.carrier ? { carrier: x.carrier } : {}),
      ...(x.params && Object.keys(x.params).length ? { params: x.params } : {}),
      at: [x.visual.x, x.visual.y],
      ...(groupOfNode(m, x.id) ? { group: groupOfNode(m, x.id)!.id } : {}),
      ...(view.nodes.has(x.id) ? {} : { hiddenInPackedGroup: true }),
      ...(marksFor(m, 'node', x.id).some((k) => k.mark.by === 'assistant')
        ? {
            assumed: marksFor(m, 'node', x.id)
              .filter((k) => k.mark.by === 'assistant')
              .map((k) => k.field),
          }
        : {}),
    })),
    flows: m.edges.map((e) => {
      const trx = transactionOf(m, e);
      const assumed = marksFor(m, 'edge', e.id).filter((k) => k.mark.by === 'assistant');
      return {
        id: e.id,
        from: e.origin,
        to: e.target,
        logic: e.logic,
        params: e.params,
        ...(rateUnit(m, e) ? { kUnit: rateUnit(m, e) } : {}),
        ...(e.carrier ? { carrier: e.carrier } : {}),
        ...(trx ? { transaction: trx.marked === e ? 'marked' : `pays for ${trx.marked.id}` } : {}),
        ...(e.coupled_edge ? { coupledWith: e.coupled_edge } : {}),
        ...(assumed.length ? { assumed: assumed.map((k) => k.field) } : {}),
      };
    }),
    carriers: (m.carriers ?? []).map((c) => ({
      id: c.id,
      label: c._label ?? c.id,
      kind: kindOf(c) ?? 'unknown',
      ...(unitOf(c) ? { unit: unitOf(c) } : {}),
    })),
    interactions: processesOf(m).map((p) => ({
      id: p.id,
      reads: describeProcess(m, p),
      op: p.op,
      ...(p.input ? { input: p.input } : {}),
      controls: p.controls,
      ...(p.target ? { product: p.target } : {}),
      ...(p.sink ? { heatSink: p.sink } : {}),
      ...(processGaps(p).length ? { needs: processGaps(p) } : {}),
    })),
    groups: (m._diagram.groups ?? []).map((g) => ({
      id: g.id,
      label: g.label,
      symbols: g.nodes,
      packed: g.collapsed,
      ...(g.parent ? { inside: g.parent } : {}),
    })),
    ...(m._bindings?.length ? { boundData: describeBindings(m) } : {}),
    symbolTypes: PALETTE.map((x) => ({ type: x.type, name: x.label, what: x.summary })),
    logics: EDGE_LOGICS.map((l) => {
      const spec = logicFor(l);
      return { logic: l, formula: spec.formula, needs: spec.needs };
    }),
  };
}

/**
 * Run one tool call against the turn's draft. Edits replace `ctx.draft` and
 * add a line to `ctx.steps`; a refused edit changes nothing and says why.
 */
export async function callTool(ctx: ToolContext, name: string, args: Args): Promise<ToolResult> {
  try {
    const result = await dispatch(ctx, name, args ?? {});
    return { ok: true, result };
  } catch (err) {
    if (err instanceof Refused) return { ok: false, result: { error: err.message } };
    throw err;
  }
}

async function dispatch(ctx: ToolContext, name: string, a: Args): Promise<unknown> {
  const m = ctx.draft;
  const at = ctx.now?.() ?? new Date().toISOString();
  /** Mark the inputs set in `next`, with this call's reason, and make it the draft. */
  const commit = (next: StudioModel, step: string, marked: string[] = [], why?: string) => {
    if (next === m) refuse('That changed nothing.');
    markInputs(next, marked, {
      by: 'assistant',
      at,
      ...ctx.author,
      ...(why ? { why } : {}),
    });
    ctx.draft = next;
    ctx.steps.push(step);
  };
  const node = (id: string | undefined): ModelNode => {
    const x = id ? findNode(m, id) : undefined;
    if (!x) refuse(`There is no symbol “${id ?? ''}”. describe_model lists them.`);
    return x;
  };
  const carrierOk = (id: string | undefined) => {
    if (id && !findCarrier(m, id))
      refuse(
        `There is no carrier “${id}”. Declare it first with add_carrier (currency codes such as aud need no declaring).`
      );
  };

  switch (name) {
    case 'odum_reference': {
      const topic = s(a, 'topic') ?? 'index';
      if (topic === 'index')
        return {
          entries: REFERENCE.map((e) => ({ id: e.id, title: e.title, gist: e.gist })),
          sources: SOURCES,
        };
      const e = referenceEntry(topic);
      if (!e) refuse(`There is no reference entry “${topic}”. Use “index” to list them.`);
      return { id: e.id, title: e.title, text: e.text, see: e.see };
    }

    case 'describe_model':
      return describe(m);
    case 'get_checks':
      return [...validate(m), ...layoutIssues(m)].map((i) => ({
        severity: i.severity,
        message: i.message,
        ...(i.blocks === 'fit' ? { blocks: 'calibration' } : {}),
        ...(i.ref ? { on: i.ref.id } : {}),
      }));
    case 'get_kernel_json':
      return toKernelModel(m);
    case 'get_equations': {
      const eq = modelEquations(m);
      return {
        latex: equationsLatex(eq),
        parameters: parameterTableLatex(eq),
        unsupported: eq.unsupported,
      };
    }

    case 'add_symbol': {
      const type = s(a, 'type');
      if (!type || !isNodeType(type) || !symbolFor(type).palette)
        refuse(
          `“${type ?? ''}” is not a symbol type you can add. Use one of: ${PALETTE.map((x) => x.type).join(', ')}.`
        );
      const label = s(a, 'label')?.trim() || symbolFor(type).label;
      carrierOk(s(a, 'carrier'));
      const x = n(a, 'x');
      const y = n(a, 'y');
      const spot = x !== undefined && y !== undefined ? { x, y } : freeSpot(m);
      const { model, id } = addNode(m, type, spot, label);
      if (x === undefined || y === undefined) (ctx.unplaced ??= new Set()).add(id);
      const added = findNode(model, id)!;
      const marked: string[] = [];
      const value = n(a, 'value');
      if (value !== undefined) {
        added.value = value;
        marked.push(inputKey('node', id, 'value'));
      }
      const capacity = n(a, 'capacity');
      if (capacity !== undefined && symbolFor(type).holdsState) {
        added.visual.capacity = capacity;
        marked.push(inputKey('node', id, 'capacity'));
      }
      const carrier = s(a, 'carrier');
      if (carrier) added.carrier = carrier;
      commit(model, `Add ${symbolFor(type).label.toLowerCase()} “${label}”`, marked, s(a, 'why'));
      return { id, at: [spot.x, spot.y], checks: checksOf(ctx.draft) };
    }

    case 'connect': {
      const from = node(s(a, 'from')).id;
      const to = node(s(a, 'to')).id;
      if (from === to) refuse('A flow cannot run from a symbol to itself.');
      const logic = s(a, 'logic') as EdgeLogic | undefined;
      if (logic && !EDGE_LOGICS.includes(logic)) refuse(`“${logic}” is not a flow logic.`);
      carrierOk(s(a, 'carrier'));
      const { model, id } = connect(m, from, to);
      if (!id) refuse(`Could not connect “${from}” to “${to}”.`);
      const e = findEdge(model, id)!;
      if (logic) e.logic = logic;
      const marked: string[] = [];
      const k = n(a, 'k');
      if (k !== undefined) {
        e.params.k = k;
        marked.push(inputKey('edge', id, 'params.k'));
      }
      const carrier = s(a, 'carrier');
      if (carrier) e.carrier = carrier;
      commit(model, `Connect “${labelOf(m, from)}” → “${labelOf(m, to)}”`, marked, s(a, 'why'));
      // A flow of goods from one party to another is usually bought: say so,
      // so a purchase is not left half drawn (FR-TRX-001).
      const gFrom = groupOfNode(m, from);
      const gTo = groupOfNode(m, to);
      const crosses =
        gFrom?.id !== gTo?.id &&
        kindOfCarrierId(m, carrier) !== 'monetary' &&
        findNode(m, to)!.type !== 'sink';
      return {
        id,
        ...(crosses
          ? {
              note: `${id} crosses from ${gFrom ? `“${gFrom.label}”` : 'outside any group'} to ${gTo ? `“${gTo.label}”` : 'outside any group'}. If it is bought, it needs a transaction and a money flow back: add_purchase with flow “${id}”.`,
            }
          : {}),
        checks: checksOf(ctx.draft),
      };
    }

    case 'set_control': {
      const flow = s(a, 'flow');
      const e = flow ? findEdge(m, flow) : undefined;
      if (!flow || !e) refuse(`There is no flow “${flow ?? ''}”.`);
      const control = node(s(a, 'control')).id;
      const pr = processOfEdge(m, e);
      if (pr) {
        commit(addControl(m, pr.id, control), `“${labelOf(m, control)}” also controls ${flow}`);
        return { process: pr.id, checks: checksOf(ctx.draft) };
      }
      const from = findNode(m, e.origin)!.visual;
      const to = findNode(m, e.target)!.visual;
      const { model, id } = flowToProcess(m, flow, control, {
        x: Math.round((from.x + to.x) / 20) * 10,
        y: Math.round((from.y + to.y) / 20) * 10,
      });
      if (!id) refuse(`“${control}” cannot control “${flow}”: it is the flow's own origin.`);
      commit(model, `“${labelOf(m, control)}” controls ${flow}`);
      return { process: id, checks: checksOf(ctx.draft) };
    }

    case 'add_interaction': {
      const input = node(s(a, 'input')).id;
      const product = node(s(a, 'product')).id;
      const rawControls = Array.isArray(a.controls) ? a.controls : [];
      const controls = rawControls
        .filter(
          (c): c is { node: string; used?: boolean } =>
            !!c && typeof (c as { node?: unknown }).node === 'string'
        )
        .map((c) => ({ node: node(c.node).id, used: c.used === true }));
      if (controls.length === 0)
        refuse('An interaction needs at least one control: what the main input combines with.');
      const op =
        s(a, 'op') === 'divide' || s(a, 'op') === 'subtract'
          ? (s(a, 'op') as 'divide' | 'subtract')
          : 'product';
      if (op !== 'product' && controls.length > 1)
        refuse('A divisor or subtraction takes one control.');
      const at = (id: string) => findNode(m, id)!.visual;
      const label = s(a, 'label');
      const mechClass = s(a, 'mechanism');
      const citation = s(a, 'citation');
      if (mechClass && !(MECHANISM_CLASSES as readonly string[]).includes(mechClass))
        refuse(
          `“${mechClass}” is not a mechanism class. Use one of: ${MECHANISM_CLASSES.join(', ')}.`
        );
      const { model, id } = createProcess(
        m,
        {
          x: Math.round((at(input).x + at(product).x) / 20) * 10,
          y: Math.round((at(input).y + at(product).y) / 20) * 10,
        },
        { op, input, target: product, controls, ...(label ? { label } : {}) }
      );
      const made = findProcess(model, id)!;
      if (mechClass)
        made.mechanism = {
          class: mechClass as MechanismClass,
          ...(citation ? { citation } : {}),
        };
      // The checker decides, not the proposal (issue #75): a failing process is not added.
      const failed = checkInteraction(model, made).filter((r) => r.status === 'fail');
      if (failed.length)
        refuse(
          `This interaction fails its checks, so it was not added: ${failed.map((r) => r.reason).join(' ')} Fix it (usually a missing energy donor, a missing heat sink or the wrong product) and try again.`
        );
      const ways = pathways(model, id);
      const marked: string[] = [];
      const k = n(a, 'k');
      const heatK = n(a, 'heat_k');
      if (k !== undefined && ways.product) {
        ways.product.params.k = k;
        marked.push(inputKey('edge', ways.product.id, 'params.k'));
      }
      if (heatK !== undefined && ways.heat) {
        ways.heat.params.k = heatK;
        marked.push(inputKey('edge', ways.heat.id, 'params.k'));
      }
      commit(
        model,
        `Add interaction: ${describeProcess(model, findProcess(model, id)!)}`,
        marked,
        s(a, 'why')
      );
      return {
        process: id,
        pathways: {
          product: ways.product?.id,
          heat: ways.heat?.id,
          uses: [...ways.uses.values()].map((e) => e.id),
        },
        checks: checksOf(ctx.draft),
      };
    }

    case 'describe_carrier': {
      const id = s(a, 'id');
      if (!id || !declaredCarrier(m, id))
        refuse(`There is no carrier “${id ?? ''}”. Declare it first with add_carrier.`);
      const form = s(a, 'energy_form');
      const phase = s(a, 'phase');
      const species = s(a, 'species');
      const role = s(a, 'role');
      if (form && !(ENERGY_FORMS as readonly string[]).includes(form))
        refuse(`“${form}” is not an energy form.`);
      if (phase && !(PHASES as readonly string[]).includes(phase))
        refuse(`“${phase}” is not a phase.`);
      if (role && !(CARRIER_ROLES as readonly string[]).includes(role))
        refuse(`“${role}” is not a role.`);
      if (species) {
        try {
          parseFormula(species);
        } catch (e) {
          refuse((e as Error).message);
        }
      }
      const next = cloneModel(m);
      const c = declaredCarrier(next, id)!;
      if (form) c._energy_form = form as EnergyForm;
      if (phase) c._phase = phase as Phase;
      if (species) c._species = species;
      if (role) c._role = role as CarrierRole;
      commit(next, `Describe carrier “${c._label ?? id}”`);
      return { id, checks: checksOf(ctx.draft) };
    }

    case 'set_mechanism':
    case 'check_interaction': {
      const pid = s(a, 'process') ?? '';
      if (!findProcess(m, pid))
        refuse(`There is no interaction “${pid}”. describe_model lists them.`);
      if (name === 'check_interaction')
        return { results: checkInteraction(m, findProcess(m, pid)!) };
      let balance: Record<string, unknown> = {};
      const raw = s(a, 'balance');
      if (raw) {
        try {
          const parsed: unknown = JSON.parse(raw);
          if (typeof parsed === 'object' && parsed && !Array.isArray(parsed))
            balance = parsed as Record<string, unknown>;
          else refuse('balance must be a JSON object.');
        } catch {
          refuse('balance is not valid JSON.');
        }
      }
      const mech = parseMechanism({
        ...balance,
        class: s(a, 'mechanism'),
        ...(s(a, 'citation') ? { citation: s(a, 'citation') } : {}),
      });
      if (!mech) refuse(`Use one of these mechanism classes: ${MECHANISM_CLASSES.join(', ')}.`);
      const next = cloneModel(m);
      findProcess(next, pid)!.mechanism = mech;
      commit(next, `Mechanism of ${describeProcess(next, findProcess(next, pid)!)}: ${mech.class}`);
      return { process: pid, results: checkInteraction(next, findProcess(next, pid)!) };
    }

    case 'set_values': {
      const kind = s(a, 'kind') === 'edge' ? 'edge' : 'node';
      const id = s(a, 'id') ?? '';
      const fields: [InputField, number][] = [];
      for (const [key, field] of [
        ['value', 'value'],
        ['capacity', 'capacity'],
        ['k', 'params.k'],
        ['threshold', 'params.threshold'],
      ] as const) {
        const v = n(a, key);
        if (v !== undefined) fields.push([field, v]);
      }
      if (fields.length === 0) refuse('Give at least one number to set.');
      let next: StudioModel;
      if (kind === 'node') {
        node(id);
        if (fields.some(([f]) => f === 'params.threshold'))
          refuse('A symbol has no threshold; a flow does.');
        next = updateNode(m, id, (x) => {
          for (const [f, v] of fields) {
            if (f === 'value') x.value = v;
            else if (f === 'capacity') x.visual.capacity = v;
            else x.params = { ...x.params, k: v };
          }
        });
      } else {
        if (!findEdge(m, id)) refuse(`There is no flow “${id}”.`);
        if (fields.some(([f]) => f === 'value' || f === 'capacity'))
          refuse('A flow has a rate k and maybe a threshold, not a value or capacity.');
        next = updateEdge(m, id, (e) => {
          for (const [f, v] of fields) {
            if (f === 'params.k') e.params.k = v;
            else e.params.threshold = v;
          }
        });
      }
      commit(
        next,
        `Set ${fields.map(([f, v]) => `${f.replace('params.', '')} = ${v}`).join(', ')} on ${kind === 'node' ? `“${labelOf(m, id)}”` : id}`,
        fields.map(([f]) => inputKey(kind, id, f)),
        s(a, 'why')
      );
      return {
        id,
        set: Object.fromEntries(fields.map(([f, v]) => [f, v])),
        checks: checksOf(ctx.draft),
      };
    }

    case 'add_carrier': {
      const id = s(a, 'id');
      const label = s(a, 'label') ?? id;
      const unit = s(a, 'unit');
      const currency = s(a, 'currency')?.toUpperCase();
      if (!id) refuse('Give the carrier an id.');
      if (declaredCarrier(m, id)) return { id, note: 'Already declared.' };
      if (currency && !isCurrency(currency))
        refuse(`“${currency}” is not an ISO 4217 currency code.`);
      if (!unit && !currency)
        refuse('Give a UCUM unit for a physical carrier, or an ISO 4217 currency for money.');
      const { model, id: added } = addCarrier(m, {
        id,
        _label: label ?? id,
        ...(currency ? { _currency: currency } : { unit }),
      });
      commit(
        model,
        `Declare carrier “${label}”${currency ? ` (${currency})` : unit ? ` (${unit})` : ''}`
      );
      return { id: added };
    }

    case 'set_carrier': {
      const kind = s(a, 'kind') === 'edge' ? 'edge' : 'node';
      const id = s(a, 'id') ?? '';
      const carrier = s(a, 'carrier');
      carrierOk(carrier);
      if (!carrier) refuse('Name a carrier.');
      const next =
        kind === 'node'
          ? (node(id), updateNode(m, id, (x) => (x.carrier = carrier)))
          : findEdge(m, id)
            ? updateEdge(m, id, (e) => (e.carrier = carrier))
            : refuse(`There is no flow “${id}”.`);
      commit(next, `${kind === 'node' ? `“${labelOf(m, id)}”` : id} carries ${carrier}`);
      return { id, checks: checksOf(ctx.draft) };
    }

    case 'set_time_unit': {
      const unit = s(a, 'unit');
      if (!unit || !TIME_UNITS.some((t) => t.code === unit))
        refuse(`Give one of: ${TIME_UNITS.map((t) => t.code).join(', ')}.`);
      const next = cloneModel(m);
      next.metadata._time_unit = unit;
      commit(next, `Model time is in ${unit}`);
      return { unit, checks: checksOf(ctx.draft) };
    }

    case 'move': {
      const id = node(s(a, 'id')).id;
      const x = n(a, 'x');
      const y = n(a, 'y');
      if (x === undefined || y === undefined) refuse('Give x and y.');
      commit(moveNode(m, id, { x, y }), `Move “${labelOf(m, id)}”`);
      ctx.unplaced?.delete(id);
      return { id };
    }

    case 'place': {
      const id = node(s(a, 'id')).id;
      const beside = node(s(a, 'beside')).id;
      const side = s(a, 'side');
      if (side !== 'left' && side !== 'right' && side !== 'above' && side !== 'below')
        refuse('Give side: left, right, above or below.');
      if (id === beside) refuse('A symbol cannot go beside itself.');
      const next = placeBeside(m, id, beside, side);
      commit(
        next,
        `Put “${labelOf(m, id)}” ${side === 'left' || side === 'right' ? `${side} of` : side} “${labelOf(m, beside)}”`
      );
      ctx.unplaced?.delete(id);
      const at = findNode(next, id)!.visual;
      return { id, at: [at.x, at.y] };
    }

    case 'tidy_layout': {
      const ids = Array.isArray(a.ids)
        ? a.ids.filter((x): x is string => typeof x === 'string')
        : undefined;
      for (const id of ids ?? []) node(id);
      const next = tidyLayout(m, ids ? { ids } : {});
      if (JSON.stringify(next) === JSON.stringify(m)) return { tidied: 0, note: 'Already tidy.' };
      commit(next, ids ? `Tidy ${ids.length} symbols` : 'Tidy the diagram');
      for (const id of ids ?? ctx.draft.nodes.map((x) => x.id)) ctx.unplaced?.delete(id);
      return {
        tidied: ids?.length ?? next.nodes.length,
        layout: layoutIssues(next).map((i) => i.message),
      };
    }

    case 'remove': {
      const id = s(a, 'id') ?? '';
      if (s(a, 'kind') === 'edge') {
        const e = findEdge(m, id);
        if (!e) refuse(`There is no flow “${id}”.`);
        const pr = processOfEdge(m, e);
        // A pathway goes with its process: removing one removes the interaction.
        if (pr) commit(removeProcess(m, pr.id), `Remove interaction ${describeProcess(m, pr)}`);
        else commit(removeEdge(m, id), `Remove flow ${id}`);
      } else {
        const label = labelOf(m, node(id).id);
        commit(removeNode(m, id), `Remove “${label}” and its flows`);
      }
      return { removed: id, checks: checksOf(ctx.draft) };
    }

    case 'group': {
      const ids = Array.isArray(a.ids)
        ? a.ids.filter((x): x is string => typeof x === 'string')
        : [];
      for (const id of ids) node(id);
      const label = s(a, 'label') ?? 'Group';
      const { model, id } = groupNodes(m, ids, label, a.packed !== false);
      if (!id) refuse('Name at least one symbol to group.');
      commit(model, `Group ${ids.length} symbols as “${label}”`);
      return { id };
    }

    case 'add_loss': {
      const from = node(s(a, 'from'));
      if (!symbolFor(from.type).holdsState || from.type === 'sink')
        refuse(`“${from.id}” holds nothing to lose: add_loss is for storages.`);
      if (kindOfCarrierId(m, from.carrier) === 'monetary')
        refuse(
          `“${from.id}” holds money. In Odum’s diagrams money does not go to a heat sink: it circulates, flowing against what it buys. Draw spending as a flow to whoever is paid (see odum_reference “money”).`
        );
      const sinkId = s(a, 'sink');
      if (sinkId && node(sinkId).type !== 'sink') refuse(`“${sinkId}” is not a heat sink.`);
      let model = m;
      let sink = sinkId;
      if (!sink) {
        const added = addNode(
          m,
          'sink',
          { x: from.visual.x, y: from.visual.y + 150 },
          `${from.visual.label ?? from.id} loss`
        );
        model = added.model;
        sink = added.id;
      }
      const joined = connect(model, from.id, sink);
      if (!joined.id) refuse(`Could not connect “${from.id}” to “${sink}”.`);
      const e = findEdge(joined.model, joined.id)!;
      e.logic = 'linear';
      if (from.carrier) {
        e.carrier = from.carrier;
        const h = findNode(joined.model, sink)!;
        h.carrier ??= from.carrier;
      }
      const k = n(a, 'k');
      e.params.k = k ?? 0.01;
      commit(
        joined.model,
        `Add loss: “${labelOf(m, from.id)}” → heat sink (k = ${e.params.k})`,
        k !== undefined ? [inputKey('edge', joined.id, 'params.k')] : [],
        s(a, 'why')
      );
      return { flow: joined.id, sink, k: e.params.k, checks: checksOf(ctx.draft) };
    }

    case 'pack': {
      const id = s(a, 'group') ?? '';
      const g = findGroup(m, id);
      if (!g) refuse(`There is no group “${id}”.`);
      const packed = a.packed !== false;
      commit(setCollapsed(m, id, packed), `${packed ? 'Pack' : 'Unpack'} “${g.label}”`);
      return { id, packed };
    }

    case 'add_transaction': {
      const flow = s(a, 'flow') ?? '';
      const e = findEdge(m, flow);
      if (!e) refuse(`There is no flow “${flow}”.`);
      if (transactionOf(m, e)) refuse('That flow is already part of a transaction.');
      let next = toggleTransaction(m, flow);
      const purpose = s(a, 'purpose');
      if (purpose) next = updateTransaction(next, flow, (t) => (t.purpose = purpose));
      commit(next, `Transaction on ${flow}`);
      return {
        flow,
        next: `Now add the money counter-flow for ${flow} with add_counter_flow, running from the buyer's money to the seller's: until then the transaction is invalid.`,
        checks: checksOf(ctx.draft),
      };
    }

    case 'add_purchase': {
      // Atomic: the goods flow, its marking and its money flow land together
      // or not at all, each marked as the step that made it would mark it.
      const sub: ToolContext = { ...ctx, steps: [] };
      let flow = s(a, 'flow');
      const why = s(a, 'why');
      if (!flow) {
        if (!s(a, 'from') || !s(a, 'to'))
          refuse('Give an existing flow, or from and to for a new one.');
        const made = (await dispatch(sub, 'connect', {
          from: a.from,
          to: a.to,
          logic: a.logic ?? null,
          k: a.k ?? null,
          carrier: a.carrier ?? null,
          why: why ?? null,
        })) as { id: string };
        flow = made.id;
      }
      const goods = findEdge(sub.draft, flow);
      if (!goods) refuse(`There is no flow “${flow}”.`);
      if (kindOfCarrierId(sub.draft, goods.carrier) === 'monetary')
        refuse(`“${flow}” carries money: name the flow of what is bought.`);
      const trx = transactionOf(sub.draft, goods);
      if (trx && goods.coupled_edge) refuse(`“${flow}” is already paid for.`);
      if (!trx) await dispatch(sub, 'add_transaction', { flow, purpose: a.purpose ?? null });
      else if (trx.marked !== goods) refuse(`“${flow}” is already part of a transaction.`);
      const price = n(a, 'price_k');
      if (price === undefined) refuse('Give the money flow’s rate, price_k.');
      const payer = s(a, 'payer') ?? moneyNear(sub.draft, goods.target);
      let payee = s(a, 'payee') ?? moneyNear(sub.draft, goods.origin);
      if (payee === payer && !s(a, 'payee')) payee = undefined;
      const pay = (await dispatch(sub, 'add_counter_flow', {
        flow,
        payer: payer ?? null,
        payee: payee ?? null,
        currency: a.currency,
        k: price,
        why: why ?? 'the price of the purchase',
      })) as { id: string };
      const bought = findEdge(sub.draft, flow)!;
      const money = findEdge(sub.draft, pay.id)!;
      ctx.draft = sub.draft;
      ctx.steps.push(
        `Purchase: ${flow} “${labelOf(sub.draft, bought.origin)}” → “${labelOf(sub.draft, bought.target)}”, paid by ${pay.id} “${labelOf(sub.draft, money.origin)}” → “${labelOf(sub.draft, money.target)}”`
      );
      return {
        flow,
        payment: pay.id,
        payer: money.origin,
        payee: money.target,
        checks: checksOf(ctx.draft),
      };
    }

    case 'add_counter_flow': {
      const flow = s(a, 'flow') ?? '';
      const e = findEdge(m, flow);
      if (!e?.visual?.transaction)
        refuse(`“${flow}” has no transaction on it: add_transaction first.`);
      const k = n(a, 'k');
      if (k === undefined) refuse('Give the amount per unit time, k.');
      const near = (id: string, dy: number): Point => {
        const x = findNode(m, id)!;
        return { x: x.visual.x, y: x.visual.y + dy };
      };
      const payer = s(a, 'payer');
      const payee = s(a, 'payee');
      if (payer) node(payer);
      if (payee) node(payee);
      const currency = s(a, 'currency') ?? '';
      const { model, id } = addCounterFlow(m, flow, {
        payer: payer ?? near(e.target, 160),
        payee: payee ?? near(e.origin, 160),
        carrier: currency,
        k,
      });
      if (!id)
        refuse('Choose two different ends, and a declared monetary carrier or an ISO 4217 code.');
      commit(
        model,
        `Money counter-flow ${id} pays for ${flow}`,
        [inputKey('edge', id, 'params.k')],
        s(a, 'why')
      );
      return { id, checks: checksOf(ctx.draft) };
    }

    case 'run_model': {
      if (!ctx.run) refuse('Running is not available here.');
      const checks = checksOf(m);
      if (!checks.runs) refuse(`Fix these first: ${checks.errors.join(' · ')}`);
      ctx.lastRun = await ctx.run(m);
      return ctx.lastRun;
    }

    case 'calibrate': {
      const ids = Array.isArray(a.flows)
        ? [...new Set(a.flows.filter((x): x is string => typeof x === 'string'))]
        : [];
      if (ids.length === 0) refuse('Name at least one flow whose rate to fit.');
      for (const id of ids) if (!findEdge(m, id)) refuse(`There is no flow “${id}”.`);
      if (!ctx.calibrate) refuse('Calibrating is not available here.');
      const checks = checksOf(m);
      // Issue #62: unit errors block calibration, since a fit can hide them behind an absurd rate.
      if (checks.errors.length)
        refuse(
          `${checks.runs ? 'Fix the units before calibrating' : 'Fix these first'}: ${checks.errors.join(' · ')}`
        );
      const iterations = Math.round(Math.max(1, Math.min(500, n(a, 'max_iterations') ?? 40)));
      let r: CalibrationResult;
      try {
        r = await ctx.calibrate(m, ids, iterations);
      } catch (err) {
        refuse(err instanceof Error ? err.message : String(err));
      }
      let next = m;
      for (const rate of r.rates)
        if (Number.isFinite(rate.after))
          next = updateEdge(next, rate.edgeId, (e) => (e.params.k = rate.after));
      const names = [...new Set(r.fits.map((f) => f.name))].join(', ');
      if (next !== m) {
        // Fitted to data, so not the assistant's assumption (NFR-HON-002).
        markInputs(
          next,
          r.rates.map((x) => inputKey('edge', x.edgeId, 'params.k')),
          { by: 'calibration', at, why: `Fitted to ${names} (calibrate, ${r.stop})` }
        );
        ctx.draft = next;
        ctx.steps.push(`Calibrate ${ids.join(', ')} to ${names}`);
      }
      ctx.lastCalibration = { model: next, result: r };
      return {
        rates: r.rates.map((x) => ({
          flow: x.edgeId,
          before: x.before,
          after: x.after,
          se: x.se,
          interval95: x.interval ?? null,
          informed: x.informed,
        })),
        fits: r.fits.map((f) => ({
          series: f.name,
          target: f.target,
          before: { rmse: f.before.rmse, nse: f.before.nse, r2: f.before.r2 },
          after: { rmse: f.after.rmse, nse: f.after.nse, r2: f.after.r2 },
        })),
        sseBefore: r.sseBefore,
        sseAfter: r.sseAfter,
        iterations: r.iterations,
        runs: r.runs,
        stop: r.stop,
        ...(r.uncertainty
          ? {
              uncertainty: {
                df: r.uncertainty.df,
                correlation: r.uncertainty.correlation,
                assumptions: r.uncertainty.assumptions,
              },
            }
          : {}),
        ...(r.comparison
          ? {
              comparison: {
                preferredByAic: r.comparison.preferredByAic,
                deltaAic: r.comparison.deltaAic,
                preferredByBic: r.comparison.preferredByBic,
                deltaBic: r.comparison.deltaBic,
                lrt: r.comparison.lrt,
              },
            }
          : {}),
        // What the data could not pin down (#63), with the app's own advice.
        ...(r.identifiability
          ? {
              identifiability: {
                flags: r.identifiability.flags.map((f) => ({ kind: f.kind, keys: f.keys })),
                advice: r.identifiability.advice,
                identifiable: r.identifiability.identifiable,
              },
            }
          : {}),
      };
    }

    case 'forecast': {
      const ids = Array.isArray(a.flows)
        ? [...new Set(a.flows.filter((x): x is string => typeof x === 'string'))]
        : [];
      if (ids.length === 0) refuse('Name at least one flow whose rate to fit.');
      for (const id of ids) if (!findEdge(m, id)) refuse(`There is no flow “${id}”.`);
      if (!ctx.forecast) refuse('Forecasting is not available here.');
      const checks = checksOf(m);
      if (checks.errors.length)
        refuse(
          `${checks.runs ? 'Fix the units before forecasting' : 'Fix these first'}: ${checks.errors.join(' · ')}`
        );
      const horizon = n(a, 'horizon');
      const holdout = n(a, 'holdout_from');
      const samples = n(a, 'samples');
      let f: ForecastResult;
      try {
        f = await ctx.forecast(m, ids, holdout === undefined ? {} : { holdoutFrom: holdout }, {
          seed: s(a, 'seed') ?? '1',
          ...(horizon !== undefined ? { horizon } : {}),
          ...(samples !== undefined ? { samples } : {}),
        });
      } catch (err) {
        refuse(err instanceof Error ? err.message : String(err));
      }
      const at = (b: ForecastResult['series'][number]['prediction'], t: number) => {
        const i = f.times.reduce(
          (best, x, j) => (Math.abs(x - t) < Math.abs(f.times[best]! - t) ? j : best),
          0
        );
        const r = (v: number) => Number(v.toPrecision(6));
        return {
          t: r(f.times[i]!),
          median: r(b.median[i]!),
          interval50: [r(b.p25[i]!), r(b.p75[i]!)],
          interval90: [r(b.p05[i]!), r(b.p95[i]!)],
        };
      };
      return {
        dataEnd: f.dataEnd,
        horizon: f.horizon,
        series: f.series.map((x) => ({
          series: x.name,
          target: x.target,
          atDataEnd: at(x.prediction, f.dataEnd),
          atHorizon: at(x.prediction, f.horizon),
          ...(x.coverage ? { heldOutCoverage: x.coverage } : {}),
        })),
        includes: f.manifest.sources,
        notIncluded: f.manifest.notIncluded,
        samples: f.manifest.samples,
        used: f.manifest.used,
        seed: f.manifest.seed,
        modelHash: f.manifest.modelHash,
      };
    }

    case 'propose_energese': {
      const source = s(a, 'source') ?? '';
      if (!source.trim()) refuse('Give the whole script.');
      if (!ctx.runEnergese) refuse('Running Energese scripts is not available here.');
      const out = await ctx.runEnergese(source, m);
      if (!out.ok)
        refuse(
          `The script did not build: ${[...out.problems, ...out.logs].slice(0, 12).join(' · ')}`
        );
      const next = out.model;
      const { changed, kept } = compareInputs(m, next);
      if (Object.keys(kept).length) next._provenance = kept;
      else delete next._provenance;
      commit(
        next,
        `Build from an Energese script: ${next.nodes.length} symbols, ${next.edges.length} flows`,
        changed,
        s(a, 'why')
      );
      return {
        symbols: next.nodes.length,
        flows: next.edges.length,
        assumed: changed.length,
        logs: out.logs,
        checks: checksOf(ctx.draft),
      };
    }

    case 'compute_metric': {
      const kind = s(a, 'metric');
      if (!isMetricKind(kind)) refuse(`There is no metric “${kind ?? ''}”.`);
      const period = n(a, 'period');
      if (period === undefined || !(period > 0)) refuse('Give a period greater than zero.');
      const d: Omit<MetricDefinition, 'id'> = { metric: kind, period };
      const seriesOk = (id: string) =>
        id.startsWith('flow:') ? !!findEdge(m, id.slice(5)) : !!findNode(m, id);
      for (const k of ['target', 'benchmark'] as const) {
        const id = s(a, k);
        if (id === undefined) continue;
        if (!seriesOk(id)) refuse(`There is no series “${id}”.`);
        d[k] = id;
      }
      const em: NonNullable<MetricDefinition['emergy']> = {};
      for (const [arg, key] of [
        ['renewable', 'renewable'],
        ['non_renewable', 'nonRenewable'],
        ['purchased', 'purchased'],
      ] as const) {
        const id = s(a, arg);
        if (id === undefined) continue;
        if (!seriesOk(id)) refuse(`There is no series “${id}”.`);
        em[key] = id;
      }
      if (Object.keys(em).length) d.emergy = em;
      const ps: Record<string, number> = {};
      for (const [arg, key] of [
        ['rate', 'rate'],
        ['risk_free', 'riskFree'],
        ['target_return', 'target'],
        ['periods_per_year', 'periodsPerYear'],
        ['initial', 'initial'],
      ] as const) {
        const v = n(a, arg);
        if (v !== undefined) ps[key] = v;
      }
      if (Object.keys(ps).length) d.params = ps;
      if (!ctx.runSeries) refuse('Running is not available here.');
      const checks = checksOf(m);
      if (!checks.runs) refuse(`Fix these first: ${checks.errors.join(' · ')}`);
      const value = evaluateMetric({ ...d, id: kind }, await ctx.runSeries(m), (id) =>
        id.startsWith('flow:')
          ? `flow ${id.slice(5)} (moved)`
          : (findNode(m, id)?.visual.label ?? id)
      );
      if (a.save === true) {
        ctx.draft = addMetric(ctx.draft, d).model;
        ctx.steps.push(`Add metric ${value.label}`);
      }
      return value;
    }

    case 'get_run_summary':
      return ctx.lastRun ?? { note: 'No run yet in this conversation: use run_model.' };

    case 'get_acceptance':
      return {
        criteria: (m._acceptance ?? []).map((c) => ({
          ...c,
          by: c.by.by,
          ...(c.by.why ? { why: c.by.why } : {}),
        })),
      };

    case 'evaluate_acceptance': {
      if (!ctx.runSeries) refuse('Running is not available here.');
      const list = m._acceptance ?? [];
      if (!list.length) refuse('The model has no acceptance criteria yet.');
      const checks = checksOf(m);
      if (!checks.runs) refuse(`Fix these first: ${checks.errors.join(' · ')}`);
      const run = await ctx.runSeries(m);
      const cal = ctx.lastCalibration?.model === m ? ctx.lastCalibration.result : null;
      const report = evaluateAcceptance(m, run, cal);
      const brief = (r: (typeof report.results)[number]) => ({
        id: r.id,
        name: r.name,
        verdict: r.verdict,
        ...(r.value !== undefined ? { value: r.value } : {}),
        ...(r.margin !== undefined ? { margin: r.margin } : {}),
        from: r.from,
        message: r.message,
      });
      return {
        accepted: report.accepted,
        passed: report.passed,
        failed: report.failed,
        notApplicable: report.notApplicable,
        results: report.results.filter((r) => r.active).map(brief),
        inactive: report.results
          .filter((r) => !r.active)
          .map((r) => ({ id: r.id, name: r.name, note: 'inactive: does not count' })),
      };
    }

    case 'propose_acceptance': {
      const raw = Array.isArray(a.criteria) ? a.criteria : [];
      if (!raw.length) refuse('Propose at least one criterion.');
      const by = {
        by: 'assistant' as const,
        at,
        ...ctx.author,
        ...(s(a, 'why') ? { why: s(a, 'why')! } : {}),
      };
      const out = raw.map((r, i) => criterionFrom(m, r, i, by));
      const next = addCriteria(m, out);
      ctx.draft = next;
      ctx.steps.push(
        `Propose acceptance criteria (inactive until approved): ${out.map((c) => c.name).join('; ')}`
      );
      return {
        added: next._acceptance!.slice(-out.length).map((c) => ({ id: c.id, name: c.name })),
        note: 'Inactive until the person approves them in the Acceptance dialog.',
      };
    }

    case 'list_data_sources':
    case 'search_data_source':
    case 'bind_data_source':
    case 'unbind_data_source':
    case 'fetch_bound_data': {
      const out = await runDataTool(ctx, name, a);
      if (!out.edit) return out.result;
      // Data keeps its own marks (`by: "data"`): nothing here is the assistant's assumption.
      commit(out.edit.model, out.edit.step);
      return { ...out.result, checks: checksOf(ctx.draft) };
    }

    case 'describe_site':
    case 'build_from_data': {
      const out = await runBuildTool(ctx, name, a);
      if (!out.edit) return out.result;
      // The build marks the plan's own numbers as the assistant's; data keeps its marks.
      ctx.draft = out.edit.model;
      ctx.steps.push(out.edit.step);
      return { ...out.result, checks: checksOf(ctx.draft) };
    }

    default:
      refuse(`There is no tool “${name}”.`);
  }
}

/** One proposed criterion from the tool's flat arguments, or a refusal saying what is wrong. */
function criterionFrom(
  m: StudioModel,
  raw: unknown,
  i: number,
  by: AcceptanceCriterion['by']
): AcceptanceCriterion {
  if (!raw || typeof raw !== 'object') refuse(`Criterion ${i + 1} is not an object.`);
  const r = raw as Args;
  const name = s(r, 'name')?.trim() || `Criterion ${i + 1}`;
  const kind = s(r, 'kind');
  const head = { id: `${kind ?? 'criterion'}-${i + 1}`, name, active: false, by };
  const need = (k: string): number => {
    const v = n(r, k);
    if (v === undefined) refuse(`“${name}” needs ${k}.`);
    return v;
  };
  const series = (): string => {
    const t = s(r, 'target');
    if (!t) refuse(`“${name}” needs a target.`);
    const ok = t.startsWith('flow:') ? findEdge(m, t.slice(5)) : findNode(m, t);
    if (!ok) refuse(`“${name}”: there is no symbol or flow “${t}”.`);
    return t;
  };
  switch (kind) {
    case 'fit':
    case 'validation': {
      const obsId = s(r, 'obs');
      if (!obsId || !(m._observations ?? []).some((o) => o.id === obsId))
        refuse(`“${name}”: there are no observations “${obsId ?? ''}”.`);
      const statistic = s(r, 'statistic') as AcceptanceStatistic | undefined;
      const stats: readonly string[] = ['nse', 'kge', 'r2', 'rmse', 'mae', 'pbias', 'abs-pbias'];
      if (!statistic || !stats.includes(statistic)) refuse(`“${name}” needs a statistic.`);
      const op = s(r, 'op');
      if (op !== '>=' && op !== '<=') refuse(`“${name}” needs op >= or <=.`);
      const threshold = need('threshold');
      const h = n(r, 'holdout_from');
      if (kind === 'validation')
        return {
          ...head,
          kind,
          obsId,
          statistic,
          op,
          threshold,
          holdoutFrom: need('holdout_from'),
        };
      return {
        ...head,
        kind,
        obsId,
        statistic,
        op,
        threshold,
        ...(h !== undefined ? { holdoutFrom: h } : {}),
      };
    }
    case 'bounds': {
      const target = series();
      const min = n(r, 'min');
      const max = n(r, 'max');
      if (min === undefined && max === undefined) refuse(`“${name}” needs min, max or both.`);
      return {
        ...head,
        kind,
        target,
        ...(min !== undefined ? { min } : {}),
        ...(max !== undefined ? { max } : {}),
      };
    }
    case 'balance':
      return { ...head, kind, tolerance: n(r, 'tolerance') ?? 1e-3 };
    case 'steady':
      return {
        ...head,
        kind,
        target: series(),
        from: need('from'),
        tolerance: n(r, 'tolerance') ?? 0.05,
      };
    case 'peak':
      return { ...head, kind, target: series(), window: [need('from'), need('to')] };
    case 'period':
      return { ...head, kind, target: series(), range: [need('from'), need('to')] };
    case 'parsimony':
      return { ...head, kind, maxParams: need('max_params') };
    case 'identifiability': {
      const c = n(r, 'max_correlation');
      const se = n(r, 'max_rel_se');
      if (c === undefined && se === undefined)
        refuse(`“${name}” needs max_correlation, max_rel_se or both.`);
      return {
        ...head,
        kind,
        ...(c !== undefined ? { maxCorrelation: c } : {}),
        ...(se !== undefined ? { maxRelSe: se } : {}),
      };
    }
    default:
      refuse(`“${name}”: unknown kind “${kind ?? ''}”.`);
  }
}

/** A short line naming a node by its type, for the catalogue in the system prompt. */
export function symbolCatalogue(): string {
  return CATALOGUE.filter((x) => x.palette)
    .map((x) => `- ${x.type} (${x.label}): ${x.summary}`)
    .join('\n');
}

/** Flows marked as bought with no money counter-flow yet (FR-TRX-001). */
export function unpaidTransactions(m: StudioModel): string[] {
  return m.edges.filter((e) => e.visual?.transaction && !partnerOf(m, e)).map((e) => e.id);
}

/** Storages of energy or materials with no loss to a heat sink (Odum: every storage loses). */
export function losslessStorages(m: StudioModel): string[] {
  const sinks = new Set(m.nodes.filter((x) => x.type === 'sink').map((x) => x.id));
  return (
    m.nodes
      .filter(
        (x) => symbolFor(x.type).holdsState && x.type !== 'sink' && !symbolFor(x.type).composite
      )
      // Money circulates and never goes to a heat sink (odum_reference “money”).
      .filter((x) => kindOfCarrierId(m, x.carrier) !== 'monetary')
      .filter((x) => !m.edges.some((e) => e.origin === x.id && sinks.has(e.target)))
      .map((x) => x.id)
  );
}

/**
 * The model in a few lines, sent with each message so a reply is about this
 * model (ADR 0016): its symbols, flows (with carrier and transaction) and
 * carriers by id, the storages with no loss to a heat sink, and the
 * transactions not yet paid for. Long models are cut short; describe_model
 * has it all.
 */
export function modelBrief(m: StudioModel, limit = 40): string {
  if (m.nodes.length === 0) return 'The model is empty.';
  const sym = m.nodes
    .slice(0, limit)
    .map(
      (x) =>
        `${x.id} (${x.type}${x.visual.label && x.visual.label !== x.id ? ` “${x.visual.label}”` : ''}${x.carrier ? `, ${x.carrier}` : ''})`
    );
  const trxMark = (e: (typeof m.edges)[number]): string => {
    const t = transactionOf(m, e);
    if (!t) return '';
    if (t.marked !== e) return ` [pays for ${t.marked.id}]`;
    const p = partnerOf(m, e);
    return p ? ` [transaction ↔ ${p.id}]` : ' [transaction, unpaid]';
  };
  const flows = m.edges
    .slice(0, limit)
    .map(
      (e) =>
        `${e.id}: ${e.origin}→${e.target} ${e.logic} k=${e.params.k}${e.carrier ? ` ${e.carrier}` : ''}${trxMark(e)}`
    );
  const carriers = (m.carriers ?? []).map((c) => {
    const unit = unitOf(c);
    return `${c.id} (${kindOf(c) ?? 'unknown'}${unit ? `, ${unit}` : ''})`;
  });
  const unpaid = unpaidTransactions(m);
  const lossless = losslessStorages(m);
  const more = (all: unknown[]) =>
    all.length > limit ? `; and ${all.length - limit} more (describe_model)` : '';
  return [
    `Symbols: ${sym.join(', ')}${more(m.nodes)}.`,
    `Flows: ${flows.length ? flows.join('; ') : 'none'}${more(m.edges)}.`,
    `Carriers: ${carriers.length ? carriers.join(', ') : 'none declared'}.`,
    ...(lossless.length ? [`Storages with no loss to a heat sink: ${lossless.join(', ')}.`] : []),
    ...(unpaid.length
      ? [`Marked transactions with no money flow: ${unpaid.join(', ')} (add_purchase).`]
      : []),
  ].join('\n');
}

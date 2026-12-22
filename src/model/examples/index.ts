/**
 * Built-in example models (FR-LIB-002). Each is drawn with Odum's own symbols
 * and runs on the pinned kernel unchanged; tests/kernel/examples.test.ts
 * runs every one and pins its final state.
 */
import { patternExample } from '../pattern.ts';
import { addBills } from '../bills.ts';
import type { ModelEdge, ModelNode, NodeType, StudioModel } from '../types.ts';

export interface Example {
  id: string;
  title: string;
  summary: string;
  model: StudioModel;
}

function n(
  id: string,
  type: NodeType,
  value: number,
  x: number,
  y: number,
  label: string,
  capacity?: number
): ModelNode {
  return { id, type, value, visual: { x, y, label, ...(capacity ? { capacity } : {}) } };
}

function f(
  id: string,
  origin: string,
  target: string,
  k: number,
  logic: ModelEdge['logic'] = 'linear',
  control?: string
): ModelEdge {
  return {
    id,
    origin,
    target,
    logic,
    params: { k, ...(control ? { control_node: control } : {}) },
  };
}

const grassland: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Grassland food chain',
    description: 'Sunlight drives a producer; grazers feed on it; both lose heat.',
  },
  config: { t_start: 0, t_end: 200, dt: 0.1, method: 'rk4' },
  nodes: [
    n('sun', 'source', 100, 100, 260, 'Sunlight'),
    n('grass', 'producer', 20, 330, 260, 'Grass', 200),
    n('grazers', 'consumer', 5, 580, 260, 'Grazers', 100),
    n('heat', 'sink', 0, 460, 480, 'Heat'),
  ],
  edges: [
    f('photosynthesis', 'sun', 'grass', 0.02),
    f('grazing', 'grass', 'grazers', 0.01, 'interaction', 'grazers'),
    f('grass_loss', 'grass', 'heat', 0.01),
    f('grazer_loss', 'grazers', 'heat', 0.02),
  ],
  _diagram: { boundaries: [{ id: 'pasture', x: 220, y: 150, w: 480, h: 420, label: 'Pasture' }] },
};

const predatorPrey: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Predator and prey',
    description: 'Lotka–Volterra cycles: predation is an interaction of prey and predators.',
  },
  config: { t_start: 0, t_end: 100, dt: 0.05, method: 'rk4' },
  nodes: [
    n('food', 'source', 1, 100, 220, 'Forage'),
    n('prey', 'storage', 40, 330, 220, 'Prey', 200),
    n('predator', 'storage', 9, 600, 220, 'Predators', 100),
    n('loss', 'sink', 0, 470, 420, 'Mortality'),
  ],
  edges: [
    f('births', 'food', 'prey', 1, 'interaction', 'prey'),
    f('predation', 'prey', 'predator', 0.02, 'interaction', 'predator'),
    f('predator_deaths', 'predator', 'loss', 0.4),
  ],
  _diagram: { boundaries: [] },
};

const reservoir: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Reservoir',
    description:
      'Catchment inflow fills a reservoir; the town draws through a saturating (limit) supply.',
  },
  config: { t_start: 0, t_end: 100, dt: 0.1, method: 'rk4' },
  nodes: [
    n('rain', 'source', 10, 100, 200, 'Catchment inflow'),
    n('reservoir', 'storage', 50, 360, 200, 'Reservoir', 300),
    n('town', 'consumer', 5, 620, 200, 'Town demand', 50),
    n('downstream', 'sink', 0, 360, 420, 'Downstream'),
  ],
  edges: [
    f('runoff', 'rain', 'reservoir', 0.8),
    f('release', 'reservoir', 'downstream', 0.02),
    {
      id: 'supply',
      origin: 'reservoir',
      target: 'town',
      logic: 'limit',
      params: { k: 0.05, threshold: 100 },
    },
  ],
  _diagram: { boundaries: [] },
  // Synthetic gauge readings (the run with a fixed ±4 % error pattern), to show the fit (M3).
  _observations: [
    {
      id: 'gauge',
      name: 'Reservoir gauge (synthetic)',
      target: 'reservoir',
      times: [0, 5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 100],
      values: [50, 76.4, 92.4, 115.8, 122.1, 150.7, 160.2, 184, 196.4, 196.7, 209, 203.4, 215.5],
    },
  ],
};

const household: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Household money',
    description: 'Income splits into tax, spending and saving; savings earn a return.',
  },
  config: { t_start: 0, t_end: 120, dt: 0.1, method: 'auto' },
  nodes: [
    n('income', 'source', 100, 80, 270, 'Income'),
    n('bank', 'storage', 1000, 260, 270, 'Bank account', 5000),
    n('savings', 'storage', 5000, 480, 420, 'Investments', 50000),
    n('spending', 'sink', 0, 720, 270, 'Spending'),
    n('tax', 'sink', 0, 260, 470, 'Tax'),
  ],
  edges: [
    f('pay', 'income', 'bank', 0.7),
    f('withholding', 'income', 'tax', 0.3),
    f('spend', 'bank', 'spending', 0.05),
    f('save', 'bank', 'savings', 0.01),
    f('drawdown', 'savings', 'bank', 0.002),
  ],
  _diagram: { boundaries: [{ id: 'home', x: 170, y: 160, w: 450, h: 380, label: 'Household' }] },
};

const economy: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Resource economy',
    description: 'Capital works with a renewable resource to make more capital.',
  },
  config: { t_start: 0, t_end: 100, dt: 0.1, method: 'rk4' },
  nodes: [
    n('resource', 'source', 10, 100, 250, 'Natural resources'),
    n('capital', 'storage', 100, 360, 250, 'Capital', 2000),
    n('households', 'storage', 50, 620, 140, 'Households', 1000),
    n('government', 'storage', 20, 620, 370, 'Government', 1000),
    n('waste', 'sink', 0, 820, 250, 'Depreciation'),
  ],
  edges: [
    f('production', 'resource', 'capital', 0.01, 'interaction', 'capital'),
    f('wages', 'capital', 'households', 0.05),
    f('taxes', 'capital', 'government', 0.03),
    f('investment', 'households', 'capital', 0.02),
    f('public_works', 'government', 'capital', 0.05),
    f('depreciation', 'capital', 'waste', 0.01),
    f('household_use', 'households', 'waste', 0.02),
    f('government_use', 'government', 'waste', 0.01),
  ],
  _diagram: {
    boundaries: [{ id: 'nation', x: 230, y: 50, w: 540, h: 420, label: 'National economy' }],
  },
};

/**
 * Evaporation is seasonal because sunlight is (issue #74): the sun is a forced
 * source, and evaporation an interaction of sunlight with the wetland's water,
 * J = k·Q_wetland·Q_sun, not a flow whose rate is forced. The water leaves to
 * the air; the sunlight used doing it goes to the heat sink, in proportion.
 */
const seasonal: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Seasonal river',
    description:
      'Rain and sunlight follow the seasons, half a year apart. A wetland stores the rain and drains to the river; sunlight evaporates its water, an interaction, with the used sunlight to the heat sink.',
  },
  config: { t_start: 0, t_end: 48, dt: 0.05, method: 'rk4' },
  nodes: [
    {
      ...n('rain', 'source', 10, 100, 220, 'Seasonal rain'),
      forcing: { waveform: 'sine', mean: 10, amplitude: 8, period: 12 },
    },
    n('wetland', 'storage', 40, 360, 220, 'Wetland', 150),
    n('river', 'sink', 0, 620, 220, 'River'),
    // Strongest half a year after the rain: a wet winter, a dry summer.
    {
      ...n('sun', 'source', 1, 100, 420, 'Sun'),
      forcing: { waveform: 'sine', mean: 1, amplitude: 0.8, period: 12, phase: 6 },
    },
    n('air', 'sink', 0, 620, 420, 'Air (evaporation)'),
    n('heat', 'sink', 0, 360, 580, 'Used sunlight'),
  ],
  edges: [
    f('inflow', 'rain', 'wetland', 0.5),
    f('drainage', 'wetland', 'river', 0.08),
    f('evaporation', 'wetland', 'air', 0.03, 'interaction', 'sun'),
    f('sunlight', 'sun', 'heat', 0.5, 'interaction', 'wetland'),
  ],
  _diagram: { boundaries: [] },
};

/** A bill of `amount` per month, out of the bank to whoever is paid (`to`). */
const bill = (to: string, amount: number): ModelEdge =>
  f(`${to}_bill`, 'bank', to, amount, 'constant');

/**
 * A renewal (issue #74): whoever is paid bills `amount` in the first month of
 * every `months`. The seller is a forced source whose level is what is due
 * that month, and the bank pays it over the month (÷ one month).
 */
const renewal = (
  to: string,
  seller: string,
  label: string,
  amount: number,
  months: number,
  x: number,
  y: number
): { node: ModelNode; edge: ModelEdge } => ({
  node: {
    ...n(seller, 'source', amount, x, y, label),
    forcing: {
      waveform: 'table',
      times: [0, 1, months],
      values: [amount, 0, 0],
      interpolation: 'step',
      extrapolation: 'cycle',
    },
  },
  edge: {
    id: `${to}_bill`,
    origin: 'bank',
    target: to,
    logic: 'ratio',
    params: { k: 1, numerator_node: seller, control_node: 'month' },
  },
});

const renewals = [
  renewal('shoes', 'shoe_shop', 'Shoes due, every 6 months', 150, 6, 1000, 250),
  renewal('car_insurance', 'insurer', 'Insurance due, yearly', 1200, 12, 640, 690),
  renewal('computer', 'computer_shop', 'Computer due, every 3 years', 2400, 36, 760, 690),
];

const budget: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Household budget',
    description:
      'Pay into the bank; every bill and renewal is paid out across the household’s boundary to whoever is paid, packed into nested groups (FR-GRP-001).',
  },
  // Months.
  config: { t_start: 0, t_end: 36, dt: 0.05, method: 'rk4' },
  nodes: [
    n('salary', 'source', 5200, 100, 300, 'Salary'),
    n('bank', 'storage', 2000, 340, 300, 'Bank account', 25000),
    n('savings', 'storage', 0, 340, 520, 'Savings', 50000),
    // Money paid out is not lost to a heat sink: it is the takings of whoever is
    // paid, another system outside the household's boundary (Odum's *Money*),
    // labelled by payee and what the household buys from them.
    n('rent', 'storage', 0, 640, 90, 'Landlord: Rent'),
    n('electricity', 'storage', 0, 760, 90, 'Power company: Electricity'),
    n('water', 'storage', 0, 880, 90, 'Water utility: Water'),
    n('phone', 'storage', 0, 640, 250, 'Phone company: Phone'),
    n('internet', 'storage', 0, 760, 250, 'Internet provider: Internet'),
    n('groceries', 'storage', 0, 640, 410, 'Supermarket: Groceries'),
    n('eating_out', 'storage', 0, 760, 410, 'Cafés: Eating out'),
    n('clothes', 'storage', 0, 880, 410, 'Clothes shop: Clothes'),
    n('shoes', 'storage', 0, 1000, 410, 'Shoe shop: Shoes'),
    n('car_insurance', 'storage', 0, 640, 570, 'Insurer: Car insurance'),
    n('computer', 'storage', 0, 760, 570, 'Computer shop: Computer'),
    ...renewals.map((r) => r.node),
    // What a renewal is paid over: one month.
    n('month', 'constant', 1, 480, 690, 'Paid over one month'),
  ],
  edges: [
    f('pay', 'salary', 'bank', 1),
    f('save', 'bank', 'savings', 0.1),
    bill('rent', 1800),
    bill('electricity', 150),
    bill('water', 60),
    bill('phone', 50),
    bill('internet', 70),
    bill('groceries', 700),
    bill('eating_out', 250),
    bill('clothes', 120),
    ...renewals.map((r) => r.edge),
  ],
  _diagram: {
    boundaries: [{ id: 'household', x: 220, y: 200, w: 260, h: 420, label: 'Household' }],
    groups: [
      { id: 'expenses', label: 'Expenses', nodes: [], collapsed: true },
      {
        id: 'housing',
        label: 'Housing',
        nodes: ['rent', 'electricity', 'water'],
        parent: 'expenses',
        collapsed: false,
      },
      {
        id: 'comms',
        label: 'Phone and internet',
        nodes: ['phone', 'internet'],
        parent: 'expenses',
        collapsed: false,
      },
      {
        id: 'living',
        label: 'Living',
        nodes: ['groceries', 'eating_out', 'clothes', 'shoes'],
        parent: 'expenses',
        collapsed: false,
      },
      {
        id: 'renewals',
        label: 'Renewals',
        nodes: ['car_insurance', 'computer', 'shoe_shop', 'insurer', 'computer_shop', 'month'],
        parent: 'expenses',
        collapsed: true,
      },
    ],
  },
};

/** A flow of `carrier` at a constant rate `k` per month. */
const paid = (id: string, o: string, t: string, k: number, carrier: string): ModelEdge => ({
  ...f(id, o, t, k, 'constant'),
  carrier,
});

const purchases: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Paying for electricity and streaming',
    description:
      'Odum’s transactions: electricity and a video stream flow in, money flows out against each (FR-TRX-001).',
  },
  // Months.
  config: { t_start: 0, t_end: 12, dt: 0.05, method: 'rk4' },
  nodes: [
    // Sellers on the left, the household on the right: each money flow runs back
    // alongside what it pays for, under one transaction diamond (Odum's convention).
    { ...n('grid', 'source', 1, 100, 140, 'Electricity grid'), carrier: 'electricity' },
    { ...n('appliances', 'sink', 0, 660, 140, 'Appliances'), carrier: 'electricity' },
    { ...n('streaming', 'source', 1, 100, 540, 'Streaming service'), carrier: 'video' },
    { ...n('screen', 'sink', 0, 660, 540, 'Screen time'), carrier: 'video' },
    { ...n('salary', 'source', 300, 880, 340, 'Salary'), carrier: 'aud' },
    { ...n('bank', 'storage', 1000, 660, 340, 'Bank account', 30000), carrier: 'aud' },
    { ...n('retailer', 'storage', 0, 100, 280, 'Power retailer', 2000), carrier: 'aud' },
    { ...n('streamer', 'storage', 0, 100, 400, 'Streaming company', 500), carrier: 'aud' },
  ],
  edges: [
    {
      ...paid('power', 'grid', 'appliances', 300, 'electricity'),
      coupled_edge: 'power_bill',
      visual: { transaction: { purpose: '04', tags: ['utilities'] } },
    },
    {
      ...paid('stream', 'streaming', 'screen', 50, 'video'),
      coupled_edge: 'subscription',
      visual: { transaction: { purpose: '08', tags: ['subscription'] } },
    },
    { ...f('pay', 'salary', 'bank', 1), carrier: 'aud' },
    { ...paid('power_bill', 'bank', 'retailer', 96, 'aud'), coupled_edge: 'power' },
    { ...paid('subscription', 'bank', 'streamer', 22, 'aud'), coupled_edge: 'stream' },
  ],
  carriers: [
    { id: 'electricity', unit: 'kW.h', _label: 'Electricity' },
    { id: 'video', unit: 'GBy', _label: 'Video stream' },
    { id: 'aud', _label: 'Australian dollar', _currency: 'AUD' },
  ],
  _diagram: { boundaries: [] },
};

/** A symbol drawn as one of the built-in icons in the icon view (FR-EDIT-014). */
const withIcon = (node: ModelNode, icon: string): ModelNode => ({
  ...node,
  visual: { ...node.visual, icon: `builtin:${icon}` },
});

const water: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Buying water for a home',
    description:
      'A utility sells water to a home, which pays from its bank account; the home is packed into one symbol that still shows which store each flow reaches (FR-GRP-001, FR-TRX-001).',
  },
  // Months.
  config: { t_start: 0, t_end: 24, dt: 0.05, method: 'rk4' },
  nodes: [
    withIcon({ ...n('rain', 'source', 400, 100, 140, 'Catchment rain'), carrier: 'water' }, 'rain'),
    withIcon(
      { ...n('dam', 'storage', 5000, 280, 140, 'Utility dam', 20000), carrier: 'water' },
      'water'
    ),
    withIcon(
      { ...n('revenue', 'storage', 0, 280, 340, 'Utility revenue', 2000), carrier: 'aud' },
      'bank'
    ),
    withIcon({ ...n('tank', 'storage', 2, 640, 140, 'Water tank', 10), carrier: 'water' }, 'tank'),
    withIcon({ ...n('use', 'sink', 0, 820, 140, 'Household use'), carrier: 'water' }, 'house'),
    withIcon(
      { ...n('bank', 'storage', 1500, 640, 340, 'Bank account', 5000), carrier: 'aud' },
      'bank'
    ),
    withIcon({ ...n('wages', 'source', 300, 900, 340, 'Wages'), carrier: 'aud' }, 'money'),
  ],
  edges: [
    { ...f('inflow', 'rain', 'dam', 1), carrier: 'water' },
    {
      ...paid('supply', 'dam', 'tank', 15, 'water'),
      coupled_edge: 'water_bill',
      visual: { transaction: { purpose: '04', tags: ['utilities'] } },
    },
    { ...f('drink', 'tank', 'use', 7.5), carrier: 'water' },
    { ...paid('water_bill', 'bank', 'revenue', 45, 'aud'), coupled_edge: 'supply' },
    { ...f('earn', 'wages', 'bank', 1), carrier: 'aud' },
  ],
  carriers: [
    { id: 'water', unit: 'kL', _label: 'Water' },
    { id: 'aud', _label: 'Australian dollar', _currency: 'AUD' },
  ],
  _diagram: {
    boundaries: [],
    groups: [
      { id: 'home', label: 'Home', nodes: ['tank', 'use', 'bank'], collapsed: true },
      { id: 'utility', label: 'Water utility', nodes: ['dam', 'revenue'], collapsed: false },
    ],
  },
};

/**
 * The same home, billed quarterly (issue #79): water builds up an amount owed
 * at the utility's tariff, paid from the bank half a month after each bill.
 * The tariff is synthetic (NFR-PRIV-002): a usage price, a daily supply charge
 * and a price rise after a year, like a utility's new prices each July.
 */
const waterBillDrawn: StudioModel = {
  ...structuredClone(water),
  metadata: {
    schema_version: 4,
    name: 'Water billed quarterly',
    description:
      'The home buys water continuously but is billed each quarter at the utility’s tariff (synthetic): what it owes builds up between bills and the bank pays each one half a month later (issue #79).',
    // Months, so the tariff's daily charge can be charged per month.
    _time_unit: 'mo',
  },
  config: { t_start: 0, t_end: 24, dt: 0.01, method: 'rk4' },
  edges: water.edges.map((e) =>
    e.id === 'supply'
      ? {
          ...structuredClone(e),
          visual: {
            transaction: {
              purpose: '04',
              tags: ['utilities'],
              billing: { period: 3, first: 3, terms: 0.5 },
            },
          },
        }
      : structuredClone(e)
  ),
  // Unpacked, so the billed flow and its bill mark show.
  _diagram: {
    boundaries: [],
    groups: [
      { id: 'home', label: 'Home', nodes: ['tank', 'use', 'bank'], collapsed: false },
      { id: 'utility', label: 'Water utility', nodes: ['dam', 'revenue'], collapsed: false },
    ],
  },
  _tariffs: [
    {
      id: 'water_tariff',
      label: 'Water tariff (example)',
      seller: 'utility',
      currency: 'AUD',
      usage: [{ price: 2.8 }],
      fixed: 0.4,
      changes: [{ from: 12, usage: [{ price: 3 }], fixed: 0.42 }],
      source: 'Synthetic example prices, not a real utility’s tariff',
      example: true,
    },
  ],
};

/**
 * Synthetic bills for it (issue #80), each its meter reading at the tariff:
 * close to the forecast but for a leak in the fifth quarter.
 */
const waterBill = addBills(
  waterBillDrawn,
  (
    [
      [3, 44.1, 160.01],
      [6, 46.2, 165.89],
      [9, 45.3, 163.37],
      [12, 43.8, 159.17],
      [15, 61.5, 222.85],
      [18, 45.6, 175.15],
      [21, 44.7, 172.45],
    ] as const
  ).map(([at, usage, amount]) => ({ flow: 'water_bill', at, usage, amount, source: 'example' }))
);

/** A switch driven by one of the example on/off patterns (ADR 0023). */
const patterned = (node: ModelNode, example: string): ModelNode => ({
  ...node,
  forcing: structuredClone(patternExample(example)!.forcing),
});

const fridge: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Fridge on the grid',
    description:
      'A fridge compressor switches on and off with its duty cycle (an example pattern, synthetic), drawing from the grid to keep the cold store topped up while heat leaks in.',
  },
  // Hours.
  config: { t_start: 0, t_end: 24, dt: 0.01, method: 'rk4' },
  nodes: [
    { ...n('grid', 'source', 1, 100, 220, 'Grid supply'), carrier: 'electricity' },
    patterned(
      {
        ...n('compressor', 'switch', 0, 330, 220, 'Compressor'),
        params: { k: 0.15 },
        carrier: 'electricity',
      },
      'fridge'
    ),
    n('cold', 'storage', 0.5, 560, 220, 'Cold store', 1),
    n('heat', 'sink', 0, 560, 420, 'Heat leak'),
  ],
  edges: [
    { ...f('draw', 'grid', 'compressor', 1), carrier: 'electricity' },
    f('cooling', 'compressor', 'cold', 1),
    f('leak', 'cold', 'heat', 0.1),
  ],
  carriers: [{ id: 'electricity', unit: 'kW.h', _label: 'Electricity' }],
  _diagram: { boundaries: [{ id: 'kitchen', x: 230, y: 120, w: 450, h: 400, label: 'Kitchen' }] },
};

const waterWeek: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Household water over a week',
    description:
      'Taps run in morning and evening peaks, longer at the weekend (an example pattern, synthetic); the mains supply passes only while they are on.',
  },
  // Hours.
  config: { t_start: 0, t_end: 168, dt: 0.05, method: 'rk4' },
  nodes: [
    { ...n('mains', 'source', 1, 100, 220, 'Mains water'), carrier: 'water' },
    patterned(
      { ...n('taps', 'switch', 0, 330, 220, 'Taps'), params: { k: 0.2 }, carrier: 'water' },
      'water'
    ),
    { ...n('used', 'storage', 0, 560, 220, 'Used this week', 5), carrier: 'water' },
  ],
  edges: [
    { ...f('supply', 'mains', 'taps', 1), carrier: 'water' },
    { ...f('use', 'taps', 'used', 1), carrier: 'water' },
  ],
  carriers: [{ id: 'water', unit: 'kL', _label: 'Water' }],
  _diagram: { boundaries: [{ id: 'home', x: 230, y: 120, w: 450, h: 260, label: 'Home' }] },
};

/** A storage that holds what it is given up to `capacity`, then does what `kind` says (issue #84). */
const store = (
  node: ModelNode,
  kind: NonNullable<ModelNode['_capacity_kind']>,
  goal?: number
): ModelNode => ({
  ...node,
  _capacity_kind: kind,
  visual: { ...node.visual, ...(goal !== undefined ? { goal } : {}) },
});

const capacities: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Rain tank, dam and wetland',
    description:
      'Three kinds of store (issue #84): a rainwater tank with a hard cap refuses rain once full; a dam spills its excess over the spillway; the wetland below has no ceiling, so its fill reads against its highest level so far and a goal.',
  },
  // Months.
  config: { t_start: 0, t_end: 36, dt: 0.05, method: 'rk4' },
  nodes: [
    {
      ...n('rain', 'source', 60, 100, 260, 'Seasonal rain'),
      carrier: 'water',
      forcing: { waveform: 'sine', mean: 60, amplitude: 50, period: 12 },
    },
    { ...store(n('tank', 'storage', 1, 360, 100, 'Rainwater tank', 5), 'hard'), carrier: 'water' },
    { ...n('home', 'sink', 0, 620, 100, 'Household use'), carrier: 'water' },
    { ...store(n('dam', 'storage', 600, 360, 340, 'Dam', 1000), 'spill'), carrier: 'water' },
    { ...n('town', 'sink', 0, 620, 340, 'Town supply'), carrier: 'water' },
    {
      ...store(n('wetland', 'storage', 0, 360, 560, 'Wetland below'), 'unbounded', 1500),
      carrier: 'water',
    },
    { ...n('sea', 'sink', 0, 620, 560, 'To the sea'), carrier: 'water' },
  ],
  edges: [
    { ...f('roof', 'rain', 'tank', 0.1), carrier: 'water' },
    { ...f('use', 'tank', 'home', 1), carrier: 'water' },
    { ...f('catchment', 'rain', 'dam', 3), carrier: 'water' },
    { ...f('supply', 'dam', 'town', 0.1), carrier: 'water' },
    {
      ...f('spillway', 'dam', 'wetland', 20),
      carrier: 'water',
      visual: { overflow: true },
    },
    { ...f('outflow', 'wetland', 'sea', 0.02), carrier: 'water' },
  ],
  carriers: [{ id: 'water', unit: 'kL', _label: 'Water' }],
  _diagram: { boundaries: [] },
};

/**
 * Issue #32: a household's bills, to calibrate end to end. Everything is a
 * guess except the observations, which are synthetic (shaped like a year of
 * monthly bills and bank statements; NFR-PRIV-002): the electricity bill's
 * shape, the grocery spend and the opening balance are for calibration to
 * find. The truth is in tests/kernel/bills.test.ts.
 */
const bills: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Household bills (calibrate me)',
    description:
      'Guessed bills and an opening balance, with three years of synthetic bills and bank statements to calibrate them against.',
  },
  // Months.
  config: { t_start: 0, t_end: 36, dt: 0.05, method: 'rk4' },
  nodes: [
    n('salary', 'source', 5200, 100, 260, 'Salary'),
    n('bank', 'storage', 2000, 360, 260, 'Bank account', 8000),
    // A guess: a flat $150 a month. The data say otherwise.
    n('retailer', 'source', 150, 100, 480, 'Electricity retailer'),
    n('month', 'constant', 1, 360, 600, 'Paid over one month'),
    n('rent', 'sink', 0, 640, 120, 'Rent'),
    n('groceries', 'sink', 0, 640, 260, 'Groceries'),
    n('electricity', 'sink', 0, 640, 400, 'Electricity'),
    n('savings', 'sink', 0, 360, 460, 'Savings'),
  ],
  edges: [
    f('pay', 'salary', 'bank', 1),
    bill('rent', 1800),
    bill('groceries', 600),
    {
      id: 'electricity_bill',
      origin: 'bank',
      target: 'electricity',
      logic: 'ratio',
      params: { k: 1, numerator_node: 'retailer', control_node: 'month' },
    },
    // Half of whatever sits in the account is moved to savings each month.
    f('save', 'bank', 'savings', 0.5),
  ],
  _diagram: { boundaries: [] },
  _observations: [
    {
      id: 'electricity_bills',
      name: 'Electricity bills (synthetic)',
      target: 'retailer',
      times: Array.from({ length: 37 }, (_, i) => i),
      values: [
        86, 103, 123, 156, 199, 221, 227, 225, 199, 161, 127, 100, 92, 97, 124, 163, 198, 213, 233,
        220, 202, 164, 121, 99, 93, 101, 126, 161, 201, 228, 228, 218, 200, 158, 122, 98, 89,
      ],
    },
    {
      id: 'bank_statements',
      name: 'Bank statements (synthetic)',
      target: 'bank',
      times: Array.from({ length: 37 }, (_, i) => i),
      values: [
        2988, 3809, 4237, 4505, 4644, 4619, 4657, 4695, 4712, 4741, 4771, 4895, 4858, 4917, 4917,
        4925, 4908, 4818, 4741, 4738, 4725, 4757, 4805, 4847, 4910, 4944, 4908, 4950, 4863, 4852,
        4786, 4760, 4748, 4771, 4831, 4906, 4897,
      ],
    },
  ],
};

/**
 * A toilet cistern, for checking a model against something anyone can measure
 * (issue #92, docs/verification/). The float valve is feedback: it lets mains
 * water in at a rate that falls as the level rises toward its setting
 * (`subtract`: k·(setting − level)). The flush valve is a switch, open while
 * the handle's pattern says so. Litres and seconds; the cistern is 40 × 15 cm
 * inside, so 1 cm of depth is 0.6 L.
 *
 * The readings are synthetic: a ruler read to the nearest 0.5 cm, from a
 * cistern that drains by Torricelli's law (Q ∝ √h) through its flush valve and
 * whose fill valve runs at a steady rate until its float shuts it over the last
 * 1.5 cm. Neither is what this model says (the kernel can't state √h, K-17), so
 * a fit is honest about model error rather than recovering its own numbers.
 * Fit before 175 s (a full flush and its refill), then check the half flush
 * after it, which the fit never saw.
 */
const CISTERN_CM = [
  10, 10, 10, 7.5, 5.5, 4, 2.5, 1.5, 1, 0.5, 0.5, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5,
  9.5, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 7.5, 5.5, 5, 6, 7, 8, 8.5, 9.5, 9.5, 10, 10, 10, 10,
  10, 10, 10, 10, 10, 10, 10, 10, 10,
];
const cistern: StudioModel = {
  metadata: {
    schema_version: 4,
    name: 'Toilet cistern',
    description:
      'A full flush, then a half flush: the flush valve drains the cistern and the float valve refills it, slowing as the level nears its setting. Synthetic ruler readings to calibrate on, and a half flush to test against (docs/verification/cistern-worksheet.tex).',
  },
  // Seconds.
  config: { t_start: 0, t_end: 330, dt: 0.05, method: 'rk4' },
  nodes: [
    withIcon(
      { ...n('mains', 'source', 6, 100, 220, 'Mains (float valve set at 6 L)'), carrier: 'water' },
      'water'
    ),
    withIcon({ ...n('tank', 'storage', 6, 340, 220, 'Cistern', 6), carrier: 'water' }, 'tank'),
    {
      ...n('flush_valve', 'switch', 0, 580, 220, 'Flush valve'),
      params: { k: 0.5 },
      carrier: 'water',
      // Pressed at 10 s and 180 s; the valve was heard to close at 13.5 s and 181 s.
      forcing: {
        waveform: 'table',
        times: [0, 10, 13.5, 180, 181],
        values: [0, 1, 0, 1, 0],
        interpolation: 'step',
        extrapolation: 'hold',
      },
    },
    { ...n('bowl', 'sink', 0, 800, 220, 'Bowl and sewer'), carrier: 'water' },
  ],
  edges: [
    { ...f('refill', 'mains', 'tank', 0.02, 'subtract', 'tank'), carrier: 'water' },
    { ...f('outlet', 'tank', 'flush_valve', 1), carrier: 'water' },
    { ...f('flush', 'flush_valve', 'bowl', 1), carrier: 'water' },
  ],
  carriers: [{ id: 'water', unit: 'L', _label: 'Water' }],
  _diagram: { boundaries: [{ id: 'bathroom', x: 220, y: 110, w: 480, h: 240, label: 'Bathroom' }] },
  _observations: [
    {
      id: 'ruler',
      name: 'Ruler in the cistern (synthetic, litres)',
      target: 'tank',
      unit: 'L',
      times: [
        0, 5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60,
        65, 70, 75, 80, 85, 90, 110, 130, 150, 170, 180, 180.5, 181, 181.5, 185, 190, 195, 200, 205,
        210, 215, 220, 225, 230, 235, 240, 245, 250, 255, 260, 280, 300, 320,
      ],
      values: CISTERN_CM.map((cm) => Math.round(cm * 0.6 * 100) / 100),
    },
  ],
};

export const EXAMPLES: readonly Example[] = [
  {
    id: 'grassland',
    title: grassland.metadata.name,
    summary: grassland.metadata.description ?? '',
    model: grassland,
  },
  {
    id: 'predator-prey',
    title: predatorPrey.metadata.name,
    summary: predatorPrey.metadata.description ?? '',
    model: predatorPrey,
  },
  {
    id: 'reservoir',
    title: reservoir.metadata.name,
    summary: reservoir.metadata.description ?? '',
    model: reservoir,
  },
  {
    id: 'household',
    title: household.metadata.name,
    summary: household.metadata.description ?? '',
    model: household,
  },
  {
    id: 'economy',
    title: economy.metadata.name,
    summary: economy.metadata.description ?? '',
    model: economy,
  },
  {
    id: 'seasonal',
    title: seasonal.metadata.name,
    summary: seasonal.metadata.description ?? '',
    model: seasonal,
  },
  {
    id: 'budget',
    title: budget.metadata.name,
    summary: budget.metadata.description ?? '',
    model: budget,
  },
  {
    id: 'purchases',
    title: purchases.metadata.name,
    summary: purchases.metadata.description ?? '',
    model: purchases,
  },
  {
    id: 'water',
    title: water.metadata.name,
    summary: water.metadata.description ?? '',
    model: water,
  },
  {
    id: 'water-bill',
    title: waterBill.metadata.name,
    summary: waterBill.metadata.description ?? '',
    model: waterBill,
  },
  {
    id: 'fridge',
    title: fridge.metadata.name,
    summary: fridge.metadata.description ?? '',
    model: fridge,
  },
  {
    id: 'water-week',
    title: waterWeek.metadata.name,
    summary: waterWeek.metadata.description ?? '',
    model: waterWeek,
  },
  {
    id: 'capacities',
    title: capacities.metadata.name,
    summary: capacities.metadata.description ?? '',
    model: capacities,
  },
  {
    id: 'bills',
    title: bills.metadata.name,
    summary: bills.metadata.description ?? '',
    model: bills,
  },
  {
    id: 'cistern',
    title: cistern.metadata.name,
    summary: cistern.metadata.description ?? '',
    model: cistern,
  },
];

export function exampleById(id: string): Example | undefined {
  return EXAMPLES.find((e) => e.id === id);
}

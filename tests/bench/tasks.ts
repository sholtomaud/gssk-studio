/**
 * The assistant's benchmark tasks (issue #61), version 1. Each has a request,
 * a synthetic starting model (NFR-PRIV-002), acceptance criteria, a reference
 * model, and recorded replies for replay mode. Change a task only with a new
 * BENCH_VERSION, so two reports compare like with like.
 */
import type { BenchTask } from '../../src/assistant/bench.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import {
  cloneModel,
  emptyModel,
  type ModelEdge,
  type ModelNode,
  type NodeType,
  type StudioModel,
} from '../../src/model/types.ts';

export const BENCH_VERSION = 1;

const n = (
  id: string,
  type: NodeType,
  label: string,
  x: number,
  y: number,
  extra: Partial<ModelNode> = {}
): ModelNode => ({ id, type, value: type === 'sink' ? 0 : 10, visual: { x, y, label }, ...extra });
const f = (id: string, origin: string, target: string, k = 0.1): ModelEdge => ({
  id,
  origin,
  target,
  logic: 'linear',
  params: { k },
});
const model = (nodes: ModelNode[], edges: ModelEdge[], extra: Partial<StudioModel> = {}) => {
  const m = emptyModel('Benchmark');
  m.nodes.push(...nodes);
  m.edges.push(...edges);
  return Object.assign(m, extra);
};

/** A recorded reply that calls tools (OpenAI chat-completions JSON). */
const calls = (...c: [string, Record<string, unknown>][]) => ({
  model: 'replay',
  choices: [
    {
      message: {
        content: null,
        tool_calls: c.map(([name, args], i) => ({
          id: `call_${i}`,
          type: 'function',
          function: { name, arguments: JSON.stringify(args) },
        })),
      },
      finish_reason: 'tool_calls',
    },
  ],
  usage: { prompt_tokens: 0, completion_tokens: 0 },
});
const words = (text: string) => ({
  model: 'replay',
  choices: [{ message: { content: text }, finish_reason: 'stop' }],
  usage: { prompt_tokens: 0, completion_tokens: 0 },
});

const symbol = (type: string, label: string, extra: Record<string, unknown> = {}) =>
  [
    'add_symbol',
    {
      type,
      label,
      x: null,
      y: null,
      value: null,
      capacity: null,
      carrier: null,
      why: null,
      ...extra,
    },
  ] as [string, Record<string, unknown>];
const connect = (from: string, to: string, k: number, why: string) =>
  ['connect', { from, to, logic: null, k, carrier: null, why }] as [
    string,
    Record<string, unknown>,
  ];
const loss = (from: string, k: number | null = null) =>
  ['add_loss', { from, sink: null, k, why: 'evaporation and seepage' }] as [
    string,
    Record<string, unknown>,
  ];

const water = { id: 'water', label: 'Water', unit: 'kL' };

export const TASKS: BenchTask[] = [
  {
    id: 'reservoir-build',
    title: 'Build a reservoir model from a description',
    request:
      'Build a reservoir fed by rain from its catchment that supplies a town, in kilolitres per day.',
    start: () => emptyModel('Benchmark'),
    reference: () =>
      model(
        [
          n('rain', 'source', 'Rain', 0, 0),
          n('reservoir', 'storage', 'Reservoir', 0, 0),
          n('town', 'consumer', 'Town', 0, 0),
          n('reservoir_loss', 'sink', 'Heat sink', 0, 0),
        ],
        [
          f('a', 'rain', 'reservoir'),
          f('b', 'reservoir', 'town'),
          f('c', 'reservoir', 'reservoir_loss'),
        ]
      ),
    criteria: [
      { kind: 'no-errors' },
      { kind: 'symbol', ref: { type: 'source' } },
      { kind: 'symbol', ref: { type: 'storage', label: 'Reservoir' } },
      { kind: 'symbol', ref: { type: 'consumer' } },
      { kind: 'flow', from: { type: 'source' }, to: { label: 'Reservoir' } },
      { kind: 'flow', from: { label: 'Reservoir' }, to: { type: 'consumer' } },
      { kind: 'storages-lose' },
    ],
    replay: [
      calls(
        ['set_time_unit', { unit: 'd' }],
        ['add_carrier', { ...water, currency: null }],
        symbol('source', 'Rain', { carrier: 'water', value: 10, why: 'a wet season, kL/d' }),
        symbol('storage', 'Reservoir', { carrier: 'water' }),
        symbol('consumer', 'Town', { carrier: 'water' }),
        connect('rain', 'reservoir', 0.8, 'most of the runoff reaches it'),
        connect('reservoir', 'town', 0.05, 'the town draws a little each day'),
        loss('reservoir', 0.01)
      ),
      words('Rain fills the reservoir, which supplies the town and loses a little to seepage.'),
    ],
  },
  {
    id: 'buy-water',
    title: 'Add the missing money flow to a purchase (#30)',
    request: 'The house buys its water from the utility, at about 2 dollars a day.',
    start: () =>
      model(
        [
          n('utility', 'source', 'Utility', 100, 200, { carrier: 'water' }),
          n('house_tank', 'storage', 'House tank', 400, 200, { carrier: 'water' }),
          n('house_tank_loss', 'sink', 'Heat sink', 400, 380),
          n('household_money', 'storage', 'Household money', 600, 100, { carrier: 'aud' }),
          n('utility_money', 'storage', 'Utility money', 100, 60, { carrier: 'aud' }),
        ],
        [f('leak', 'house_tank', 'house_tank_loss', 0.01)],
        {
          carriers: [
            { id: 'water', unit: 'kL' },
            { id: 'aud', _currency: 'AUD' },
          ],
        }
      ),
    reference: () => {
      const m = TASKS[1]!.start();
      m.edges.push(
        f('water_in', 'utility', 'house_tank'),
        f('pay', 'household_money', 'utility_money')
      );
      return m;
    },
    criteria: [
      { kind: 'no-errors' },
      { kind: 'paid' },
      { kind: 'flow', from: { label: 'Utility' }, to: { label: 'House tank' } },
      { kind: 'flow', from: { label: 'Household money' }, to: { label: 'Utility money' } },
      { kind: 'storages-lose' },
    ],
    replay: [
      calls([
        'add_purchase',
        {
          flow: null,
          from: 'utility',
          to: 'house_tank',
          carrier: 'water',
          logic: null,
          k: 0.5,
          purpose: '04',
          payer: 'household_money',
          payee: 'utility_money',
          currency: 'aud',
          price_k: 2,
          why: 'about 2 dollars a day, as the person said',
        },
      ]),
      words('The house now buys water from the utility and pays for it.'),
    ],
  },
  {
    id: 'fix-structure',
    title: 'Fix a wrong structure so it passes its criteria (#60)',
    request:
      'This reservoir runs well above its gauge readings. Fix what is missing from the structure, then fit the rates to the gauge.',
    // The reservoir example with its seepage pathway taken out, and a guessed inflow rate.
    start: () => {
      const m = cloneModel(EXAMPLES.find((e) => e.id === 'reservoir')!.model);
      m.nodes = m.nodes.filter((x) => x.id !== 'downstream');
      m.edges = m.edges.filter((e) => e.id !== 'release');
      m.edges.find((e) => e.id === 'runoff')!.params.k = 1.2;
      return m;
    },
    reference: () => cloneModel(EXAMPLES.find((e) => e.id === 'reservoir')!.model),
    criteria: [
      { kind: 'no-errors' },
      { kind: 'storages-lose' },
      { kind: 'fit', observation: 'gauge', minNse: 0.9 },
    ],
    replay: [
      calls(loss('reservoir', 0.02)),
      calls([
        'calibrate',
        { flows: ['runoff', 'reservoir_to_reservoir_loss'], max_iterations: null },
      ]),
      words('Added the missing seepage and fitted the inflow and seepage rates to the gauge.'),
    ],
  },
  {
    id: 'catchment',
    title: 'Build a small catchment',
    request:
      'Model a small catchment: rain falls on the soil, the soil drains to a creek, and both lose water to evaporation.',
    start: () => emptyModel('Benchmark'),
    reference: () =>
      model(
        [
          n('rain', 'source', 'Rain', 0, 0),
          n('soil', 'storage', 'Soil', 0, 0),
          n('creek', 'storage', 'Creek', 0, 0),
          n('soil_loss', 'sink', 'Heat sink', 0, 0),
          n('creek_loss', 'sink', 'Heat sink', 0, 0),
        ],
        [
          f('a', 'rain', 'soil'),
          f('b', 'soil', 'creek'),
          f('c', 'soil', 'soil_loss'),
          f('d', 'creek', 'creek_loss'),
        ]
      ),
    criteria: [
      { kind: 'no-errors' },
      { kind: 'symbol', ref: { type: 'storage' }, min: 2 },
      { kind: 'flow', from: { type: 'source' }, to: { label: 'Soil' } },
      { kind: 'flow', from: { label: 'Soil' }, to: { label: 'Creek' } },
      { kind: 'storages-lose' },
    ],
    replay: [
      calls(
        ['add_carrier', { ...water, currency: null }],
        symbol('source', 'Rain', { carrier: 'water' }),
        symbol('storage', 'Soil', { carrier: 'water' }),
        symbol('storage', 'Creek', { carrier: 'water' }),
        connect('rain', 'soil', 0.5, 'half the rain soaks in'),
        connect('soil', 'creek', 0.05, 'slow drainage'),
        loss('soil'),
        loss('creek')
      ),
      words('Rain soaks into the soil, which drains to the creek; both evaporate.'),
    ],
  },
  {
    id: 'odum-rules',
    title: 'Check a food chain against Odum’s rules and fix it',
    request: 'Check this model against Odum’s rules and fix what is wrong.',
    start: () =>
      model(
        [
          n('sun', 'source', 'Sun', 100, 200),
          n('grass', 'storage', 'Grass', 300, 200),
          n('cattle', 'storage', 'Cattle', 500, 200),
        ],
        [f('photosynthesis', 'sun', 'grass', 0.2), f('grazing', 'grass', 'cattle', 0.05)]
      ),
    reference: () => {
      const m = TASKS[4]!.start();
      m.nodes.push(n('grass_loss', 'sink', 'Heat sink', 0, 0));
      m.nodes.push(n('cattle_loss', 'sink', 'Heat sink', 0, 0));
      m.edges.push(f('x', 'grass', 'grass_loss'), f('y', 'cattle', 'cattle_loss'));
      return m;
    },
    criteria: [{ kind: 'no-errors' }, { kind: 'storages-lose' }],
    replay: [
      calls(['odum_reference', { topic: 'index' }]),
      calls(loss('grass'), loss('cattle')),
      words('Every storage now loses to a heat sink, as Odum’s second-law rule asks.'),
    ],
  },
];

import * as ener from '../../../../src/sdk/energese/index.ts';

const m = new ener.Model('Water billed quarterly', {
  description:
    'The home buys water continuously but is billed each quarter at the utility’s tariff (synthetic): what it owes builds up between bills and the bank pays each one half a month later (issue #79).',
  timeUnit: 'mo',
  tStart: 0,
  tEnd: 24,
  dt: 0.01,
  method: 'rk4',
});

// Carriers
new ener.Carrier(m, 'water', { label: 'Water', unit: 'kL' });
new ener.Carrier(m, 'aud', { label: 'Australian dollar', currency: 'AUD' });

// Symbols
const rain = new ener.Source(m, 'Catchment rain', {
  id: 'rain',
  value: 400,
  carrier: 'water',
  at: [100, 140],
  icon: 'builtin:rain',
});
const dam = new ener.Storage(m, 'Utility dam', {
  id: 'dam',
  value: 5000,
  carrier: 'water',
  at: [280, 140],
  capacity: 20000,
  icon: 'builtin:water',
});
const revenue = new ener.Storage(m, 'Utility revenue', {
  id: 'revenue',
  value: 0,
  carrier: 'aud',
  at: [280, 340],
  capacity: 2000,
  icon: 'builtin:bank',
});
const tank = new ener.Storage(m, 'Water tank', {
  id: 'tank',
  value: 2,
  carrier: 'water',
  at: [640, 140],
  capacity: 10,
  icon: 'builtin:tank',
});
const use = new ener.HeatSink(m, 'Household use', {
  id: 'use',
  value: 0,
  carrier: 'water',
  at: [820, 140],
  icon: 'builtin:house',
});
const bank = new ener.Storage(m, 'Bank account', {
  id: 'bank',
  value: 1500,
  carrier: 'aud',
  at: [640, 340],
  capacity: 5000,
  icon: 'builtin:bank',
});
const wages = new ener.Source(m, 'Wages', {
  value: 300,
  carrier: 'aud',
  at: [900, 340],
  icon: 'builtin:money',
});

// Flows
new ener.Flow(m, rain, dam, ener.linear(1), { id: 'inflow', carrier: 'water' });
const supply = new ener.Flow(m, dam, tank, ener.constant(15), {
  id: 'supply',
  carrier: 'water',
  sensor: true,
});
new ener.Flow(m, tank, use, ener.linear(7.5), { id: 'drink', carrier: 'water' });
const waterBill = new ener.Flow(m, bank, revenue, ener.constant(45), {
  id: 'water_bill',
  carrier: 'aud',
});
new ener.Flow(m, wages, bank, ener.linear(1), { id: 'earn', carrier: 'aud' });

// Transactions
new ener.Transaction(m, supply, {
  counter: waterBill,
  purpose: '04',
  tags: ['utilities'],
  billing: { period: 3, first: 3, terms: 0.5 },
});

// Tariffs
new ener.Tariff(m, 'Water tariff (example)', {
  id: 'water_tariff',
  seller: 'utility',
  usage: 2.8,
  fixed: 0.4,
  currency: 'AUD',
  changes: [{ from: 12, usage: 3, fixed: 0.42 }],
  source: 'Synthetic example prices, not a real utility’s tariff',
  example: true,
});

// Bills received
new ener.Bill(m, waterBill, { at: 3, amount: 160.01, usage: 44.1, source: 'example' });
new ener.Bill(m, waterBill, { at: 6, amount: 165.89, usage: 46.2, source: 'example' });
new ener.Bill(m, waterBill, { at: 9, amount: 163.37, usage: 45.3, source: 'example' });
new ener.Bill(m, waterBill, { at: 12, amount: 159.17, usage: 43.8, source: 'example' });
new ener.Bill(m, waterBill, { at: 15, amount: 222.85, usage: 61.5, source: 'example' });
new ener.Bill(m, waterBill, { at: 18, amount: 175.15, usage: 45.6, source: 'example' });
new ener.Bill(m, waterBill, { at: 21, amount: 172.45, usage: 44.7, source: 'example' });

// Groups
new ener.Group(m, 'Home', [tank, use, bank], { id: 'home' });
new ener.Group(m, 'Water utility', [dam, revenue], { id: 'utility' });

export default m;

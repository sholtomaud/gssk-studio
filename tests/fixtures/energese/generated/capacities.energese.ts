import * as ener from '../../../../src/sdk/energese/index.ts';

const m = new ener.Model('Rain tank, dam and wetland', {
  description:
    'Three kinds of store (issue #84): a rainwater tank with a hard cap refuses rain once full; a dam spills its excess over the spillway; the wetland below has no ceiling, so its fill reads against its highest level so far and a goal.',
  tStart: 0,
  tEnd: 36,
  dt: 0.05,
  method: 'rk4',
});

// Carriers
new ener.Carrier(m, 'water', { label: 'Water', unit: 'kL' });

// Symbols
const rain = new ener.Source(m, 'Seasonal rain', {
  id: 'rain',
  value: 60,
  carrier: 'water',
  at: [100, 260],
  forcing: { waveform: 'sine', period: 12, mean: 60, amplitude: 50 },
});
const tank = new ener.Storage(m, 'Rainwater tank', {
  id: 'tank',
  value: 1,
  carrier: 'water',
  at: [360, 100],
  capacity: 5,
  capacityKind: 'hard',
});
const home = new ener.HeatSink(m, 'Household use', {
  id: 'home',
  value: 0,
  carrier: 'water',
  at: [620, 100],
});
const dam = new ener.Storage(m, 'Dam', {
  value: 600,
  carrier: 'water',
  at: [360, 340],
  capacity: 1000,
  capacityKind: 'spill',
});
const town = new ener.HeatSink(m, 'Town supply', {
  id: 'town',
  value: 0,
  carrier: 'water',
  at: [620, 340],
});
const wetland = new ener.Storage(m, 'Wetland below', {
  id: 'wetland',
  value: 0,
  carrier: 'water',
  at: [360, 560],
  capacityKind: 'unbounded',
  goal: 1500,
});
const sea = new ener.HeatSink(m, 'To the sea', {
  id: 'sea',
  value: 0,
  carrier: 'water',
  at: [620, 560],
});

// Flows
new ener.Flow(m, rain, tank, ener.linear(0.1), { id: 'roof', carrier: 'water' });
new ener.Flow(m, tank, home, ener.linear(1), { id: 'use', carrier: 'water' });
new ener.Flow(m, rain, dam, ener.linear(3), { id: 'catchment', carrier: 'water' });
new ener.Flow(m, dam, town, ener.linear(0.1), { id: 'supply', carrier: 'water' });
new ener.Flow(m, dam, wetland, ener.linear(20), {
  id: 'spillway',
  carrier: 'water',
  overflow: true,
});
new ener.Flow(m, wetland, sea, ener.linear(0.02), { id: 'outflow', carrier: 'water' });

export default m;

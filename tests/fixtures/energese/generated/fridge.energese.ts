import * as ener from '../../../../src/sdk/energese/index.ts';

const m = new ener.Model('Fridge on the grid', {
  description:
    'A fridge compressor switches on and off with its duty cycle (an example pattern, synthetic), drawing from the grid to keep the cold store topped up while heat leaks in.',
  tStart: 0,
  tEnd: 24,
  dt: 0.01,
  method: 'rk4',
});

// Carriers
new ener.Carrier(m, 'electricity', { label: 'Electricity', unit: 'kW.h' });

// Symbols
const grid = new ener.Source(m, 'Grid supply', {
  id: 'grid',
  value: 1,
  carrier: 'electricity',
  at: [100, 220],
});
const compressor = new ener.Switch(m, 'Compressor', {
  value: 0,
  carrier: 'electricity',
  at: [330, 220],
  forcing: { waveform: 'square', period: 0.75, duty: 0.35, mean: 0.5, amplitude: 0.5 },
  params: { k: 0.15 },
});
const cold = new ener.Storage(m, 'Cold store', {
  id: 'cold',
  value: 0.5,
  at: [560, 220],
  capacity: 1,
});
const heat = new ener.HeatSink(m, 'Heat leak', { id: 'heat', value: 0, at: [560, 420] });

// Flows
new ener.Flow(m, grid, compressor, ener.linear(1), { id: 'draw', carrier: 'electricity' });
new ener.Flow(m, compressor, cold, ener.linear(1), { id: 'cooling' });
new ener.Flow(m, cold, heat, ener.linear(0.1), { id: 'leak' });

// Boundaries
new ener.Boundary(m, 'Kitchen', { id: 'kitchen', x: 230, y: 120, w: 450, h: 400 });

export default m;

import * as ener from '../../../../src/sdk/energese/index.ts';

const m = new ener.Model('Household water over a week', {
  description:
    'Taps run in morning and evening peaks, longer at the weekend (an example pattern, synthetic); the mains supply passes only while they are on.',
  tStart: 0,
  tEnd: 168,
  dt: 0.05,
  method: 'rk4',
});

// Carriers
new ener.Carrier(m, 'water', { label: 'Water', unit: 'kL' });

// Symbols
const mains = new ener.Source(m, 'Mains water', {
  id: 'mains',
  value: 1,
  carrier: 'water',
  at: [100, 220],
});
const taps = new ener.Switch(m, 'Taps', {
  value: 0,
  carrier: 'water',
  at: [330, 220],
  forcing: {
    waveform: 'table',
    times: [
      0, 6.5, 7.5, 18, 19.5, 30.5, 31.5, 42, 43.5, 54.5, 55.5, 66, 67.5, 78.5, 79.5, 90, 91.5,
      102.5, 103.5, 114, 115.5, 128, 130, 132, 133, 138, 140, 152, 154, 156, 157, 162, 164, 168,
    ],
    values: [
      0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0,
      1, 0, 0,
    ],
    interpolation: 'step',
    extrapolation: 'cycle',
  },
  params: { k: 0.2 },
});
const used = new ener.Storage(m, 'Used this week', {
  id: 'used',
  value: 0,
  carrier: 'water',
  at: [560, 220],
  capacity: 5,
});

// Flows
new ener.Flow(m, mains, taps, ener.linear(1), { id: 'supply', carrier: 'water' });
new ener.Flow(m, taps, used, ener.linear(1), { id: 'use', carrier: 'water' });

// Boundaries
new ener.Boundary(m, 'Home', { id: 'home', x: 230, y: 120, w: 450, h: 260 });

export default m;

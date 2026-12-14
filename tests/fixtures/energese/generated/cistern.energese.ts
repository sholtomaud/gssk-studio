import * as ener from '../../../../src/sdk/energese/index.ts';

const m = new ener.Model('Toilet cistern', {
  description:
    'A full flush, then a half flush: the flush valve drains the cistern and the float valve refills it, slowing as the level nears its setting. Synthetic ruler readings to calibrate on, and a half flush to test against (docs/verification/cistern-worksheet.tex).',
  tStart: 0,
  tEnd: 330,
  dt: 0.05,
  method: 'rk4',
});

// Carriers
new ener.Carrier(m, 'water', { label: 'Water', unit: 'L' });

// Symbols
const mains = new ener.Source(m, 'Mains (float valve set at 6 L)', {
  id: 'mains',
  value: 6,
  carrier: 'water',
  at: [100, 220],
  icon: 'builtin:water',
});
const tank = new ener.Storage(m, 'Cistern', {
  id: 'tank',
  value: 6,
  carrier: 'water',
  at: [340, 220],
  capacity: 6,
  icon: 'builtin:tank',
});
const flushValve = new ener.Switch(m, 'Flush valve', {
  value: 0,
  carrier: 'water',
  at: [580, 220],
  forcing: {
    waveform: 'table',
    times: [0, 10, 13.5, 180, 181],
    values: [0, 1, 0, 1, 0],
    interpolation: 'step',
    extrapolation: 'hold',
  },
  params: { k: 0.5 },
});
const bowl = new ener.HeatSink(m, 'Bowl and sewer', {
  id: 'bowl',
  value: 0,
  carrier: 'water',
  at: [800, 220],
});

// Flows
new ener.Flow(m, mains, tank, ener.subtract(0.02, tank), { id: 'refill', carrier: 'water' });
new ener.Flow(m, tank, flushValve, ener.linear(1), { id: 'outlet', carrier: 'water' });
new ener.Flow(m, flushValve, bowl, ener.linear(1), { id: 'flush', carrier: 'water' });

// Boundaries
new ener.Boundary(m, 'Bathroom', { id: 'bathroom', x: 220, y: 110, w: 480, h: 240 });

export default m;

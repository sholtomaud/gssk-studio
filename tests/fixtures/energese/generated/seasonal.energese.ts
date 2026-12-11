import * as ener from '../../../../src/sdk/energese/index.ts';

const m = new ener.Model('Seasonal river', {
  description:
    'Rain and sunlight follow the seasons, half a year apart. A wetland stores the rain and drains to the river; sunlight evaporates its water, an interaction, with the used sunlight to the heat sink.',
  tStart: 0,
  tEnd: 48,
  dt: 0.05,
  method: 'rk4',
});

// Symbols
const rain = new ener.Source(m, 'Seasonal rain', {
  id: 'rain',
  value: 10,
  at: [100, 220],
  forcing: { waveform: 'sine', period: 12, mean: 10, amplitude: 8 },
});
const wetland = new ener.Storage(m, 'Wetland', { value: 40, at: [360, 220], capacity: 150 });
const river = new ener.HeatSink(m, 'River', { value: 0, at: [620, 220] });
const sun = new ener.Source(m, 'Sun', {
  value: 1,
  at: [100, 420],
  forcing: { waveform: 'sine', period: 12, phase: 6, mean: 1, amplitude: 0.8 },
});
const air = new ener.HeatSink(m, 'Air (evaporation)', { id: 'air', value: 0, at: [620, 420] });
const heat = new ener.HeatSink(m, 'Used sunlight', { id: 'heat', value: 0, at: [360, 580] });

// Flows
new ener.Flow(m, rain, wetland, ener.linear(0.5), { id: 'inflow' });
new ener.Flow(m, wetland, river, ener.linear(0.08), { id: 'drainage' });
new ener.Flow(m, wetland, air, ener.interaction(0.03, sun), { id: 'evaporation' });
new ener.Flow(m, sun, heat, ener.interaction(0.5, wetland), { id: 'sunlight' });

export default m;

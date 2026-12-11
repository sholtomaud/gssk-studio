/**
 * The Seasonal river as it was before issue #74: its evaporation is a flow
 * whose rate is forced. Flow forcing is deprecated but still loads and runs
 * (ADR 0024), so the forcing tests keep this model to hold it to the kernel.
 */
import type { StudioModel } from '../../src/model/types.ts';

const at = (x: number, y: number, label: string, capacity?: number) => ({
  x,
  y,
  label,
  ...(capacity ? { capacity } : {}),
});

export function legacySeasonal(): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Seasonal river (forced flow)' },
    config: { t_start: 0, t_end: 48, dt: 0.05, method: 'rk4' },
    nodes: [
      {
        id: 'rain',
        type: 'source',
        value: 10,
        forcing: { waveform: 'sine', mean: 10, amplitude: 8, period: 12 },
        visual: at(100, 220, 'Seasonal rain'),
      },
      { id: 'wetland', type: 'storage', value: 40, visual: at(360, 220, 'Wetland', 150) },
      { id: 'river', type: 'sink', value: 0, visual: at(620, 220, 'River') },
      { id: 'air', type: 'sink', value: 0, visual: at(360, 420, 'Evaporation') },
    ],
    edges: [
      { id: 'inflow', origin: 'rain', target: 'wetland', logic: 'linear', params: { k: 0.5 } },
      { id: 'drainage', origin: 'wetland', target: 'river', logic: 'linear', params: { k: 0.08 } },
      {
        id: 'evaporation',
        origin: 'wetland',
        target: 'air',
        logic: 'linear',
        params: { k: 0.01 },
        forcing: { waveform: 'square', mean: 0.03, amplitude: 0.02, period: 12, phase: 3 },
      },
    ],
    _diagram: { boundaries: [] },
  };
}

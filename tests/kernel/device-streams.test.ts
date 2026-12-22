/** Every run manifest lists the device streams its model holds (issue #103, NFR-HON-001). */
import { describe, expect, it } from 'vitest';
import { deviceObservation } from '../../src/devices/observations.ts';
import type { DeviceRecord } from '../../src/devices/record.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { cloneModel } from '../../src/model/types.ts';
import { runModel } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

const device: DeviceRecord = {
  id: '0f8fad5b-d9cb-469f-a165-70867728950e',
  name: 'Tank gauge',
  firmware: { version: '1.0.0', hash: 'feed' },
  sensor: { model: 'HC-SR04', quantity: 'depth', unit: 'cm' },
  method: { name: 'Ultrasonic', gain: 1, offset: 0 },
  sampleRateHz: 1,
  createdAt: '2026-12-21T00:00:00.000Z',
};

describe('run manifest streams (issue #103)', () => {
  it('names each device stream, and leaves the model hash alone', async () => {
    const kernel = await loadKernel();
    const ex = EXAMPLES[0]!.model;
    const m = cloneModel(ex);
    const readings = [0, 1].map((t) => ({
      time: '2026-12-21T00:00:00.000Z',
      t,
      reading: t,
      value: t,
      unit: 'cm',
    }));
    m._observations = [...(m._observations ?? []), deviceObservation(m, device, readings, null)];
    const plain = await runModel(kernel, ex);
    const withDevice = await runModel(kernel, m);
    expect(plain.manifest.streams).toBeUndefined();
    expect(withDevice.manifest.streams).toEqual([
      {
        series: 'tank_gauge',
        device: device.id,
        name: 'Tank gauge',
        firmware: '1.0.0',
        firmwareHash: 'feed',
        method: 'Ultrasonic',
        points: 2,
      },
    ]);
    expect(withDevice.manifest.modelHash).toBe(plain.manifest.modelHash);
  });
});

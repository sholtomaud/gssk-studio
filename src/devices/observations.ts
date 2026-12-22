/**
 * Device data in a model (issue #103, NFR-HON-001): a stream becomes an
 * observation series that carries its device record, and every run manifest
 * lists the streams the model holds.
 */
import { uniqueId } from '../model/ids.ts';
import type { ObservationSeries, StudioModel } from '../model/types.ts';
import { deviceRef, type DeviceRecord } from './record.ts';
import type { Reading } from './protocol.ts';

/** A stream the run manifest names. */
export interface StreamRef {
  /** The observation series' id in the model. */
  series: string;
  device: string;
  name: string;
  firmware: string;
  firmwareHash?: string;
  method: string;
  points: number;
}

/** Readings as an observation series of `model`, on the device's own time `t`. */
export function deviceObservation(
  model: StudioModel,
  device: DeviceRecord,
  readings: readonly Reading[],
  target: string | null
): ObservationSeries {
  const taken = new Set((model._observations ?? []).map((o) => o.id));
  const pts = [...readings].sort((a, b) => a.t - b.t);
  return {
    id: uniqueId(device.name, taken),
    name: `${device.name} (${device.sensor.quantity})`,
    target,
    times: pts.map((r) => r.t),
    values: pts.map((r) => r.value),
    unit: device.sensor.unit,
    source: `device: ${device.name}`,
    device: deviceRef(device),
  };
}

/** The device streams a model's observations hold, for its run manifest. */
export function streamsOf(model: StudioModel): StreamRef[] {
  return (model._observations ?? []).flatMap((o) =>
    o.device
      ? [
          {
            series: o.id,
            device: o.device.id,
            name: o.device.name,
            firmware: o.device.firmware,
            ...(o.device.firmwareHash ? { firmwareHash: o.device.firmwareHash } : {}),
            method: o.device.method,
            points: o.times.length,
          },
        ]
      : []
  );
}

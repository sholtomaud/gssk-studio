/**
 * A run with data-bound inputs (issue #52, ADR 0040): the manifest lists each
 * binding and the hash of the response its values came from (NFR-HON-001),
 * and a series bound as forcing drives the source in the kernel run.
 */
import { describe, expect, it } from 'vitest';
import { applySeries, setBinding } from '../../src/data/bindings.ts';
import { emptyModel, type StudioModel } from '../../src/model/types.ts';
import { runModel } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 10, 1);

function catchment(): StudioModel {
  const m = emptyModel('Synthetic catchment');
  m.metadata._time_unit = 'd';
  m.config = { ...m.config, t_start: 0, t_end: 4, dt: 0.25 };
  m.nodes.push(
    { id: 'rain', type: 'source', value: 0, visual: { x: 0, y: 0 } },
    { id: 'dam', type: 'storage', value: 0, visual: { x: 100, y: 0 } }
  );
  m.edges.push({ id: 'in', origin: 'rain', target: 'dam', logic: 'linear', params: { k: 1 } });
  return m;
}

describe('runs with data bindings (issue #52)', () => {
  it('drive the source from the bound series and list the binding in the manifest', async () => {
    const kernel = await loadKernel();
    const bound = setBinding(catchment(), {
      id: 'b1',
      target: 'rain',
      role: 'forcing',
      source: 'local-server',
      site: 'G1',
      variable: 'rain',
      from: T0,
      to: T0 + 4 * DAY,
      step: 'day',
    });
    const m = applySeries(
      bound,
      'b1',
      {
        t: [0, 1, 2, 3, 4].map((i) => T0 + i * DAY),
        v: [2, 2, 2, 2, 2],
        unit: 'mm',
        provenance: {
          source: 'local-server',
          url: 'http://127.0.0.1:8765/x',
          retrievedAt: '2026-12-21T00:00:00.000Z',
          licence: 'Your own data',
          attribution: 'x',
          sha256: 'cd'.repeat(32),
        },
      },
      '2026-12-21T00:00:00.000Z'
    );
    const plain = await runModel(kernel, catchment());
    const run = await runModel(kernel, m);
    expect(plain.manifest.bindings).toBeUndefined();
    expect(run.manifest.bindings).toEqual([
      expect.objectContaining({
        binding: 'b1',
        role: 'forcing',
        sha256: 'cd'.repeat(32),
        points: 5,
      }),
    ]);
    const dam = run.nodes.find((n) => n.id === 'dam')!.values;
    const damPlain = plain.nodes.find((n) => n.id === 'dam')!.values;
    expect(dam.at(-1)!).toBeGreaterThan(damPlain.at(-1)!);
  });
});

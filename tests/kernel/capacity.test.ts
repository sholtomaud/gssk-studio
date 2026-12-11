import { beforeAll, describe, expect, it } from 'vitest';
import { canonicalJson, toKernelModel } from '../../src/model/kernel-json.ts';
import type { ModelEdge, ModelNode, StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const V = { x: 0, y: 0 };

/** Rain at 5 a time unit into a tank of capacity 100, which drains slowly to use. */
function tank(kind: ModelNode['_capacity_kind'], extra: ModelEdge[] = []): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Tank' },
    config: { t_start: 0, t_end: 60, dt: 0.05, method: 'rk4' },
    nodes: [
      { id: 'rain', type: 'source', value: 5, visual: V },
      {
        id: 'tank',
        type: 'storage',
        value: 20,
        ...(kind ? { _capacity_kind: kind } : {}),
        visual: { ...V, capacity: 100 },
      },
      { id: 'use', type: 'sink', value: 0, visual: V },
      { id: 'river', type: 'storage', value: 0, visual: V },
    ],
    edges: [
      { id: 'fill', origin: 'rain', target: 'tank', logic: 'constant', params: { k: 5 } },
      { id: 'draw', origin: 'tank', target: 'use', logic: 'linear', params: { k: 0.01 } },
      ...extra,
    ],
    _diagram: { boundaries: [] },
  };
}

const overflow: ModelEdge = {
  id: 'spillway',
  origin: 'tank',
  target: 'river',
  logic: 'linear',
  params: { k: 20 },
  visual: { overflow: true },
};

const series = (r: Awaited<ReturnType<typeof runModel>>, id: string) =>
  Array.from(r.nodes.find((n) => n.id === id)!.values);

describe('storage capacity kinds (issue #84, ADR 0025)', () => {
  it('a reference level is only a level: the stock rises past it, as before', async () => {
    const r = await runModel(kernel, tank(undefined));
    expect(r.final.tank).toBeGreaterThan(200);
    expect(r.refused).toEqual([]);
  });

  it('a hard cap holds the stock at the cap and reports what it refused', async () => {
    const m = tank('hard');
    const r = await runModel(kernel, m);
    const level = series(r, 'tank');
    // Within one step's inflow of the cap, never further.
    expect(Math.max(...level)).toBeLessThan(100 + 5 * m.config.dt);
    expect(r.final.tank).toBeCloseTo(100, 0);
    // Rain in = stored + used + refused.
    const refused = r.refused!.find((x) => x.id === 'tank')!;
    const total = refused.values[refused.values.length - 1]!;
    expect(total).toBeGreaterThan(100);
    expect(20 + 5 * 60).toBeCloseTo(r.final.tank! + r.final.use! + total, 6);
    // Nothing is refused before the tank is full.
    const full = level.findIndex((v) => v > 99.9);
    expect(refused.values[Math.max(0, full - 2)]!).toBeLessThan(1e-9);
  });

  it('a spill routes the excess along its overflow, conserving mass', async () => {
    const m = tank('spill', [overflow]);
    const r = await runModel(kernel, m);
    expect(Math.max(...series(r, 'tank'))).toBeLessThan(100 + 5 * m.config.dt);
    expect(r.final.river).toBeGreaterThan(100);
    expect(20 + 5 * 60).toBeCloseTo(r.final.tank! + r.final.use! + r.final.river!, 6);
    // Below the capacity the overflow carries nothing.
    const river = series(r, 'river');
    expect(river[10]!).toBe(0);
  });

  it('sends the ceiling as subtract logic against a hidden capacity constant', () => {
    const k = toKernelModel(tank('spill', [overflow]));
    expect(k.nodes).toContainEqual({ id: 'tank__capacity', type: 'constant', value: 100 });
    expect(k.edges.find((e) => e.id === 'spillway')).toMatchObject({
      logic: 'subtract',
      params: { k: 20, control_node: 'tank__capacity' },
    });
    const hard = toKernelModel(tank('hard'));
    expect(hard.edges.find((e) => e.id === 'tank__refuse')).toMatchObject({
      origin: 'tank',
      target: 'tank__refused',
      logic: 'subtract',
      params: { k: 20, control_node: 'tank__capacity' },
    });
    kernel.init(canonicalJson(hard)).free();
    // Unbounded and unset change nothing the kernel runs.
    expect(toKernelModel(tank('unbounded'))).toEqual(toKernelModel(tank(undefined)));
  });
});

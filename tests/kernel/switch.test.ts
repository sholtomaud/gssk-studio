import { beforeAll, describe, expect, it } from 'vitest';
import { switchState } from '../../src/model/switch.ts';
import type { ModelEdge, ModelNode, StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel, type RunResult } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const node = (id: string, type: ModelNode['type'], value: number, params?: ModelNode['params']) =>
  ({ id, type, value, ...(params ? { params } : {}), visual: { x: 0, y: 0 } }) as ModelNode;
const flow = (id: string, origin: string, target: string, k: number): ModelEdge => ({
  id,
  origin,
  target,
  logic: 'linear',
  params: { k },
});

function model(nodes: ModelNode[], edges: ModelEdge[]): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Switch' },
    config: { t_start: 0, t_end: 20, dt: 0.05, method: 'rk4' },
    nodes,
    edges,
    _diagram: { boundaries: [] },
  } as StudioModel;
}

/** The app's state at every sample, beside how much `out` gained by the next one. */
function trace(m: StudioModel, r: RunResult): { on: boolean; gained: number }[] {
  const out = r.nodes.find((n) => n.id === 'out')!.values;
  const rows: { on: boolean; gained: number }[] = [];
  for (let i = 0; i + 1 < r.times.length; i++) {
    const levels = new Map(r.nodes.map((n) => [n.id, n.values[i]!]));
    const s = switchState(m, 'sw', levels)!;
    const next = switchState(m, 'sw', new Map(r.nodes.map((n) => [n.id, n.values[i + 1]!])))!;
    // Stay off the crossings, where a step's inner stages can fall on either side.
    const near = (x: typeof s) => Math.abs(x.level - x.threshold) < 0.25;
    if (next.on !== s.on || near(s) || near(next)) continue;
    rows.push({ on: s.on, gained: out[i + 1]! - out[i]! });
  }
  return rows;
}

function expectMatchesKernel(rows: { on: boolean; gained: number }[]): void {
  expect(rows.some((r) => r.on)).toBe(true);
  expect(rows.some((r) => !r.on)).toBe(true);
  for (const r of rows) {
    if (r.on) expect(r.gained).toBeGreaterThan(1e-9);
    else expect(Math.abs(r.gained)).toBeLessThan(1e-12);
  }
}

describe('switch state (FR-RES-003): the app’s rule matches the kernel’s', () => {
  it('a sensor on the second flow in turns it off as its level falls past the threshold', async () => {
    const m = model(
      [
        node('tank', 'storage', 100),
        node('level', 'storage', 5),
        node('drain', 'sink', 0),
        node('sw', 'switch', 0, { k: 0.1, threshold: 2 }),
        node('out', 'storage', 0),
      ],
      [
        flow('draw', 'tank', 'sw', 1),
        flow('sense', 'level', 'sw', 1),
        flow('fall', 'level', 'drain', 0.2),
        flow('pass', 'sw', 'out', 1),
      ]
    );
    expectMatchesKernel(trace(m, await runModel(kernel, m)));
  });

  it('with one flow in, the level it draws from is its sensor too', async () => {
    const m = model(
      [
        node('src', 'source', 1),
        node('tank', 'storage', 0),
        node('sw', 'switch', 0, { k: 0.5, threshold: 3 }),
        node('out', 'storage', 0),
      ],
      [flow('fill', 'src', 'tank', 2), flow('draw', 'tank', 'sw', 1), flow('pass', 'sw', 'out', 1)]
    );
    // tank fills at 2 to 3 by t = 1.5; then the switch drains it toward 4 and stays on.
    expectMatchesKernel(trace(m, await runModel(kernel, m)));
  });

  it('is strictly above the threshold, and 0 when none is set', () => {
    const m = model(
      [node('a', 'storage', 0), node('sw', 'switch', 0, { k: 1 }), node('out', 'storage', 0)],
      [flow('draw', 'a', 'sw', 1), flow('pass', 'sw', 'out', 1)]
    );
    expect(switchState(m, 'sw', new Map([['a', 0]]))?.on).toBe(false);
    expect(switchState(m, 'sw', new Map([['a', 1e-6]]))?.on).toBe(true);
    m.nodes[1]!.params!.threshold = 2;
    expect(switchState(m, 'sw', new Map([['a', 2]]))?.on).toBe(false);
    expect(switchState(m, 'sw', new Map([['a', 2.01]]))).toEqual({
      on: true,
      sensor: 'a',
      level: 2.01,
      threshold: 2,
    });
    expect(switchState(m, 'a', new Map([['a', 2]]))).toBeUndefined();
  });
});

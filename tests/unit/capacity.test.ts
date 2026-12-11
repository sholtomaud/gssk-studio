import { describe, expect, it } from 'vitest';
import {
  capacityProblems,
  defaultSpillK,
  fillScale,
  isSpill,
  runningMax,
} from '../../src/model/capacity.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { cloneModel, type ModelNode } from '../../src/model/types.ts';
import { validate } from '../../src/model/validate.ts';

const example = () => cloneModel(exampleById('capacities')!.model);
const storage = (extra: Partial<ModelNode> = {}, capacity?: number, goal?: number): ModelNode => ({
  id: 's',
  type: 'storage',
  value: 0,
  ...extra,
  visual: { x: 0, y: 0, ...(capacity ? { capacity } : {}), ...(goal ? { goal } : {}) },
});

describe('storage capacity kinds (issue #84, ADR 0025)', () => {
  it('round-trips the kind, the goal and the overflow mark through a file', () => {
    const m = example();
    const back = parseModel(serialiseModel(m));
    expect(back.notes).toEqual([]);
    expect(back.model).toEqual(m);
    const dam = back.model.nodes.find((n) => n.id === 'dam')!;
    expect(dam._capacity_kind).toBe('spill');
    expect(back.model.nodes.find((n) => n.id === 'wetland')!.visual.goal).toBe(1500);
    expect(back.model.edges.find((e) => e.id === 'spillway')!.visual?.overflow).toBe(true);
    // A kind the studio doesn't know is dropped, leaving a reference level.
    const raw = JSON.parse(serialiseModel(m));
    raw.nodes.find((n: { id: string }) => n.id === 'dam')._capacity_kind = 'leaky';
    expect(
      parseModel(JSON.stringify(raw)).model.nodes.find((n) => n.id === 'dam')!._capacity_kind
    ).toBeUndefined();
  });

  it('a fill reads against the capacity, the running max with its label, or a goal', () => {
    expect(fillScale(storage({}, 100), 40)).toEqual({ full: 100 });
    expect(fillScale(storage({ _capacity_kind: 'hard' }, 100, 80), 40)).toEqual({
      full: 100,
      goal: 0.8,
    });
    expect(fillScale(storage({ _capacity_kind: 'unbounded' }, 100), 40)).toEqual({
      full: 40,
      label: { kind: 'max', value: 40 },
    });
    expect(fillScale(storage({ _capacity_kind: 'unbounded' }), 0)).toBeUndefined();
    // With a goal: progress toward it, then the peak once past it, the line below the top.
    expect(fillScale(storage({ _capacity_kind: 'unbounded' }, undefined, 200), 50)).toEqual({
      full: 200,
      label: { kind: 'goal', value: 200 },
      goal: 1,
    });
    expect(fillScale(storage({ _capacity_kind: 'unbounded' }, undefined, 200), 400)).toEqual({
      full: 400,
      label: { kind: 'goal', value: 200 },
      goal: 0.5,
    });
    expect(fillScale(storage(), 10)).toBeUndefined();
  });

  it('keeps a running maximum, ignoring gaps', () => {
    expect(Array.from(runningMax([1, 3, NaN, 2, 5]))).toEqual([1, 3, 3, 3, 5]);
  });

  it('checks a hard cap or spill needs a capacity, and a spill an overflow', () => {
    expect(validate(example())).toEqual([]);
    const m = example();
    const dam = m.nodes.find((n) => n.id === 'dam')!;
    delete dam.visual.capacity;
    m.edges = m.edges.filter((e) => e.id !== 'spillway');
    const msgs = capacityProblems(m).map((p) => `${p.severity}: ${p.message}`);
    expect(msgs).toEqual([
      'error: “Dam” is a spill with no positive capacity: set one.',
      'error: “Dam” spills, but has no overflow: mark a flow out of it as its overflow.',
    ]);
    expect(validate(m).filter((i) => i.code === 'capacity')).toHaveLength(2);
  });

  it('warns on an overflow from a store that doesn’t spill, or one too fast for the step', () => {
    const m = example();
    m.nodes.find((n) => n.id === 'dam')!._capacity_kind = 'hard';
    expect(capacityProblems(m).map((p) => p.message)).toContainEqual(
      expect.stringMatching(/marked as an overflow, but “Dam” doesn't spill/)
    );
    expect(
      isSpill(
        m,
        m.edges.find((e) => e.id === 'spillway')!
      )
    ).toBe(false);
    const fast = example();
    fast.edges.find((e) => e.id === 'spillway')!.params.k = 100;
    expect(capacityProblems(fast).map((p) => p.message)).toContainEqual(
      expect.stringMatching(/spills faster than the step can follow/)
    );
    expect(defaultSpillK(0.05)).toBe(20);
  });
});

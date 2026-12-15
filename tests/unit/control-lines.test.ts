import { describe, expect, it } from 'vitest';
import {
  acceptsControl,
  addFlowControl,
  controlBend,
  removeControlLine,
  setControlBend,
} from '../../src/model/control-lines.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { toKernelModel } from '../../src/model/kernel-json.ts';
import {
  pruneSelection,
  removeNode,
  removeSelection,
  renameNode,
  selectionKey,
} from '../../src/model/ops.ts';
import { createProcess, findProcess } from '../../src/model/processes.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import * as ener from '../../src/sdk/energese/index.ts';
import { controlsOf, emptyModel, type StudioModel } from '../../src/model/types.ts';

/** Mains → cistern, as the cistern example draws it but without its float valve yet. */
function tank(logic: 'linear' | 'subtract' | 'interaction' = 'subtract'): StudioModel {
  const m = emptyModel();
  m.nodes.push(
    { id: 'mains', type: 'source', value: 6, visual: { x: 0, y: 0 } },
    { id: 'tank', type: 'storage', value: 0, visual: { x: 200, y: 0 } },
    { id: 'other', type: 'storage', value: 1, visual: { x: 200, y: 200 } }
  );
  m.edges.push({ id: 'refill', origin: 'mains', target: 'tank', logic, params: { k: 0.02 } });
  return m;
}

const cistern = () => structuredClone(exampleById('cistern')!.model);

describe('drawing a control line onto a flow (the float valve)', () => {
  it('wires the stock into a gated flow’s equation, as the cistern example has it', () => {
    const m = tank();
    expect(acceptsControl(m.edges[0]!)).toBe(true);
    const { model, refused } = addFlowControl(m, 'refill', 'tank');
    expect(refused).toBeUndefined();
    expect(model.edges[0]!.params).toEqual({ k: 0.02, control_node: 'tank' });
    expect(m.edges[0]!.params).toEqual({ k: 0.02 });
    // It is exactly what the example runs.
    const { carrier: _, ...example } = toKernelModel(cistern()).edges.find(
      (e) => e.id === 'refill'
    )!;
    expect(toKernelModel(model).edges[0]).toEqual(example);
  });

  it('adds a further control to an interaction, multiplied in', () => {
    const one = addFlowControl(tank('interaction'), 'refill', 'tank').model;
    const two = addFlowControl(one, 'refill', 'other').model;
    expect(controlsOf(two.edges[0]!)).toEqual(['tank', 'other']);
  });

  it('refuses what the flow cannot read, saying why', () => {
    const one = addFlowControl(tank(), 'refill', 'tank').model;
    expect(addFlowControl(one, 'refill', 'tank').refused).toMatch(/already reads/);
    expect(addFlowControl(one, 'refill', 'other').refused).toMatch(/one control/);
    expect(addFlowControl(tank(), 'refill', 'mains').refused).toMatch(/its own origin/);
    expect(addFlowControl(tank(), 'refill', 'nope').refused).toBeDefined();
    // A linear flow has no gate: dropping a symbol on it makes a process (ADR 0018).
    expect(acceptsControl(tank('linear').edges[0]!)).toBe(false);
    expect(addFlowControl(tank('linear'), 'refill', 'tank').refused).toBeDefined();
    const refused = addFlowControl(one, 'refill', 'other');
    expect(refused.model).toBe(one);
  });
});

describe('a control line is an object of its own', () => {
  const line = { kind: 'control', on: 'edge', id: 'refill', node: 'tank' } as const;

  it('is selected by its flow and its control, and dropped when either goes', () => {
    const m = cistern();
    expect(selectionKey(line)).toBe('control:refill:tank');
    expect(pruneSelection(m, line)).toEqual(line);
    expect(pruneSelection(removeSelection(m, line), line)).toBeNull();
    expect(pruneSelection(removeNode(m, 'flush_valve'), line)).toEqual(line);
  });

  it('keeps a hand-drawn bend, in files, through renames, and not once removed', () => {
    const m = setControlBend(cistern(), line, { x: -40, y: -90 });
    expect(controlBend(m, line)).toEqual({ x: -40, y: -90 });
    const back = parseModel(serialiseModel(m)).model;
    expect(controlBend(back, line)).toEqual({ x: -40, y: -90 });
    // Diagram data only: the kernel never sees it.
    expect(JSON.stringify(toKernelModel(back))).not.toContain('control_bends');
    const renamed = renameNode(m, 'tank', 'cistern');
    expect(controlBend(renamed, { ...line, node: 'cistern' })).toEqual({ x: -40, y: -90 });
    expect(controlBend(setControlBend(m, line, null), line)).toBeUndefined();
    expect(findEdgeVisual(setControlBend(m, line, null))).toBeUndefined();
  });

  it('keeps its bend when the model is rebuilt from code, while the flow still reads it', () => {
    const shaped = setControlBend(addFlowControl(tank(), 'refill', 'tank').model, line, {
      x: 10,
      y: -60,
    });
    const build = (control: boolean) => {
      const m = new ener.Model('Cistern');
      const mains = new ener.Source(m, 'Mains', { id: 'mains', value: 6 });
      const tankNode = new ener.Storage(m, 'Tank', { id: 'tank' });
      new ener.Flow(
        m,
        mains,
        tankNode,
        control ? ener.subtract(0.02, tankNode) : ener.linear(0.02),
        { id: 'refill' }
      );
      return m.synth({ previous: shaped });
    };
    expect(controlBend(build(true), line)).toEqual({ x: 10, y: -60 });
    expect(build(false).edges[0]!.visual?.control_bends).toBeUndefined();
  });

  it('deleting it unwires the stock: a subtract flow left with no control becomes linear', () => {
    const shaped = setControlBend(cistern(), line, { x: 0, y: -80 });
    const m = removeControlLine(shaped, line);
    const refill = m.edges.find((e) => e.id === 'refill')!;
    expect(refill.logic).toBe('linear');
    expect(refill.params).toEqual({ k: 0.02 });
    expect(refill.visual?.control_bends).toBeUndefined();
    expect(removeSelection(shaped, line)).toEqual(m);
  });

  it('deleting one of several controls keeps the others and the logic', () => {
    const two = addFlowControl(
      addFlowControl(tank('interaction'), 'refill', 'tank').model,
      'refill',
      'other'
    ).model;
    const m = removeControlLine(two, { on: 'edge', id: 'refill', node: 'tank' });
    expect(m.edges[0]).toMatchObject({ logic: 'interaction', params: { control_node: 'other' } });
  });
});

describe('a process’s control lines (ADR 0018)', () => {
  function proc() {
    const m = tank();
    m.nodes.push({ id: 'out', type: 'storage', value: 0, visual: { x: 400, y: 0 } });
    return createProcess(
      m,
      { x: 300, y: 0 },
      {
        input: 'tank',
        target: 'out',
        controls: [{ node: 'other', used: false }],
      }
    );
  }

  it('are selected, reshaped and deleted the same way', () => {
    const { model, id } = proc();
    const line = { kind: 'control', on: 'process', id, node: 'other' } as const;
    expect(pruneSelection(model, line)).toEqual(line);
    const shaped = setControlBend(model, line, { x: 30, y: -70 });
    expect(controlBend(shaped, line)).toEqual({ x: 30, y: -70 });
    expect(controlBend(parseModel(serialiseModel(shaped)).model, line)).toEqual({
      x: 30,
      y: -70,
    });
    const gone = removeSelection(shaped, line);
    expect(findProcess(gone, id)?.controls).toEqual([]);
    expect(pruneSelection(gone, line)).toBeNull();
  });
});

function findEdgeVisual(m: StudioModel) {
  return m.edges.find((e) => e.id === 'refill')?.visual;
}

import { describe, expect, it } from 'vitest';
import { exampleById } from '../../src/model/examples/index.ts';
import {
  attachFlowEnd,
  detachBlocker,
  detachFlowEnd,
  findLoose,
  FLOW_TYPES,
  flowTypes,
  moveFlowEnd,
  placeFlow,
  setFlowType,
} from '../../src/model/flows.ts';
import { carrierProblems, kindOf } from '../../src/model/carriers.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { canonicalJson, toKernelModel } from '../../src/model/kernel-json.ts';
import { addNode, connect, removeNode, removeSelection, renameNode } from '../../src/model/ops.ts';
import { cloneModel, emptyModel, type Carrier } from '../../src/model/types.ts';
import { validate } from '../../src/model/validate.ts';

const water = FLOW_TYPES.find((t) => t.id === 'water')!;
const fiat = FLOW_TYPES.find((t) => t.id === 'fiat')!;

/** A tank and a home, nothing between them. */
function twoNodes() {
  let m = emptyModel('flows');
  m = addNode(m, 'storage', { x: 0, y: 0 }, 'Tank').model;
  m = addNode(m, 'storage', { x: 300, y: 0 }, 'Home').model;
  return m;
}

describe('flow types in the palette (FR-EDIT-017, issue #29)', () => {
  it('offers Odum and Odum’s carriers, each with a kind and no problems', () => {
    for (const t of FLOW_TYPES) {
      expect(kindOf(t), t.id).toBeDefined();
      expect(carrierProblems(t), t.id).toEqual([]);
    }
    const kinds = new Set(FLOW_TYPES.map(kindOf));
    expect([...kinds].sort()).toEqual(['energy', 'information', 'material', 'monetary']);
  });

  it('lists built-ins by kind, then the model’s own carriers as custom', () => {
    const m = twoNodes();
    m.carriers = [
      { id: 'subs', _label: 'Subscriptions', unit: '{subscription}', _kind: 'information' },
    ];
    const types = flowTypes(m);
    const kinds = types.map((t) => t.kind);
    // Grouped: energy before material before information before monetary.
    expect(kinds.indexOf('material')).toBeGreaterThan(kinds.lastIndexOf('energy'));
    expect(kinds.indexOf('monetary')).toBeGreaterThan(kinds.lastIndexOf('information'));
    const subs = types.find((t) => t.carrier.id === 'subs');
    expect(subs).toMatchObject({ custom: true, kind: 'information' });
    expect(types.filter((t) => t.custom)).toHaveLength(1);
  });

  it('shows a model carrier with a built-in id as the model has it', () => {
    const m = twoNodes();
    m.carriers = [{ id: 'water', _label: 'Rainwater', unit: 'L' }];
    expect(flowTypes(m).find((t) => t.carrier.id === 'water')?.carrier._label).toBe('Rainwater');
  });
});

describe('a flow placed from the palette is loose until both ends are on symbols', () => {
  it('places a loose flow, declares its carrier, and keeps it from the kernel', () => {
    const m0 = twoNodes();
    const { model: m, id } = placeFlow(m0, water, { x: 150, y: 100 });
    expect(m0._diagram.flows).toBeUndefined();
    expect(findLoose(m, id)).toMatchObject({
      carrier: 'water',
      from: { x: 90, y: 100 },
      to: { x: 210, y: 100 },
    });
    expect(m.carriers?.map((c) => c.id)).toEqual(['water']);
    expect(m.edges).toEqual([]);
    // The kernel sees only the carrier, never the loose flow (ADR 0003, ADR 0019).
    const k = toKernelModel(m);
    expect(k.edges).toEqual([]);
    expect(canonicalJson(k)).not.toContain(id);
  });

  it('is an error that names what is missing', () => {
    const { model, id } = placeFlow(twoNodes(), water, { x: 0, y: 100 });
    const loose = validate(model).filter((i) => i.code === 'flow-loose');
    expect(loose).toHaveLength(1);
    expect(loose[0]).toMatchObject({ severity: 'error', ref: { kind: 'edge', id } });
    expect(loose[0]!.message).toContain('no origin or target');
    const half = attachFlowEnd(model, id, 'origin', 'tank').model;
    expect(validate(half).find((i) => i.code === 'flow-loose')!.message).toContain('no target');
  });

  it('becomes a model edge under the same id once both ends are attached', () => {
    const { model: m0, id } = placeFlow(twoNodes(), water, { x: 150, y: 100 });
    const a = attachFlowEnd(m0, id, 'origin', 'tank');
    expect(a.edge).toBe(false);
    expect(findLoose(a.model, id)?.origin).toBe('tank');
    const b = attachFlowEnd(a.model, id, 'target', 'home');
    expect(b.edge).toBe(true);
    expect(b.model._diagram.flows).toBeUndefined();
    expect(b.model.edges).toEqual([
      { id, origin: 'tank', target: 'home', logic: 'linear', carrier: 'water', params: { k: 0.1 } },
    ]);
    expect(validate(b.model).filter((i) => i.severity === 'error')).toEqual([]);
  });

  it('refuses to put both ends on one symbol, or on a missing one', () => {
    const { model: m0, id } = placeFlow(twoNodes(), water, { x: 0, y: 0 });
    const a = attachFlowEnd(m0, id, 'origin', 'tank').model;
    expect(attachFlowEnd(a, id, 'target', 'tank').model).toBe(a);
    expect(attachFlowEnd(a, id, 'target', 'nowhere').model).toBe(a);
  });

  it('moves a loose end, taking it off its symbol', () => {
    const { model: m0, id } = placeFlow(twoNodes(), water, { x: 0, y: 0 });
    const a = attachFlowEnd(m0, id, 'origin', 'tank').model;
    const b = moveFlowEnd(a, id, 'origin', { x: 5, y: 6 });
    expect(findLoose(b, id)).toMatchObject({ from: { x: 5, y: 6 } });
    expect(findLoose(b, id)?.origin).toBeUndefined();
  });

  it('a flow out of a constant holds its rate, as a wired one does', () => {
    let m = twoNodes();
    m = addNode(m, 'constant', { x: 0, y: 200 }, 'Price').model;
    const { model, id } = placeFlow(m, fiat, { x: 0, y: 0 });
    const a = attachFlowEnd(model, id, 'origin', 'price').model;
    const b = attachFlowEnd(a, id, 'target', 'home').model;
    expect(b.edges[0]?.logic).toBe('constant');
  });

  it('ids never clash with the model’s other things', () => {
    let m = twoNodes();
    const first = placeFlow(m, water, { x: 0, y: 0 });
    const second = placeFlow(first.model, water, { x: 0, y: 50 });
    expect(second.id).not.toBe(first.id);
    m = addNode(second.model, 'storage', { x: 0, y: 0 }, first.id).model;
    expect(m.nodes.at(-1)?.id).not.toBe(first.id);
  });
});

describe('dragging a model edge’s end off its symbol makes it loose again', () => {
  it('keeps its id, logic, rate and carrier, and comes back the same', () => {
    let m = twoNodes();
    const c = connect(m, 'tank', 'home');
    m = c.model;
    m.edges[0]!.params.k = 0.4;
    m = setFlowType(m, c.id!, water);
    const loose = detachFlowEnd(m, c.id!, 'target', { x: 400, y: 50 });
    expect(loose.edges).toEqual([]);
    expect(findLoose(loose, c.id!)).toMatchObject({
      origin: 'tank',
      to: { x: 400, y: 50 },
      params: { k: 0.4 },
      carrier: 'water',
    });
    expect(findLoose(loose, c.id!)?.target).toBeUndefined();
    const back = attachFlowEnd(loose, c.id!, 'target', 'home').model;
    expect(back.edges).toEqual(m.edges);
  });

  it('refuses for a process pathway or half of a transaction', () => {
    const m = cloneModel(exampleById('purchases')!.model);
    const paired = m.edges.find((e) => e.coupled_edge)!;
    expect(detachBlocker(m, paired.id)).toContain('transaction');
    expect(detachFlowEnd(m, paired.id, 'origin', { x: 0, y: 0 })).toBe(m);
  });
});

describe('dropping a flow type on a flow sets what it carries', () => {
  it('sets the carrier on a model edge and declares it', () => {
    const c = connect(twoNodes(), 'tank', 'home');
    const m = setFlowType(c.model, c.id!, fiat);
    // Money is declared in its default currency (issue #72).
    expect(m.edges[0]?.carrier).toBe('eur');
    expect(m.carriers).toEqual([{ id: 'eur', _label: 'Euro', _currency: 'EUR' }]);
    // A second drop of the same type does not declare it twice.
    expect(setFlowType(m, c.id!, fiat).carriers).toHaveLength(1);
  });

  it('keeps a model’s own carrier of that id as it is', () => {
    const c = connect(twoNodes(), 'tank', 'home');
    const own: Carrier = { id: 'water', _label: 'Rainwater', unit: 'L' };
    c.model.carriers = [own];
    expect(setFlowType(c.model, c.id!, water).carriers).toEqual([own]);
  });
});

describe('loose flows follow the model’s other edits', () => {
  it('a removed symbol lets go of the loose end on it, where it was', () => {
    const { model: m0, id } = placeFlow(twoNodes(), water, { x: 0, y: 0 });
    const a = attachFlowEnd(m0, id, 'origin', 'home').model;
    const b = removeNode(a, 'home');
    expect(findLoose(b, id)).toMatchObject({ from: { x: 300, y: 0 } });
    expect(findLoose(b, id)?.origin).toBeUndefined();
  });

  it('a renamed symbol keeps the loose end on it', () => {
    const { model: m0, id } = placeFlow(twoNodes(), water, { x: 0, y: 0 });
    const a = attachFlowEnd(m0, id, 'origin', 'home').model;
    expect(findLoose(renameNode(a, 'home', 'house'), id)?.origin).toBe('house');
  });

  it('deletes like anything selected', () => {
    const { model, id } = placeFlow(twoNodes(), water, { x: 0, y: 0 });
    expect(removeSelection(model, { kind: 'flow', id })._diagram.flows).toBeUndefined();
  });

  it('survives saving and opening the file', () => {
    const { model: m0, id } = placeFlow(twoNodes(), water, { x: 0, y: 0 });
    const m = attachFlowEnd(m0, id, 'origin', 'tank').model;
    const back = parseModel(serialiseModel(m)).model;
    expect(back._diagram.flows).toEqual(m._diagram.flows);
  });
});

import { describe, expect, it } from 'vitest';
import {
  BLOCK_FORMAT,
  blockFromGroup,
  blockHash,
  blockModel,
  parseBlock,
  placeBlock,
  portProblems,
  serialiseBlock,
  sourceClass,
  sourceCounts,
  trustOf,
  unsourcedInputs,
  type Block,
} from '../../src/model/blocks.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { findGroup, nodesIn } from '../../src/model/groups.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { inputKey } from '../../src/model/provenance.ts';
import { cloneModel, emptyModel, type Provenance } from '../../src/model/types.ts';
import { validate } from '../../src/model/validate.ts';

const water = () => cloneModel(exampleById('water')!.model);
const AT = '2026-12-21T00:00:00.000Z';

function homeBlock(): Block {
  const { block, problems } = blockFromGroup(water(), 'home', {
    id: 'au/household/home',
    version: '1.0.0',
    codes: { sna: 'S.14', coicop: ['04.4.1'] },
  });
  expect(problems).toEqual([]);
  return block;
}

describe('building blocks (M7b, ADR 0017)', () => {
  it('saves a packed group as a block: what it holds, and its ports with carriers', () => {
    const b = homeBlock();
    expect(b.format).toBe(BLOCK_FORMAT);
    expect(b.name).toBe('Home');
    expect(b.nodes.map((n) => n.id).sort()).toEqual(['bank', 'tank', 'use']);
    // Only the flow wholly inside: the bill, the supply and the wages cross the edge.
    expect(b.edges.map((e) => e.id)).toEqual(['drink']);
    expect(b.ports).toEqual([
      { node: 'tank', label: 'Water tank', carrier: 'water', direction: 'in' },
      { node: 'bank', label: 'Bank account', carrier: 'aud', direction: 'both' },
    ]);
    expect(b.carriers?.map((c) => c.id).sort()).toEqual(['aud', 'water']);
    expect(b.codes).toEqual({ sna: 'S.14', coicop: ['04.4.1'] });
    // Positions are kept relative to the group's centre, so a block places anywhere.
    const xs = b.nodes.map((n) => n.visual.x);
    expect(Math.min(...xs) + Math.max(...xs)).toBe(0);
  });

  it('refuses a group that reads a symbol outside it as a control', () => {
    const m = water();
    m.edges.find((e) => e.id === 'drink')!.logic = 'interaction';
    m.edges.find((e) => e.id === 'drink')!.params.control_node = 'dam';
    const { problems } = blockFromGroup(m, 'home', { id: 'x', version: '1' });
    expect(problems).toEqual(['Flow “drink” reads “dam”, which is outside the group.']);
  });

  it('round-trips through its file, and its hash ignores review and checks', async () => {
    const b = homeBlock();
    const text = serialiseBlock(b);
    const { block, notes } = parseBlock(text);
    expect(notes).toEqual([]);
    expect(block).toEqual(b);
    const h = await blockHash(b);
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    const reviewed = { ...b, review: { by: 'SM', at: AT, ref: 'gssk-library#1' } };
    expect(await blockHash(reviewed)).toBe(h);
    const changed = structuredClone(b);
    changed.edges[0]!.params.k = 99;
    expect(await blockHash(changed)).not.toBe(h);
  });

  it('rejects a file that is not a block', () => {
    expect(() => parseBlock('{"nodes":[]}')).toThrow(/Not a building block/);
    expect(() => parseBlock('nope')).toThrow(/Not JSON/);
  });

  it('places a block as a packed group with fresh ids that remembers where it came from', async () => {
    const b = homeBlock();
    const hash = await blockHash(b);
    const m = water();
    const { model, groupId } = placeBlock(m, b, { x: 1000, y: 600 }, hash);
    const g = findGroup(model, groupId)!;
    expect(g.collapsed).toBe(true);
    expect(g.label).toBe('Home');
    expect(g._block).toMatchObject({ id: 'au/household/home', version: '1.0.0', hash });
    const inside = nodesIn(model, groupId);
    expect(inside).toHaveLength(3);
    // Fresh ids: the original home is still there, untouched.
    for (const id of ['tank', 'use', 'bank']) expect(inside).not.toContain(id);
    expect(model.nodes).toHaveLength(m.nodes.length + 3);
    const drink = model.edges.find((e) => inside.includes(e.origin) && inside.includes(e.target))!;
    expect(drink.id).not.toBe('drink');
    // Ports follow the fresh ids.
    expect(g.ports?.map((p) => p.carrier)).toEqual(['water', 'aud']);
    for (const p of g.ports ?? []) expect(inside).toContain(p.node);
    // Placed around the point asked for.
    const xs = model.nodes.filter((n) => inside.includes(n.id)).map((n) => n.visual.x);
    expect((Math.min(...xs) + Math.max(...xs)) / 2).toBe(1000);
    // It survives saving and loading.
    const back = parseModel(serialiseModel(model)).model;
    expect(findGroup(back, groupId)).toEqual(g);
  });

  it('places a block into an empty model, carriers and all, and the model checks clean', () => {
    const { model } = placeBlock(emptyModel(), homeBlock(), { x: 0, y: 0 }, 'h');
    expect(model.carriers?.map((c) => c.id).sort()).toEqual(['aud', 'water']);
    expect(validate(model).filter((i) => i.severity === 'error')).toEqual([]);
  });

  it('renames a carrier the model already uses for something else', () => {
    const m = emptyModel();
    m.carriers = [{ id: 'water', unit: 'kg', _label: 'Not water' }];
    const { model, groupId } = placeBlock(m, homeBlock(), { x: 0, y: 0 }, 'h');
    const port = findGroup(model, groupId)!.ports![0]!;
    expect(port.carrier).not.toBe('water');
    expect(model.carriers?.find((c) => c.id === port.carrier)?.unit).toBe('kL');
    const tank = model.nodes.find((n) => n.id === port.node)!;
    expect(tank.carrier).toBe(port.carrier);
  });

  it('checks each connection to a placed block against its port and carrier', () => {
    const { model, groupId } = placeBlock(water(), homeBlock(), { x: 0, y: 0 }, 'h');
    const ports = findGroup(model, groupId)!.ports!;
    const tank = ports[0]!.node;
    const inside = nodesIn(model, groupId);
    const use = inside.find((id) => id !== tank && id !== ports[1]!.node)!;
    model.edges.push(
      {
        id: 'ok',
        origin: 'dam',
        target: tank,
        logic: 'linear',
        params: { k: 1 },
        carrier: 'water',
      },
      {
        id: 'money',
        origin: 'dam',
        target: tank,
        logic: 'linear',
        params: { k: 1 },
        carrier: 'aud',
      },
      { id: 'sideways', origin: 'dam', target: use, logic: 'linear', params: { k: 1 } }
    );
    const found = portProblems(model).map((i) => [i.code, i.ref?.id]);
    expect(found).toEqual([
      ['block-port-carrier', 'money'],
      ['block-not-port', 'sideways'],
    ]);
    // The checks list carries them; a carrier mismatch blocks fitting, not running.
    const issues = validate(model);
    expect(issues.find((i) => i.code === 'block-port-carrier')).toMatchObject({
      severity: 'error',
      blocks: 'fit',
    });
    expect(issues.find((i) => i.code === 'block-not-port')?.severity).toBe('warning');
  });

  it('says where every input comes from: cited data, calibration or an assumption', () => {
    const cited: Provenance = {
      by: 'data',
      at: AT,
      source: 'ABS',
      dataset: 'Australian National Accounts',
      table: '5206.0 Table 8',
      series: 'A2302915V',
      url: 'https://www.abs.gov.au/',
      licence: 'CC BY 4.0',
    };
    expect(sourceClass(cited)).toBe('cited');
    expect(sourceClass({ by: 'calibration', at: AT })).toBe('calibration');
    expect(sourceClass({ by: 'assistant', at: AT })).toBe('assumption');
    expect(sourceClass({ by: 'user', at: AT, why: 'typical' })).toBe('assumption');
    expect(sourceClass({ by: 'example', at: AT })).toBe('assumption');

    const b = homeBlock();
    const all = unsourcedInputs(b);
    expect(all).toContain(inputKey('edge', 'drink', 'params.k'));
    b.provenance = { [inputKey('edge', 'drink', 'params.k')]: cited };
    expect(unsourcedInputs(b)).not.toContain(inputKey('edge', 'drink', 'params.k'));
    expect(unsourcedInputs(b)).toHaveLength(all.length - 1);
    const counts = sourceCounts(blockModel(b));
    expect(counts).toEqual({ cited: 1, calibration: 0, assumption: 0, unsourced: all.length - 1 });
  });

  it('keeps the parameters’ sources when it is saved and placed', () => {
    const m = water();
    const key = inputKey('edge', 'drink', 'params.k');
    m._provenance = { [key]: { by: 'data', at: AT, cite: 'Water use survey', licence: 'CC BY' } };
    const { block } = blockFromGroup(m, 'home', { id: 'h', version: '1' });
    expect(block.provenance[key]?.cite).toBe('Water use survey');
    const placed = placeBlock(
      emptyModel(),
      parseBlock(serialiseBlock(block)).block,
      { x: 0, y: 0 },
      'h'
    );
    const marks = Object.entries(placed.model._provenance ?? {});
    expect(marks).toHaveLength(1);
    expect(marks[0]![1]).toMatchObject({ by: 'data', cite: 'Water use survey', licence: 'CC BY' });
  });

  it('declares its trust level: unchecked, structural, runs, fitted, reviewed', () => {
    const b = homeBlock();
    expect(trustOf(b)).toBe('unchecked');
    b.checked = { kernel: '1', kernelSha256: 'x', trust: 'fitted', at: AT };
    expect(trustOf(b)).toBe('fitted');
    b.review = { by: 'SM', at: AT };
    expect(trustOf(b)).toBe('reviewed');
    // A review of a block that never ran is not a reviewed block.
    b.checked.trust = 'structural';
    expect(trustOf(b)).toBe('structural');
  });

  it('turns its observations into a test it must reproduce', () => {
    const m = water();
    m._observations = [
      { id: 'o', name: 'Tank', target: 'tank', times: [0, 1], values: [5, 5], unit: 'kL' },
      { id: 'p', name: 'Dam', target: 'dam', times: [0], values: [1] },
    ];
    const { block } = blockFromGroup(m, 'home', { id: 'h', version: '1' });
    expect(block.tests).toEqual([
      {
        id: 'observed',
        observations: [{ target: 'tank', times: [0, 1], values: [5, 5], unit: 'kL' }],
        fitness: { stat: 'nse', min: 0 },
      },
    ]);
  });
});

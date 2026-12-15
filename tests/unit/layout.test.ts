import { describe, expect, it } from 'vitest';
import { boxOf, edgeCurve, pointAt } from '../../src/diagram/geometry.ts';
import {
  arrange,
  layoutIssues,
  placeAdded,
  placeBeside,
  removeOverlaps,
  tidyLayout,
} from '../../src/diagram/layout.ts';
import { callTool, placeUnplaced, type ToolContext } from '../../src/assistant/tools.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { History } from '../../src/model/history.ts';
import { kernelHash } from '../../src/model/kernel-json.ts';
import type { ModelNode, StudioModel } from '../../src/model/types.ts';

const example = (id: string): StudioModel =>
  structuredClone(EXAMPLES.find((e) => e.id === id)!.model);
const at = (m: StudioModel, id: string): ModelNode['visual'] =>
  m.nodes.find((n) => n.id === id)!.visual;

/** Every pair of symbols' boxes apart. */
function overlaps(m: StudioModel): string[] {
  const out: string[] = [];
  for (let i = 0; i < m.nodes.length; i++)
    for (let j = i + 1; j < m.nodes.length; j++) {
      const a = m.nodes[i]!;
      const b = m.nodes[j]!;
      const ba = boxOf(a);
      const bb = boxOf(b);
      if (
        Math.abs(a.visual.x - b.visual.x) < ba.w + bb.w &&
        Math.abs(a.visual.y - b.visual.y) < ba.h + bb.h
      )
        out.push(`${a.id}/${b.id}`);
    }
  return out;
}

/** Flows whose curve passes through a symbol other than its ends. */
function throughSymbols(m: StudioModel): string[] {
  const out: string[] = [];
  for (const e of m.edges) {
    const o = m.nodes.find((n) => n.id === e.origin)!;
    const t = m.nodes.find((n) => n.id === e.target)!;
    const c = edgeCurve(e, o, t);
    for (const n of m.nodes) {
      if (n === o || n === t) continue;
      const b = boxOf(n);
      for (let s = 0.05; s < 0.96; s += 0.05) {
        const p = pointAt(c, s);
        if (Math.abs(p.x - n.visual.x) < b.w && Math.abs(p.y - n.visual.y) < b.h) {
          out.push(`${e.id} through ${n.id}`);
          break;
        }
      }
    }
  }
  return out;
}

describe('overlap removal (issue #31)', () => {
  it('pushes overlapping boxes apart along the axis they overlap least', () => {
    const p = removeOverlaps([
      { x: 0, y: 0, w: 40, h: 30 },
      { x: 30, y: 5, w: 40, h: 30 },
    ]);
    // Overlapping 66 across and 71 down: they move apart sideways, half each.
    expect(p[0]!.y).toBe(0);
    expect(p[1]!.y).toBe(5);
    expect(p[1]!.x - p[0]!.x).toBeCloseTo(96);
    expect(p[0]!.x).toBeCloseTo(-33);
  });

  it('never moves a fixed box, and leaves boxes clear of each other alone', () => {
    const p = removeOverlaps([
      { x: 0, y: 0, w: 40, h: 30, fixed: true },
      { x: 0, y: 10, w: 40, h: 30 },
      { x: 500, y: 0, w: 40, h: 30 },
    ]);
    expect(p[0]).toEqual({ x: 0, y: 0 });
    expect(p[1]).toEqual({ x: 0, y: 76 });
    expect(p[2]).toEqual({ x: 500, y: 0 });
  });

  it('leaves no two boxes of a pile overlapping', () => {
    const p = removeOverlaps([0, 5, 10, 15, 20].map((x) => ({ x, y: 0, w: 30, h: 30 })));
    for (let i = 0; i < p.length; i++)
      for (let j = i + 1; j < p.length; j++) {
        const apart = Math.max(Math.abs(p[i]!.x - p[j]!.x), Math.abs(p[i]!.y - p[j]!.y));
        expect(apart, `${i}/${j}`).toBeGreaterThanOrEqual(75.5);
      }
  });
});

describe('ranking by depth from the sources (issue #31)', () => {
  const item = (key: string, role: 'source' | 'sink' | 'other' = 'other', x = 0, y = 0) => ({
    key,
    role,
    x,
    y,
    w: 30,
    h: 30,
  });

  it('puts sources first and each symbol a rank after what feeds it; feedback is not ranked', () => {
    const { rank, feedback } = arrange(
      [item('c'), item('b'), item('sun', 'source'), item('a')],
      [
        { from: 'sun', to: 'a' },
        { from: 'a', to: 'b' },
        { from: 'b', to: 'c' },
        { from: 'c', to: 'a' },
      ]
    );
    expect(['sun', 'a', 'b', 'c'].map((k) => rank.get(k))).toEqual([0, 1, 2, 3]);
    expect([...feedback]).toEqual([3]);
  });

  it('ranks money backwards: the payer after the paid', () => {
    const { rank } = arrange(
      [item('wage', 'source'), item('shop'), item('bank')],
      [
        { from: 'wage', to: 'bank' },
        { from: 'bank', to: 'shop', money: true },
      ]
    );
    expect(rank.get('shop')).toBe(1);
    expect(rank.get('bank')).toBe(2);
  });

  it('drops a heat sink below its parent, and a lone source’s sink past the source', () => {
    const { at: p } = arrange(
      [item('sun', 'source'), item('tank'), item('heat', 'sink'), item('spill', 'sink')],
      [
        { from: 'sun', to: 'tank' },
        { from: 'tank', to: 'heat' },
        { from: 'sun', to: 'spill' },
      ]
    );
    expect(p.get('heat')!.x).toBe(p.get('tank')!.x);
    expect(p.get('heat')!.y).toBeGreaterThan(p.get('tank')!.y);
    expect(p.get('spill')!.x).toBeGreaterThan(p.get('sun')!.x);
    expect(p.get('spill')!.y).toBeGreaterThan(p.get('sun')!.y);
  });
});

describe('Tidy diagram (issue #31)', () => {
  it('tidies Household money: no overlaps, no flow through a symbol, sources left, sinks below', () => {
    const t = tidyLayout(example('household'));
    expect(overlaps(t)).toEqual([]);
    expect(throughSymbols(t)).toEqual([]);
    const xs = t.nodes.map((n) => n.visual.x);
    expect(at(t, 'income').x).toBe(Math.min(...xs));
    expect(at(t, 'tax').y).toBeGreaterThan(at(t, 'income').y);
    expect(at(t, 'spending').y).toBeGreaterThan(at(t, 'bank').y);
    expect(layoutIssues(t)).toEqual([]);
    // The household boundary is fitted round what it held, the income outside it,
    // and the heat sinks outside it, below (issue #114).
    const b = t._diagram.boundaries[0]!;
    const income = at(t, 'income');
    expect(income.x + 32).toBeLessThan(b.x);
    for (const id of ['bank', 'savings']) {
      const p = at(t, id);
      expect(p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h, id).toBe(true);
    }
    for (const id of ['tax', 'spending']) expect(at(t, id).y, id).toBeGreaterThan(b.y + b.h);
  });

  it('tidies Household money with every symbol piled on one spot', () => {
    const m = example('household');
    m.nodes.forEach((n, i) => (n.visual = { ...n.visual, x: 300 + i * 3, y: 300 + i * 2 }));
    expect(layoutIssues(m).some((i) => i.code === 'layout-overlap')).toBe(true);
    const t = tidyLayout(m);
    expect(overlaps(t)).toEqual([]);
    expect(throughSymbols(t)).toEqual([]);
    expect(at(t, 'income').x).toBeLessThan(at(t, 'bank').x);
    expect(at(t, 'tax').y).toBeGreaterThan(at(t, 'income').y);
  });

  it('leaves every example with no overlap and no flow through a symbol', () => {
    for (const ex of EXAMPLES) {
      const t = tidyLayout(structuredClone(ex.model));
      const codes = layoutIssues(t).map((i) => i.code);
      expect(codes, ex.id).not.toContain('layout-overlap');
      expect(codes, ex.id).not.toContain('layout-through');
      expect(codes, ex.id).not.toContain('layout-money');
    }
  });

  it('changes only layout: the run hash stays, and one undo restores it', async () => {
    const m = example('economy');
    const t = tidyLayout(m);
    expect(t).not.toEqual(m);
    expect(await kernelHash(t)).toBe(await kernelHash(m));
    const h = new History();
    h.push(m);
    expect(h.undo(t)).toEqual(m);
  });

  it('routes feedback back over the top', () => {
    const t = tidyLayout(example('household'));
    const drawdown = t.edges.find((e) => e.id === 'drawdown')!;
    expect(drawdown.visual?.ctrl1?.y).toBeLessThan(0);
    expect(drawdown.visual?.ctrl2?.y).toBeLessThan(0);
  });

  it('tidies only the selection, clear of the rest, which stays put', () => {
    const m = example('household');
    const t = tidyLayout(m, { ids: ['savings', 'spending'] });
    for (const id of ['income', 'bank', 'tax']) expect(at(t, id)).toEqual(at(m, id));
    expect(overlaps(t)).toEqual([]);
  });

  it('keeps a packed group’s inside together and its box clear', () => {
    const t = tidyLayout(example('water'));
    expect(layoutIssues(t).map((i) => i.code)).not.toContain('layout-overlap');
  });
});

describe('placing what the assistant added (issue #31)', () => {
  it('puts a new symbol right of what feeds it and a new heat sink below', () => {
    const m = example('household');
    m.nodes.push(
      { id: 'car', type: 'storage', value: 0, visual: { x: 120, y: 140, label: 'Car' } },
      { id: 'wear', type: 'sink', value: 0, visual: { x: 300, y: 140, label: 'Wear' } }
    );
    m.edges.push(
      { id: 'buy', origin: 'bank', target: 'car', logic: 'linear', params: { k: 0.01 } },
      { id: 'dep', origin: 'car', target: 'wear', logic: 'linear', params: { k: 0.01 } }
    );
    const t = placeAdded(m, ['car', 'wear']);
    expect(at(t, 'car').x).toBeGreaterThan(at(t, 'bank').x);
    expect(at(t, 'wear').y).toBeGreaterThan(at(t, 'car').y);
    for (const id of ['income', 'bank', 'savings', 'tax', 'spending'])
      expect(at(t, id)).toEqual(at(m, id));
    expect(overlaps(t)).toEqual([]);
  });

  it('returns the model itself when nothing needs to move', () => {
    const m = example('household');
    expect(
      placeAdded(
        m,
        ['bank'].filter(() => false)
      )
    ).toBe(m);
  });

  it('puts a symbol beside another, clear of the rest', () => {
    const m = example('household');
    const t = placeBeside(m, 'tax', 'bank', 'below');
    expect(at(t, 'tax').x).toBe(at(m, 'bank').x);
    expect(at(t, 'tax').y).toBeGreaterThan(at(m, 'bank').y);
    expect(overlaps(t)).toEqual([]);
  });

  it('the assistant’s tools: tidy_layout, place, and new symbols placed when the turn ends', async () => {
    const ctx: ToolContext = {
      draft: example('household'),
      steps: [],
      author: { provider: 'local', model: 'local' },
    };
    const add = await callTool(ctx, 'add_symbol', {
      type: 'storage',
      label: 'Car',
      x: null,
      y: null,
      value: null,
      capacity: null,
      carrier: null,
      why: null,
    });
    expect(add.ok).toBe(true);
    expect(
      (await callTool(ctx, 'connect', { from: 'bank', to: 'car', logic: null, k: null, why: null }))
        .ok
    ).toBe(true);
    placeUnplaced(ctx);
    expect(ctx.steps.at(-1)).toBe('Place 1 new symbol by rank');
    expect(at(ctx.draft, 'car').x).toBeGreaterThan(at(ctx.draft, 'bank').x);

    const placed = await callTool(ctx, 'place', { id: 'tax', beside: 'income', side: 'below' });
    expect(placed.ok).toBe(true);
    expect(at(ctx.draft, 'tax').y).toBeGreaterThan(at(ctx.draft, 'income').y);

    ctx.draft.nodes.forEach((n) => (n.visual = { ...n.visual, x: 100, y: 100 }));
    const tidy = await callTool(ctx, 'tidy_layout', { ids: null });
    expect(tidy.ok).toBe(true);
    expect(overlaps(ctx.draft)).toEqual([]);
    expect(ctx.steps.at(-1)).toBe('Tidy the diagram');
    const checks = await callTool(ctx, 'get_checks', {});
    expect(JSON.stringify(checks.result)).not.toMatch(/overlap/);
  });
});

import { describe, expect, it } from 'vitest';
import { frameRect } from '../../src/diagram/frames.ts';
import { layoutIssues, tidyLayout } from '../../src/diagram/layout.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { ancestors, diagramView, nodesIn } from '../../src/model/groups.ts';
import { kernelHash } from '../../src/model/kernel-json.ts';
import type { StudioModel } from '../../src/model/types.ts';

/** The Household budget with every group unpacked, as in the report on the thread. */
function budgetUnpacked(): StudioModel {
  const m = structuredClone(EXAMPLES.find((e) => e.id === 'budget')!.model);
  for (const g of m._diagram.groups ?? []) g.collapsed = false;
  return m;
}

const inside = (r: { x: number; y: number; w: number; h: number }, p: { x: number; y: number }) =>
  p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;

const nested = (m: StudioModel, a: string, b: string) =>
  ancestors(m, a).some((g) => g.id === b) || ancestors(m, b).some((g) => g.id === a);

describe('Tidy keeps zoom-group frames apart', () => {
  it('frames that are not nested do not overlap after tidying', () => {
    const t = tidyLayout(budgetUnpacked());
    const frames = diagramView(t).frames.map((g) => g.id);
    expect(frames.sort()).toEqual(['comms', 'expenses', 'housing', 'living', 'renewals']);
    const clash: string[] = [];
    for (let i = 0; i < frames.length; i++)
      for (let j = i + 1; j < frames.length; j++) {
        const a = frames[i]!;
        const b = frames[j]!;
        if (nested(t, a, b)) continue;
        const p = frameRect(t, a)!;
        const q = frameRect(t, b)!;
        const apart = p.x + p.w <= q.x || q.x + q.w <= p.x || p.y + p.h <= q.y || q.y + q.h <= p.y;
        if (!apart) clash.push(`${a}/${b}`);
      }
    expect(clash).toEqual([]);
  });

  it('no symbol sits inside a frame it does not belong to', () => {
    const t = tidyLayout(budgetUnpacked());
    const strays: string[] = [];
    for (const g of diagramView(t).frames) {
      const r = frameRect(t, g.id)!;
      const own = new Set(nodesIn(t, g.id));
      for (const n of t.nodes)
        if (!own.has(n.id) && inside(r, n.visual)) strays.push(`${n.id} in ${g.id}`);
    }
    expect(strays).toEqual([]);
  });

  it('a frame of bills sits under the bank, as a heat sink does, nested frames inside it', () => {
    const t = tidyLayout(budgetUnpacked());
    const bank = t.nodes.find((n) => n.id === 'bank')!.visual;
    const expenses = frameRect(t, 'expenses')!;
    expect(expenses.y).toBeGreaterThan(bank.y);
    expect(bank.x > expenses.x && bank.x < expenses.x + expenses.w).toBe(true);
    for (const id of ['housing', 'comms', 'living', 'renewals']) {
      const r = frameRect(t, id)!;
      expect(r.x, id).toBeGreaterThanOrEqual(expenses.x);
      expect(r.y, id).toBeGreaterThanOrEqual(expenses.y);
      expect(r.x + r.w, id).toBeLessThanOrEqual(expenses.x + expenses.w);
      expect(r.y + r.h, id).toBeLessThanOrEqual(expenses.y + expenses.h);
    }
  });

  it('leaves no overlap, and changes only layout', async () => {
    const m = budgetUnpacked();
    const t = tidyLayout(m);
    expect(layoutIssues(t).map((i) => i.code)).not.toContain('layout-overlap');
    expect(await kernelHash(t)).toBe(await kernelHash(m));
  });

  it('lays the bills in each frame out in a row, and the frames of bills side by side', () => {
    const t = tidyLayout(budgetUnpacked());
    const y = (id: string) => t.nodes.find((n) => n.id === id)!.visual.y;
    expect(new Set(['rent', 'electricity', 'water'].map(y)).size).toBe(1);
    const rows = ['housing', 'comms', 'living', 'renewals'].map((id) => frameRect(t, id)!);
    expect(new Set(rows.map((r) => r.y)).size).toBe(1);
  });
});

import { describe, expect, it } from 'vitest';
import { frameRect } from '../../src/diagram/frames.ts';
import { layoutIssues, tidyLayout } from '../../src/diagram/layout.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { ancestors, diagramView, groupCentre, nodesIn } from '../../src/model/groups.ts';
import { kernelHash } from '../../src/model/kernel-json.ts';
import type { StudioModel } from '../../src/model/types.ts';

const budget = (): StudioModel => structuredClone(EXAMPLES.find((e) => e.id === 'budget')!.model);

/** The Household budget with every group unpacked. */
function budgetUnpacked(): StudioModel {
  const m = budget();
  for (const g of m._diagram.groups ?? []) g.collapsed = false;
  return m;
}

const PAYEES = [
  'rent',
  'electricity',
  'water',
  'phone',
  'internet',
  'groceries',
  'eating_out',
  'clothes',
  'shoes',
  'car_insurance',
  'computer',
];

/**
 * As the report on the thread drew it: every bill to its own heat sink, all
 * groups unpacked, no boundary.
 */
function budgetWithSinks(): StudioModel {
  const m = budgetUnpacked();
  for (const n of m.nodes) if (PAYEES.includes(n.id)) n.type = 'sink';
  m._diagram.boundaries = [];
  return m;
}

const inside = (r: { x: number; y: number; w: number; h: number }, p: { x: number; y: number }) =>
  p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;

const nested = (m: StudioModel, a: string, b: string) =>
  ancestors(m, a).some((g) => g.id === b) || ancestors(m, b).some((g) => g.id === a);

describe('Tidy keeps zoom-group frames apart', () => {
  it.each([
    ['bills to heat sinks', budgetWithSinks],
    ['bills to payees', budgetUnpacked],
  ])('frames that are not nested do not overlap after tidying (%s)', (_, model) => {
    const t = tidyLayout(model());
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

  it.each([
    ['bills to heat sinks', budgetWithSinks],
    ['bills to payees', budgetUnpacked],
  ])('no symbol sits inside a frame it does not belong to (%s)', (_, model) => {
    const t = tidyLayout(model());
    const strays: string[] = [];
    for (const g of diagramView(t).frames) {
      const r = frameRect(t, g.id)!;
      const own = new Set(nodesIn(t, g.id));
      for (const n of t.nodes)
        if (!own.has(n.id) && inside(r, n.visual)) strays.push(`${n.id} in ${g.id}`);
    }
    expect(strays).toEqual([]);
  });

  it('a frame of heat sinks sits under the bank, as a heat sink does, nested frames inside it', () => {
    const t = tidyLayout(budgetWithSinks());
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
    const m = budgetWithSinks();
    const t = tidyLayout(m);
    expect(layoutIssues(t).map((i) => i.code)).not.toContain('layout-overlap');
    expect(await kernelHash(t)).toBe(await kernelHash(m));
  });

  it('lays the heat sinks in each frame out in a row, and the frames of them side by side', () => {
    const t = tidyLayout(budgetWithSinks());
    const y = (id: string) => t.nodes.find((n) => n.id === id)!.visual.y;
    expect(new Set(['rent', 'electricity', 'water'].map(y)).size).toBe(1);
    const rows = ['housing', 'comms', 'living', 'renewals'].map((id) => frameRect(t, id)!);
    expect(new Set(rows.map((r) => r.y)).size).toBe(1);
  });
});

describe('Money paid out leaves the system (Odum’s money)', () => {
  it('the budget pays its bills to payees, not to heat sinks', () => {
    const m = budget();
    for (const id of PAYEES) expect(m.nodes.find((n) => n.id === id)!.type, id).toBe('storage');
    expect(m.nodes.some((n) => n.type === 'sink')).toBe(false);
  });

  it('tidy puts the packed payees outside the household boundary, to the right', () => {
    const t = tidyLayout(budget());
    const b = t._diagram.boundaries.find((x) => x.id === 'household')!;
    const bank = t.nodes.find((n) => n.id === 'bank')!.visual;
    expect(inside(b, bank)).toBe(true);
    const c = groupCentre(t, 'expenses');
    expect(c.x).toBeGreaterThan(b.x + b.w);
  });

  it('tidy puts every payee right of the boundary when the groups are unpacked', () => {
    const t = tidyLayout(budgetUnpacked());
    const b = t._diagram.boundaries.find((x) => x.id === 'household')!;
    for (const id of PAYEES)
      expect(t.nodes.find((n) => n.id === id)!.visual.x, id).toBeGreaterThan(b.x + b.w);
    for (const id of ['bank', 'savings'])
      expect(inside(b, t.nodes.find((n) => n.id === id)!.visual), id).toBe(true);
    // The Expenses frame moved out as one block, clear of the boundary.
    expect(frameRect(t, 'expenses')!.x).toBeGreaterThan(b.x + b.w);
  });
});

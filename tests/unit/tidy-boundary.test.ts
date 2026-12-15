import { describe, expect, it } from 'vitest';
import { boxOf, edgeCurve, labelledBox, pointAt } from '../../src/diagram/geometry.ts';
import { layoutIssues, tidyLayout } from '../../src/diagram/layout.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import type { ModelEdge, ModelNode, StudioModel } from '../../src/model/types.ts';

const example = (id: string): StudioModel =>
  structuredClone(EXAMPLES.find((e) => e.id === id)!.model);
const node = (m: StudioModel, id: string): ModelNode => m.nodes.find((n) => n.id === id)!;

/**
 * The toilet cistern as in issue #114's screenshot: an overflow from the
 * cistern into the bowl too, and the bowl inside a roomy bathroom.
 */
function cistern(): StudioModel {
  const m = example('cistern');
  const flush = m.edges.find((e) => e.id === 'flush')!;
  m.edges.push({ ...structuredClone(flush), id: 'overflow', origin: 'tank' } as ModelEdge);
  node(m, 'bowl').visual = { ...node(m, 'bowl').visual, x: 450, y: 300 };
  m._diagram.boundaries[0] = { ...m._diagram.boundaries[0]!, h: 400 };
  return m;
}

function extent(n: ModelNode) {
  const b = labelledBox(n, n.visual.label ?? n.id);
  return { l: n.visual.x - b.w, r: n.visual.x + b.w, t: n.visual.y - b.up, b: n.visual.y + b.down };
}

const inside = (p: { x: number; y: number }, b: { x: number; y: number; w: number; h: number }) =>
  p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h;

describe('Tidy keeps heat sinks outside the system boundary (issue #114)', () => {
  it('moves the bowl out below the bathroom, though it began inside it', () => {
    const t = tidyLayout(cistern());
    const b = t._diagram.boundaries[0]!;
    const bowl = node(t, 'bowl');
    expect(bowl.visual.y - boxOf(bowl).h).toBeGreaterThanOrEqual(b.y + b.h + 16);
  });

  it('leaves no heat sink inside a boundary in any example', () => {
    for (const ex of EXAMPLES) {
      const t = tidyLayout(structuredClone(ex.model));
      for (const n of t.nodes.filter((x) => x.type === 'sink'))
        for (const b of t._diagram.boundaries)
          expect(inside(n.visual, b), `${ex.id}: ${n.id} in ${b.id}`).toBe(false);
      expect(
        layoutIssues(t).map((i) => i.code),
        ex.id
      ).not.toContain('layout-overlap');
    }
  });
});

describe('Tidy sets a source above and to the left of the system (issue #114)', () => {
  it('raises the mains above the bathroom, its label clear of it', () => {
    const t = tidyLayout(cistern());
    const b = t._diagram.boundaries[0]!;
    const mains = extent(node(t, 'mains'));
    expect(mains.b + 16).toBeLessThanOrEqual(b.y);
    // Left of the bathroom: the circle itself outside its left edge.
    const m = node(t, 'mains');
    expect(m.visual.x + boxOf(m).w).toBeLessThanOrEqual(b.x);
  });

  it('puts the inflow’s gate at the bathroom’s edge', () => {
    const t = tidyLayout(cistern());
    const b = t._diagram.boundaries[0]!;
    const e = t.edges.find((x) => x.id === 'refill')!;
    const gate = pointAt(edgeCurve(e, node(t, 'mains'), node(t, 'tank')), 0.5);
    expect(Math.abs(gate.x - b.x)).toBeLessThanOrEqual(20);
    // The inflow comes into the cistern from the side, level.
    const c = edgeCurve(e, node(t, 'mains'), node(t, 'tank'));
    expect(Math.abs(c.c2.y - c.p1.y)).toBeLessThan(1);
  });

  it('keeps the whole diagram narrow: the source’s label reaches little past the bathroom', () => {
    const t = tidyLayout(cistern());
    const b = t._diagram.boundaries[0]!;
    const all = t.nodes.map(extent);
    const width =
      Math.max(...all.map((e) => e.r), b.x + b.w) - Math.min(...all.map((e) => e.l), b.x);
    const mains = extent(node(t, 'mains'));
    expect(width).toBeLessThanOrEqual(b.w + (mains.r - mains.l) / 2 + 80);
  });
});

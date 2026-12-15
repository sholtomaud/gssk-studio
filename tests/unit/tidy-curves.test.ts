import { describe, expect, it } from 'vitest';
import {
  boxOf,
  edgeCurve,
  labelHalfWidth,
  labelledBox,
  pointAt,
  type Curve,
} from '../../src/diagram/geometry.ts';
import { layoutIssues, tidyLayout } from '../../src/diagram/layout.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import type { ModelEdge, ModelNode, StudioModel } from '../../src/model/types.ts';

const example = (id: string): StudioModel =>
  structuredClone(EXAMPLES.find((e) => e.id === id)!.model);
const node = (m: StudioModel, id: string): ModelNode => m.nodes.find((n) => n.id === id)!;
const curve = (m: StudioModel, id: string): Curve => {
  const e = m.edges.find((x) => x.id === id)!;
  return edgeCurve(e, node(m, e.origin), node(m, e.target));
};
/** The angle, in degrees off `dir`, of a vector. */
const off = (v: { x: number; y: number }, dir: { x: number; y: number }) =>
  Math.abs((Math.atan2(v.x * dir.y - v.y * dir.x, v.x * dir.x + v.y * dir.y) * 180) / Math.PI);
const exit = (c: Curve) => ({ x: c.c1.x - c.p0.x, y: c.c1.y - c.p0.y });
const entry = (c: Curve) => ({ x: c.p1.x - c.c2.x, y: c.p1.y - c.c2.y });
const RIGHT = { x: 1, y: 0 };
const DOWN = { x: 0, y: 1 };

/**
 * The toilet cistern as drawn in issue #110's screenshots: both the cistern
 * (an overflow) and its flush valve drain into the bowl, which sits below
 * them, outside the bathroom.
 */
function cisternWithOverflow(): StudioModel {
  const m = example('cistern');
  const flush = m.edges.find((e) => e.id === 'flush')!;
  m.edges.push({ ...structuredClone(flush), id: 'overflow', origin: 'tank' } as ModelEdge);
  node(m, 'bowl').visual = { ...node(m, 'bowl').visual, x: 450, y: 420 };
  return m;
}

/** A symbol's drawn extent with its label and reading. */
function extent(n: ModelNode) {
  const b = labelledBox(n, n.visual.label ?? n.id);
  return {
    l: n.visual.x - b.w,
    r: n.visual.x + b.w,
    t: n.visual.y - b.up,
    b: n.visual.y + b.down,
  };
}

describe('Tidy keeps Odum’s smooth flows (issue #110)', () => {
  it('runs flows between ranks out of the side and in at the side, level', () => {
    const t = tidyLayout(cisternWithOverflow());
    const c = curve(t, 'outlet');
    expect(off(exit(c), RIGHT)).toBeLessThan(1);
    expect(off(entry(c), RIGHT)).toBeLessThan(1);
    // From the mains, set above the bathroom (issue #114): down out of it, level into the cistern.
    const r = curve(t, 'refill');
    expect(off(exit(r), DOWN)).toBeLessThan(1);
    expect(off(entry(r), RIGHT)).toBeLessThan(1);
  });

  it('brings every flow into a heat sink down from straight above, so they meet smoothly', () => {
    const t = tidyLayout(cisternWithOverflow());
    for (const id of ['flush', 'overflow']) {
      const c = curve(t, id);
      expect(off(entry(c), DOWN), `${id} enters`).toBeLessThan(1);
      // Out of the lower side of its symbol, heading down toward the sink.
      expect(off(exit(c), DOWN), `${id} leaves`).toBeLessThanOrEqual(45.5);
      const o = node(t, t.edges.find((e) => e.id === id)!.origin);
      expect(c.p0.y, id).toBeGreaterThan(o.visual.y);
    }
  });

  it('leaves a symbol clear of its own label', () => {
    const t = tidyLayout(cisternWithOverflow());
    for (const e of t.edges) {
      const o = node(t, e.origin);
      // A source set above the system crosses its label's halo (issue #114).
      if (o.type === 'source') continue;
      const b = boxOf(o);
      const half = labelHalfWidth(o.visual.label ?? o.id);
      const c = curve(t, e.id);
      for (let s = 0; s <= 0.5; s += 0.02) {
        const p = pointAt(c, s);
        const onLabel =
          Math.abs(p.x - o.visual.x) < half &&
          p.y > o.visual.y + b.h + 9 &&
          p.y < o.visual.y + b.h + 22;
        expect(onLabel, `${e.id} at ${s.toFixed(2)}`).toBe(false);
      }
    }
  });

  it('gives each flow handles long enough to curve gently, not kink', () => {
    const t = tidyLayout(cisternWithOverflow());
    for (const e of t.edges) {
      const c = curve(t, e.id);
      const chord = Math.hypot(c.p1.x - c.p0.x, c.p1.y - c.p0.y);
      const h1 = Math.hypot(exit(c).x, exit(c).y);
      const h2 = Math.hypot(entry(c).x, entry(c).y);
      expect(h1, e.id).toBeGreaterThanOrEqual(chord * 0.25);
      expect(h2, e.id).toBeGreaterThanOrEqual(chord * 0.25);
    }
  });

  it('still clears every symbol', () => {
    for (const ex of EXAMPLES) {
      const t = tidyLayout(structuredClone(ex.model));
      expect(
        layoutIssues(t).map((i) => i.code),
        ex.id
      ).not.toContain('layout-through');
    }
    const t = tidyLayout(cisternWithOverflow());
    for (const e of t.edges) {
      const c = curve(t, e.id);
      for (const n of t.nodes) {
        if (n.id === e.origin || n.id === e.target) continue;
        const b = boxOf(n);
        for (let s = 0.05; s < 0.96; s += 0.05) {
          const p = pointAt(c, s);
          const inside = Math.abs(p.x - n.visual.x) < b.w && Math.abs(p.y - n.visual.y) < b.h;
          expect(inside, `${e.id} through ${n.id}`).toBe(false);
        }
      }
    }
  });
});

describe('Tidy fits boundaries evenly round what they hold (issue #110)', () => {
  it('keeps every label inside the bathroom, with even margins left and right', () => {
    const t = tidyLayout(cisternWithOverflow());
    const b = t._diagram.boundaries[0]!;
    const held = ['tank', 'flush_valve'].map((id) => extent(node(t, id)));
    const left = Math.min(...held.map((e) => e.l)) - b.x;
    const right = b.x + b.w - Math.max(...held.map((e) => e.r));
    const bottom = b.y + b.h - Math.max(...held.map((e) => e.b));
    expect(left).toBeGreaterThanOrEqual(24);
    expect(right).toBeGreaterThanOrEqual(24);
    expect(bottom).toBeGreaterThanOrEqual(24);
    // The title needs its own room above the top symbol.
    expect(Math.min(...held.map((e) => e.t)) - b.y).toBeGreaterThanOrEqual(right);
  });

  it('keeps the mains and its label clear outside the bathroom', () => {
    const t = tidyLayout(cisternWithOverflow());
    const b = t._diagram.boundaries[0]!;
    const mains = extent(node(t, 'mains'));
    // Above it (issue #114) or beside it.
    expect(mains.b + 16 <= b.y || mains.r + 16 <= b.x).toBe(true);
  });

  it('keeps a heat sink below the boundary clear of it', () => {
    const t = tidyLayout(cisternWithOverflow());
    const b = t._diagram.boundaries[0]!;
    const bowl = node(t, 'bowl');
    expect(bowl.visual.y - boxOf(bowl).h).toBeGreaterThanOrEqual(b.y + b.h + 16);
  });

  it('does not leave the boundary much larger than what it holds', () => {
    const t = tidyLayout(cisternWithOverflow());
    const b = t._diagram.boundaries[0]!;
    const held = ['tank', 'flush_valve'].map((id) => extent(node(t, id)));
    const right = b.x + b.w - Math.max(...held.map((e) => e.r));
    const bottom = b.y + b.h - Math.max(...held.map((e) => e.b));
    expect(right).toBeLessThanOrEqual(60);
    expect(bottom).toBeLessThanOrEqual(60);
  });
});

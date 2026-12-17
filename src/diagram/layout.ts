/**
 * Tidy a diagram in the energese style (issue #31): Odum's layout by energy
 * quality, left to right, with sources on the left, heat sinks below their
 * parents and feedback routed back over the top. Pure functions over the
 * model; layout lives in `visual` and `_diagram` only, so tidying never
 * changes the kernel model or its hash (FR-RES-005).
 *
 * Ranking uses graph depth from the sources (longest path, feedback ignored),
 * the stand-in for transformity until the kernel's quality accounting is
 * available to the studio.
 */
import {
  ancestors,
  chainOfNode,
  diagramView,
  groupCentre,
  groupsOf,
  nodesIn,
  ownerOf,
} from '../model/groups.ts';
import { processesOf } from '../model/processes.ts';
import { transactionOf } from '../model/transactions.ts';
import { cloneModel, type ModelEdge, type Point, type StudioModel } from '../model/types.ts';
import type { Issue } from '../model/validate.ts';
import {
  anchor,
  boxOf,
  edgeCurve,
  labelHalfWidth,
  labelledBox,
  LANE_GAP,
  pointAt,
  type Curve,
  type Shape,
} from './geometry.ts';
import { frameRect } from './frames.ts';

/** Centre to centre, one rank to the next. */
export const RANK_GAP = 200;
/** Least clear space between two symbols in a rank. */
export const ROW_GAP = 70;
/** How far below its parent a heat sink sits. */
export const SINK_DROP = 130;
/** Clear space overlap removal keeps between symbols. */
export const CLEARANCE = 16;
/** How far above the diagram a feedback flow runs. */
const FEEDBACK_RISE = 70;
/** Step between candidate bows when routing a flow around a symbol. */
const DETOUR_STEP = 45;

/** A box by its centre and half-extents; `fixed` boxes never move. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  fixed?: boolean;
}

/**
 * Push boxes apart until none overlap, each along the axis it overlaps least,
 * so every box moves as little as it can and keeps its place relative to the
 * others. Deterministic: ties go right and down, in input order.
 */
export function removeOverlaps(boxes: readonly Box[], gap = CLEARANCE): Point[] {
  const at = boxes.map((b) => ({ x: b.x, y: b.y }));
  for (let round = 0; round < 200; round++) {
    let moved = false;
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i]!;
        const b = boxes[j]!;
        if (a.fixed && b.fixed) continue;
        const pa = at[i]!;
        const pb = at[j]!;
        const dx = pb.x - pa.x;
        const dy = pb.y - pa.y;
        if (a.w + b.w + gap - Math.abs(dx) <= 0.5 || a.h + b.h + gap - Math.abs(dy) <= 0.5)
          continue;
        moved = true;
        // Apart the way they were to begin with, so no two swap places.
        const sx = Math.sign(b.x - a.x) || Math.sign(dx) || 1;
        const sy = Math.sign(b.y - a.y) || Math.sign(dy) || 1;
        const ox = a.w + b.w + gap - sx * dx;
        const oy = a.h + b.h + gap - sy * dy;
        const share = a.fixed ? [0, 1] : b.fixed ? [1, 0] : [0.5, 0.5];
        if (ox <= oy) {
          pa.x -= sx * ox * share[0]!;
          pb.x += sx * ox * share[1]!;
        } else {
          pa.y -= sy * oy * share[0]!;
          pb.y += sy * oy * share[1]!;
        }
      }
    }
    if (!moved) break;
  }
  return at;
}

/** Something laid out: a symbol, or a packed group drawn as one. */
export interface Item {
  key: string;
  /** source: on the left; sink: below its parent; other: ranked. */
  role: 'source' | 'sink' | 'other';
  x: number;
  y: number;
  /** Half-extents of its drawn box. */
  w: number;
  h: number;
}

/** A flow between two items: forward (by quality) or money paying for goods. */
export interface Link {
  from: string;
  to: string;
  money?: boolean;
  /** Bought: the goods side of a transaction, drawn level with its money. */
  goods?: boolean;
}

export interface Arrangement {
  at: Map<string, Point>;
  rank: Map<string, number>;
  /** Links that run back against the ranks: feedback, routed over the top. */
  feedback: Set<number>;
}

/**
 * Rank items by depth from the sources (feedback ignored), place ranks left to
 * right, order each rank to keep flows straight, and drop heat sinks under
 * their parents. Positions are relative; the caller places the block.
 */
export function arrange(items: readonly Item[], links: readonly Link[]): Arrangement {
  const byKey = new Map(items.map((it) => [it.key, it]));
  const ok = (l: Link) => byKey.has(l.from) && byKey.has(l.to) && l.from !== l.to;
  // A sink with flows out of it is drawn like any other symbol.
  const sinks = new Set(
    items
      .filter((it) => it.role === 'sink')
      .filter((it) => !links.some((l) => ok(l) && l.from === it.key && !l.money))
      // A sink bought into is where goods end up, to the right, not a heat sink below.
      .filter((it) => !links.some((l) => ok(l) && l.to === it.key && l.goods))
      .map((it) => it.key)
  );
  const ranked = items.filter((it) => !sinks.has(it.key));
  // Money runs against what it buys, so it ranks backwards: the payer after the paid.
  const forward = links
    .map((l, i) => ({ l: l.money ? { from: l.to, to: l.from } : l, i }))
    .filter(({ l }) => ok(l) && !sinks.has(l.to) && !sinks.has(l.from));
  const out = new Map<string, { to: string; i: number }[]>();
  for (const { l, i } of forward) out.set(l.from, [...(out.get(l.from) ?? []), { to: l.to, i }]);
  const indeg = new Map<string, number>();
  for (const { l } of forward) indeg.set(l.to, (indeg.get(l.to) ?? 0) + 1);

  // Depth-first from the sources, then the unfed, then the rest: a flow back to
  // a symbol still on the path is feedback.
  const leftFirst = (a: Item, b: Item) => a.x - b.x || a.y - b.y;
  const roots = [
    ...ranked.filter((it) => it.role === 'source').sort(leftFirst),
    ...ranked.filter((it) => it.role !== 'source' && !indeg.get(it.key)).sort(leftFirst),
    ...[...ranked].sort(leftFirst),
  ];
  const feedback = new Set<number>();
  const state = new Map<string, 'open' | 'done'>();
  const visit = (k: string) => {
    state.set(k, 'open');
    for (const { to, i } of out.get(k) ?? []) {
      const s = state.get(to);
      if (s === 'open') feedback.add(i);
      else if (!s) visit(to);
    }
    state.set(k, 'done');
  };
  for (const r of roots) if (!state.has(r.key)) visit(r.key);

  // Longest path over what is left, in topological order.
  const dag = forward.filter(({ i }) => !feedback.has(i));
  const rank = new Map(ranked.map((it) => [it.key, 0]));
  const pending = new Map<string, number>();
  for (const { l } of dag) pending.set(l.to, (pending.get(l.to) ?? 0) + 1);
  const queue = ranked.filter((it) => !pending.get(it.key)).map((it) => it.key);
  while (queue.length) {
    const k = queue.shift()!;
    for (const { l } of dag) {
      if (l.from !== k) continue;
      rank.set(l.to, Math.max(rank.get(l.to)!, rank.get(k)! + 1));
      const left = pending.get(l.to)! - 1;
      pending.set(l.to, left);
      if (left === 0) queue.push(l.to);
    }
  }
  // Sources alone on the left: anything unfed that is not a source sits just
  // before what it feeds.
  const hasSources = ranked.some((it) => it.role === 'source');
  const floor = hasSources ? 1 : 0;
  for (const it of ranked) {
    if (it.role === 'source') rank.set(it.key, 0);
    else if (!dag.some(({ l }) => l.to === it.key)) {
      const next = dag.filter(({ l }) => l.from === it.key).map(({ l }) => rank.get(l.to)!);
      rank.set(it.key, Math.max(floor, next.length ? Math.min(...next) - 1 : floor));
    }
  }
  // A raised unfed symbol can leave a successor at or before it.
  for (let pass = 0, moved = true; moved && pass <= ranked.length; pass++) {
    moved = false;
    for (const { l } of dag) {
      if (rank.get(l.to)! > rank.get(l.from)!) continue;
      rank.set(l.to, rank.get(l.from)! + 1);
      moved = true;
    }
  }

  // Order each rank, starting from where things are, by the mean place of
  // their neighbours in the ranks before (then after): fewer crossings.
  const ranks: string[][] = [];
  for (const it of [...ranked].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const r = rank.get(it.key)!;
    (ranks[r] ??= []).push(it.key);
  }
  for (let r = 0; r < ranks.length; r++) ranks[r] ??= [];
  const neighbours = new Map<string, string[]>();
  for (const { l } of dag) {
    neighbours.set(l.to, [...(neighbours.get(l.to) ?? []), l.from]);
    neighbours.set(l.from, [...(neighbours.get(l.from) ?? []), l.to]);
  }
  const place = () => {
    const p = new Map<string, number>();
    for (const keys of ranks) keys.forEach((k, i) => p.set(k, i - (keys.length - 1) / 2));
    return p;
  };
  for (let sweep = 0; sweep < 4; sweep++) {
    const down = sweep % 2 === 0;
    const order = down ? ranks.map((_, i) => i) : ranks.map((_, i) => ranks.length - 1 - i);
    for (const r of order) {
      const p = place();
      const keys = ranks[r]!;
      const bary = new Map<string, number>();
      for (const k of keys) {
        const ns = (neighbours.get(k) ?? []).filter((n) =>
          down ? rank.get(n)! < r : rank.get(n)! > r
        );
        bary.set(k, ns.length ? ns.reduce((s, n) => s + p.get(n)!, 0) / ns.length : p.get(k)!);
      }
      keys.sort((a, b) => bary.get(a)! - bary.get(b)!);
    }
  }

  // Rows: each symbol level with the mean of what feeds it, where there is room.
  const sinksUnder = new Map<string, string[]>();
  for (const s of sinks) {
    const parents = links.filter((l) => ok(l) && l.to === s && !sinks.has(l.from));
    const first = parents[0]?.from;
    if (first) sinksUnder.set(first, [...(sinksUnder.get(first) ?? []), s]);
  }
  const at = new Map<string, Point>();
  const preds = new Map<string, string[]>();
  for (const { l } of dag) preds.set(l.to, [...(preds.get(l.to) ?? []), l.from]);
  ranks.forEach((keys, r) => {
    const ys: number[] = [];
    const want: number[] = [];
    keys.forEach((k, i) => {
      const it = byKey.get(k)!;
      const ps = (preds.get(k) ?? []).filter((p) => at.has(p));
      want.push(ps.length ? ps.reduce((s, p) => s + at.get(p)!.y, 0) / ps.length : NaN);
      if (i === 0) ys.push(Number.isNaN(want[0]!) ? 0 : want[0]!);
      else {
        const prev = byKey.get(keys[i - 1]!)!;
        const below = sinksUnder.has(keys[i - 1]!) ? SINK_DROP : 0;
        const min = ys[i - 1]! + Math.max(prev.h + it.h + ROW_GAP, below + it.h + ROW_GAP);
        ys.push(Math.max(min, Number.isNaN(want[i]!) ? min : want[i]!));
      }
    });
    // Shift the column as a whole toward where it wants to be.
    const wanted = want.map((w, i) => (Number.isNaN(w) ? undefined : w - ys[i]!));
    const known = wanted.filter((d): d is number => d !== undefined);
    const shift = known.length
      ? known.reduce((s, d) => s + d, 0) / known.length
      : -(ys[0]! + ys[ys.length - 1]!) / 2;
    keys.forEach((k, i) => at.set(k, { x: r * RANK_GAP, y: ys[i]! + shift }));
  });

  // Heat sinks under their parents, spread when several share one.
  const placed = new Set<string>();
  for (const [parent, list] of sinksUnder) {
    const ph = byKey.get(parent)!.h;
    list.forEach((s, i) => {
      if (placed.has(s)) return;
      placed.add(s);
      const parents = links
        .filter((l) => ok(l) && l.to === s && at.has(l.from))
        .map((l) => at.get(l.from)!);
      // Under a source is outside the boundary: half a rank in, past the source.
      const fromSources = links
        .filter((l) => ok(l) && l.to === s && at.has(l.from))
        .every((l) => byKey.get(l.from)!.role === 'source');
      const x =
        parents.reduce((a, q) => a + q.x, 0) / parents.length + (fromSources ? RANK_GAP / 2 : 0);
      const y = Math.max(...parents.map((q) => q.y));
      const spread = (i - (list.length - 1) / 2) * 90;
      at.set(s, {
        x: parents.length > 1 ? x : x + spread,
        y: y + Math.max(SINK_DROP, ph + byKey.get(s)!.h + 40),
      });
    });
  }
  // Sinks nothing here flows into sit in a row, in the order they were: fed
  // from outside (a frame's bills) above the rest, where the flows come in
  // from; fed by nothing, below it, bottom left. Tops level: what flows in
  // comes down to each from above.
  const orphans = [...sinks].filter((s) => !at.has(s)).map((s) => byKey.get(s)!);
  const fedFromOutside = (it: Item) =>
    links.some((l) => l.to === it.key && l.from !== it.key && !byKey.has(l.from));
  const ys = [...at.values()].map((q) => q.y);
  for (const [row, y] of [
    [orphans.filter(fedFromOutside), ys.length ? Math.min(...ys) - SINK_DROP : 0],
    [
      orphans.filter((it) => !fedFromOutside(it)),
      ys.length ? Math.max(...ys) + SINK_DROP : orphans.some(fedFromOutside) ? SINK_DROP : 0,
    ],
  ] as const) {
    let x = 0;
    const low = Math.min(...row.map((r) => r.h));
    [...row].sort(leftFirst).forEach((it, i, sorted) => {
      if (i > 0) x += Math.max(90, sorted[i - 1]!.w + it.w + 2 * CLEARANCE);
      at.set(it.key, { x, y: y + it.h - low });
    });
  }

  // Whatever still overlaps (a crowded sink row) is pushed apart.
  const keys = [...at.keys()];
  const fixed = removeOverlaps(
    keys.map((k) => ({ ...at.get(k)!, w: byKey.get(k)!.w, h: byKey.get(k)!.h }))
  );
  keys.forEach((k, i) => at.set(k, fixed[i]!));
  for (const s of sinks) rank.set(s, Math.round(at.get(s)!.x / RANK_GAP));
  return { at, rank, feedback };
}

/** Move every item so the block keeps the top-left corner it had. */
function keepCorner(items: readonly Item[], at: Map<string, Point>): void {
  const corner = (pts: { x: number; y: number; w: number; h: number }[]) => ({
    x: Math.min(...pts.map((p) => p.x - p.w)),
    y: Math.min(...pts.map((p) => p.y - p.h)),
  });
  const was = corner([...items]);
  const now = corner(items.map((it) => ({ ...it, ...at.get(it.key)! })));
  for (const it of items) {
    const p = at.get(it.key)!;
    at.set(it.key, { x: p.x - now.x + was.x, y: p.y - now.y + was.y });
  }
}

/** The unpacked groups round a visible key or a frame, innermost first. */
function framesRound(m: StudioModel, key: string): string[] {
  const [kind, id] = splitKey(key);
  const chain = kind === 'node' ? chainOfNode(m, id) : ancestors(m, id);
  return chain.map((g) => g.id);
}

/**
 * What stands for a visible key in one level of the frames: itself when it
 * sits directly in `level` (undefined: the top), the frame inside `level` that
 * holds it, or undefined when it is not in `level` at all.
 */
function keyAt(m: StudioModel, key: string, level: string | undefined): string | undefined {
  const round = framesRound(m, key);
  const i = level === undefined ? round.length : round.indexOf(level);
  if (i < 0) return undefined;
  return i === 0 ? key : `frame:${round[i - 1]}`;
}

/**
 * A frame that only takes flows into heat sinks, with nothing flowing out of
 * it (the bills in an Expenses group), is laid out as one heat sink: under
 * what feeds it, its sinks entered from above, not ranked off to the right.
 */
function sinkLike(m: StudioModel, groupId: string): boolean {
  const inside = new Set(nodesIn(m, groupId));
  const type = new Map(m.nodes.map((n) => [n.id, n.type]));
  let fed = false;
  for (const e of m.edges) {
    const o = inside.has(e.origin);
    const t = inside.has(e.target);
    if (o && !t) return false;
    if (t && !o) {
      if (type.get(e.target) !== 'sink') return false;
      fed = true;
    }
  }
  return fed;
}

/**
 * Tidy one level (FR-GRP-001): the symbols, packed groups and frames directly
 * in an unpacked group (or at the top), each frame as one block, ranked by the
 * flows between them. Flows to and from outside the level are left out.
 */
function tidyLevel(m: StudioModel, level: string | undefined, back: Set<string>): void {
  const shapes = visibleShapes(m);
  const keys = new Set<string>();
  for (const k of shapes.keys()) {
    const at = keyAt(m, k, level);
    if (at) keys.add(at);
  }
  const items: Item[] = [];
  for (const k of keys) {
    if (k.startsWith('frame:')) {
      const r = frameRect(m, splitKey(k)[1]);
      if (r)
        items.push({
          key: k,
          role: sinkLike(m, splitKey(k)[1]) ? 'sink' : 'other',
          x: r.x + r.w / 2,
          y: r.y + r.h / 2,
          w: r.w / 2,
          h: r.h / 2,
        });
      continue;
    }
    const it = itemOf(k, shapes.get(k)!);
    // Inside a frame symbols sit close, so their labels need the room.
    items.push(level ? { ...it, w: Math.max(it.w, labelHalfWidth(labelOf(m, k))) } : it);
  }
  if (items.length === 0) return;
  const links = linksOf(m, (id) => keyAt(m, ownerKey(m, id), level) ?? `outside:${id}`);
  const { at, feedback } = arrange(items, links);
  keepCorner(items, at);
  for (const it of items) moveItem(m, it.key, at.get(it.key)!);
  feedback.forEach((i) => back.add(m.edges[i]!.id));
}

/** A visible end of a flow: `node:id` or `group:id`. */
function ownerKey(m: StudioModel, nodeId: string): string {
  const o = ownerOf(m, nodeId);
  return `${o.kind}:${o.id}`;
}

/** The goods side of a transaction. */
function isGoodsSide(m: StudioModel, e: ModelEdge): boolean {
  const t = transactionOf(m, e);
  return !!t && t.goods === e && !!t.money;
}

/** The money side of a transaction: it runs against its goods, not by quality. */
function isMoneySide(m: StudioModel, e: ModelEdge): boolean {
  const t = transactionOf(m, e);
  return !!t && t.money === e && !!t.goods;
}

function shapeOfNode(m: StudioModel, id: string): Shape | undefined {
  const n = m.nodes.find((x) => x.id === id);
  return n ? { type: n.type, visual: n.visual } : undefined;
}

/** What the canvas draws, as shapes by key: visible symbols and packed groups. */
function visibleShapes(m: StudioModel): Map<string, Shape> {
  const view = diagramView(m);
  const shapes = new Map<string, Shape>();
  for (const n of m.nodes)
    if (view.nodes.has(n.id)) shapes.set(`node:${n.id}`, { type: n.type, visual: n.visual });
  for (const g of view.packed)
    shapes.set(`group:${g.id}`, { type: 'group', visual: groupCentre(m, g.id) });
  return shapes;
}

function itemOf(key: string, s: Shape): Item {
  const b = boxOf(s);
  const role = s.type === 'source' ? 'source' : s.type === 'sink' ? 'sink' : 'other';
  return { key, role, x: s.visual.x, y: s.visual.y, w: b.w, h: b.h };
}

function linksOf(m: StudioModel, keyOf: (nodeId: string) => string): Link[] {
  return m.edges.map((e) => ({
    from: keyOf(e.origin),
    to: keyOf(e.target),
    ...(isMoneySide(m, e) ? { money: true } : {}),
    ...(isGoodsSide(m, e) ? { goods: true } : {}),
  }));
}

/** Move a node, or every node of a packed group, so the item lands at `to`. */
function moveItem(m: StudioModel, key: string, to: Point): void {
  const [kind, id] = splitKey(key);
  if (kind === 'node') {
    const n = m.nodes.find((x) => x.id === id);
    if (n) n.visual = { ...n.visual, x: Math.round(to.x), y: Math.round(to.y) };
    return;
  }
  const c =
    kind === 'frame'
      ? (() => {
          const r = frameRect(m, id);
          return r ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : to;
        })()
      : groupCentre(m, id);
  const dx = Math.round(to.x - c.x);
  const dy = Math.round(to.y - c.y);
  const inside = new Set(nodesIn(m, id));
  for (const n of m.nodes)
    if (inside.has(n.id)) n.visual = { ...n.visual, x: n.visual.x + dx, y: n.visual.y + dy };
}

function splitKey(key: string): ['node' | 'group' | 'frame', string] {
  const i = key.indexOf(':');
  return [key.slice(0, i) as 'node' | 'group' | 'frame', key.slice(i + 1)];
}

/** Lay out the symbols inside each packed group, in place, about the group's own centre. */
function tidyInsidePacked(m: StudioModel): void {
  for (const g of groupsOf(m)) {
    if (!g.collapsed) continue;
    const ids = new Set(nodesIn(m, g.id));
    const items = m.nodes
      .filter((n) => ids.has(n.id))
      .map((n) => itemOf(n.id, { type: n.type, visual: n.visual }));
    if (items.length < 2) continue;
    const before = groupCentre(m, g.id);
    const { at } = arrange(
      items,
      linksOf(m, (x) => x)
    );
    const pts = [...at.values()];
    const cx = (Math.min(...pts.map((p) => p.x)) + Math.max(...pts.map((p) => p.x))) / 2;
    const cy = (Math.min(...pts.map((p) => p.y)) + Math.max(...pts.map((p) => p.y))) / 2;
    for (const [id, p] of at) {
      const n = m.nodes.find((x) => x.id === id)!;
      n.visual = {
        ...n.visual,
        x: Math.round(before.x + p.x - cx),
        y: Math.round(before.y + p.y - cy),
      };
    }
  }
}

export interface TidyOptions {
  /** Only these symbols; the rest stay put and the tidied ones keep clear of them. */
  ids?: readonly string[];
}

/**
 * Tidy the diagram (issue #31): the whole model, or just some symbols.
 * Returns a new model; positions, flow bends, interaction chevrons and
 * boundaries change, nothing the kernel reads does.
 */
export function tidyLayout(m: StudioModel, opts: TidyOptions = {}): StudioModel {
  const next = cloneModel(m);
  const all = !opts.ids;
  if (all) tidyInsidePacked(next);
  const shapes = visibleShapes(next);
  const scope = opts.ids
    ? new Set(opts.ids.filter((id) => shapes.has(`node:${id}`)).map((id) => `node:${id}`))
    : new Set(shapes.keys());
  if (scope.size === 0) return m;
  const items = [...scope].map((k) => itemOf(k, shapes.get(k)!));

  // Which symbols each boundary holds now (sources sit outside it).
  const holds = all
    ? next._diagram.boundaries.map((b) =>
        items
          .filter(
            (it) =>
              // Sources and heat sinks lie outside the system (issue #114).
              it.role === 'other' &&
              it.x >= b.x &&
              it.x <= b.x + b.w &&
              it.y >= b.y &&
              it.y <= b.y + b.h
          )
          .map((it) => it.key)
      )
    : [];

  const back = new Set<string>();
  if (all) {
    // Each unpacked group's frame is laid out inside first, innermost first,
    // then placed as one block in the level round it, so frames never
    // interleave or cover what they do not hold.
    const frames = diagramView(next)
      .frames.map((g) => g.id)
      .sort((a, b) => ancestors(next, b).length - ancestors(next, a).length);
    for (const f of frames) tidyLevel(next, f, back);
    tidyLevel(next, undefined, back);
  } else {
    const links = linksOf(next, (id) => ownerKey(next, id));
    const { at, feedback } = arrange(items, links);
    keepCorner(items, at);
    // Clear of everything left where it was.
    const others = [...shapes.keys()].filter((k) => !scope.has(k));
    const boxes: Box[] = [
      ...items.map((it) => ({ ...it, ...at.get(it.key)! })),
      ...others.map((k) => ({ ...itemOf(k, shapes.get(k)!), fixed: true })),
    ];
    const cleared = removeOverlaps(boxes);
    items.forEach((it, i) => at.set(it.key, cleared[i]!));
    for (const it of items) moveItem(next, it.key, at.get(it.key)!);
    feedback.forEach((i) => back.add(next.edges[i]!.id));
  }
  placeChevrons(next, all ? undefined : scope);
  routeFlows(next, all ? undefined : scope, back);
  if (all && holds.some((keys) => keys.length)) {
    // Fit each boundary round what it holds, then move what it now covers
    // out of it. The gates it holds move with the flows, so go round again
    // until nothing moves.
    for (let round = 0; round < 12; round++) {
      next._diagram.boundaries = next._diagram.boundaries.map((b, i) => {
        const keys = holds[i] ?? [];
        return keys.length ? { ...b, ...fitBoundary(next, keys) } : b;
      });
      if (!clearBoundaries(next, holds)) break;
      placeChevrons(next);
      routeFlows(next, undefined, back);
    }
  }
  return next;
}

/** A boundary's margin round the symbols, labels and gates it holds (issue #110). */
export const BOUNDARY_MARGIN = 28;
/** Room for a boundary's title, above its margin. */
const BOUNDARY_TITLE = 20;
/** Clear space between a boundary and a symbol (with its label) outside it. */
const BOUNDARY_CLEAR = 24;
/** Clear space between a boundary and a heat sink below it. */
const SINK_CLEAR = 56;
/** Least space between a raised source's symbol and the boundary's left edge. */
const SOURCE_GAP = 12;

/** The label the canvas draws under a visible symbol or packed group. */
function labelOf(m: StudioModel, key: string): string {
  const [kind, id] = splitKey(key);
  if (kind === 'group') return groupsOf(m).find((g) => g.id === id)?.label ?? id;
  const n = m.nodes.find((x) => x.id === id);
  return n?.visual.label ?? id;
}

/** Left, top, right and bottom of what the canvas draws for an item, label included. */
function drawnExtent(m: StudioModel, key: string, s: Shape) {
  const b = labelledBox(s, labelOf(m, key));
  const { x, y } = s.visual;
  return { l: x - b.w, t: y - b.up, r: x + b.w, b: y + b.down };
}

/**
 * The rectangle round the items a boundary holds (issue #110): their symbols
 * with labels and readings, the work gates and interaction chevrons on flows
 * between them, an even margin all round and room for the title at the top.
 */
function fitBoundary(
  m: StudioModel,
  keys: readonly string[]
): { x: number; y: number; w: number; h: number } {
  const shapes = visibleShapes(m);
  const held = new Set(keys);
  const parts = keys.map((k) => drawnExtent(m, k, shapes.get(k)!));
  const view = diagramView(m);
  for (const e of view.edges) {
    if (e.visual?.process || !e.params.control_node || e.origin === e.target) continue;
    const ko = ownerKey(m, e.origin);
    const kt = ownerKey(m, e.target);
    // A gate on a flow in from outside sits on the edge, where the flow crosses it.
    if (!held.has(kt) || !held.has(ko)) continue;
    const o = shapes.get(ko);
    const t = shapes.get(kt);
    if (!o || !t) continue;
    const g = pointAt(edgeCurve(e, o, t, laneOf(m, e)), 0.5);
    parts.push({ l: g.x - 15, t: g.y - 15, r: g.x + 15, b: g.y + 15 });
  }
  for (const p of processesOf(m)) {
    if (!p.target || !m.nodes.some((n) => n.id === p.target)) continue;
    if (!held.has(ownerKey(m, p.target))) continue;
    if (p.input && m.nodes.some((n) => n.id === p.input) && !held.has(ownerKey(m, p.input)))
      continue;
    parts.push({ l: p.x - 28, t: p.y - 28, r: p.x + 28, b: p.y + (p.label ? 38 : 28) });
  }
  const l = Math.floor(Math.min(...parts.map((q) => q.l)) - BOUNDARY_MARGIN);
  const t = Math.floor(Math.min(...parts.map((q) => q.t)) - BOUNDARY_MARGIN - BOUNDARY_TITLE);
  const r = Math.ceil(Math.max(...parts.map((q) => q.r)) + BOUNDARY_MARGIN);
  const b = Math.ceil(Math.max(...parts.map((q) => q.b)) + BOUNDARY_MARGIN);
  return { x: l, y: t, w: r - l, h: b - t };
}

/**
 * Move each symbol a boundary does not hold out from under it (issues #110,
 * #114). A heat sink goes out below, with room for the flows into it to meet.
 * The first source feeding the system goes above it and to its left, as Odum
 * draws one, with the flow's gate on the boundary's edge; any other source
 * out past its side. Anything else goes the shorter way, or joins the
 * boundary when tidying put it in the middle of it. True when something
 * moved or joined.
 */
function clearBoundaries(m: StudioModel, holds: string[][]): boolean {
  let moved = false;
  const go = (k: string, from: Point, to: Point) => {
    if (Math.abs(to.x - from.x) < 1.5 && Math.abs(to.y - from.y) < 1.5) return;
    moveItem(m, k, to);
    moved = true;
  };
  m._diagram.boundaries.forEach((bd, i) => {
    const keys = holds[i];
    if (!keys?.length) return;
    const held = new Set(keys);
    const shapes = visibleShapes(m);
    const raised = raisedSource(m, held, shapes);
    if (raised) {
      const s = shapes.get(raised)!;
      go(raised, s.visual, aboveLeft(m, bd, raised, s));
    }
    const cx = bd.x + bd.w / 2;
    const cy = bd.y + bd.h / 2;
    // What the system pays or sends out to and gets nothing back from: a
    // payee (Odum's *Money*: money paid out is revenue for another system).
    const paidOut = new Set<string>();
    const sends = new Set<string>();
    for (const e of m.edges) {
      const ko = ownerKey(m, e.origin);
      const kt = ownerKey(m, e.target);
      if (ko === kt) continue;
      sends.add(ko);
      if (held.has(ko) && !held.has(kt)) paidOut.add(kt);
    }
    for (const k of sends) paidOut.delete(k);
    // An outermost frame that holds nothing of the system and only takes
    // what it pays out moves past the right edge as one block.
    const asBlock = new Set<string>();
    for (const g of diagramView(m).frames) {
      if (g.parent && groupsOf(m).some((p) => p.id === g.parent)) continue;
      const ids = new Set(nodesIn(m, g.id));
      const own = new Set([...ids].map((id) => ownerKey(m, id)));
      if ([...own].some((k) => held.has(k))) continue;
      const fed = m.edges.some((e) => ids.has(e.target) && held.has(ownerKey(m, e.origin)));
      const out = m.edges.some((e) => ids.has(e.origin) && !ids.has(e.target));
      const into = m.edges.some(
        (e) => ids.has(e.target) && !ids.has(e.origin) && !held.has(ownerKey(m, e.origin))
      );
      if (!fed || out || into) continue;
      const r = frameRect(m, g.id);
      if (!r) continue;
      const dx = bd.x + bd.w - (r.x - BOUNDARY_CLEAR);
      for (const k of own) asBlock.add(k);
      if (dx <= 0.5) continue;
      for (const n of m.nodes)
        if (ids.has(n.id)) n.visual = { ...n.visual, x: Math.round(n.visual.x + dx) };
      moved = true;
    }
    for (const [k, s] of shapes) {
      if (asBlock.has(k)) continue;
      if (k === raised || held.has(k) || holds.some((ks) => ks.includes(k) && ks !== keys))
        continue;
      const e = drawnExtent(m, k, s);
      const left = e.r + BOUNDARY_CLEAR - bd.x;
      const right = bd.x + bd.w - (e.l - BOUNDARY_CLEAR);
      const sink = s.type === 'sink';
      const up = e.b + BOUNDARY_CLEAR - bd.y;
      const down = bd.y + bd.h - (e.t - (sink ? SINK_CLEAR : BOUNDARY_CLEAR));
      const { x, y } = s.visual;
      if (paidOut.has(k) && s.type !== 'sink') {
        // Only paid into, from inside: another system's takings, out past the
        // right edge, where Odum draws what a system pays or sends out.
        if (right > 0.5) go(k, s.visual, { x: x + right, y });
        continue;
      }
      if (left <= 0.5 || right <= 0.5 || up <= 0.5 || down <= 0.5) continue;
      if (sink) {
        go(k, s.visual, { x, y: y + down });
        continue;
      }
      if (s.type !== 'source' && x > bd.x && x < bd.x + bd.w && y > bd.y && y < bd.y + bd.h) {
        // Tidied into the middle of it: it is part of the system now.
        keys.push(k);
        moved = true;
        continue;
      }
      const dx = x < cx ? -left : right;
      const dy = y < cy ? -up : down;
      const sideways = s.type === 'source' || Math.abs(dx) <= Math.abs(dy);
      go(k, s.visual, sideways ? { x: x + dx, y } : { x, y: y + dy });
    }
  });
  return moved;
}

/** The topmost source with a flow into what a boundary holds, then the leftmost. */
function raisedSource(
  m: StudioModel,
  held: Set<string>,
  shapes: Map<string, Shape>
): string | undefined {
  const feeding = new Set<string>();
  for (const e of diagramView(m).edges) {
    const ko = ownerKey(m, e.origin);
    if (shapes.get(ko)?.type === 'source' && held.has(ownerKey(m, e.target))) feeding.add(ko);
  }
  return [...feeding].sort((a, b) => {
    const p = shapes.get(a)!.visual;
    const q = shapes.get(b)!.visual;
    return p.y - q.y || p.x - q.x;
  })[0];
}

/**
 * Where a source sits above a boundary and to its left (issue #114): its
 * label clear above the top edge and its symbol just left of the left edge,
 * so the flow comes down and in across that edge, its gate on it.
 */
function aboveLeft(m: StudioModel, bd: { x: number; y: number }, key: string, s: Shape): Point {
  const b = labelledBox(s, labelOf(m, key));
  return { x: bd.x - boxOf(s).w - SOURCE_GAP, y: bd.y - BOUNDARY_CLEAR - b.down };
}

/** Each interaction's chevron between its main input and its product (ADR 0018). */
function placeChevrons(m: StudioModel, scope?: Set<string>): void {
  const shapes = visibleShapes(m);
  const centre = (id: string | undefined) => {
    if (!id || !m.nodes.some((n) => n.id === id)) return undefined;
    const k = ownerKey(m, id);
    return scope && !scope.has(k) ? undefined : shapes.get(k)?.visual;
  };
  for (const p of processesOf(m)) {
    const a = centre(p.input);
    const b = centre(p.target);
    let to: Point | undefined;
    if (a && b) to = { x: (a.x + b.x) / 2, y: b.y };
    else if (a) to = { x: a.x + RANK_GAP / 2, y: a.y };
    else if (b) to = { x: b.x - RANK_GAP / 2, y: b.y };
    if (to) {
      p.x = Math.round(to.x);
      p.y = Math.round(to.y);
    }
  }
}

/** Which of the parallel flows from the same origin to the same target this is, as the canvas counts. */
function laneOf(m: StudioModel, e: ModelEdge): number {
  let lane = 0;
  for (const x of m.edges) {
    if (x === e) return lane;
    if (x.origin === e.origin && x.target === e.target) lane++;
  }
  return 0;
}

/** The symbols (by key) a curve passes through, its own ends aside. */
function hits(curve: Curve, shapes: Map<string, Shape>, ends: Set<string>): string[] {
  const out: string[] = [];
  for (const [k, s] of shapes) {
    if (ends.has(k)) continue;
    const b = boxOf(s);
    for (let t = 0.04; t < 0.97; t += 0.04) {
      const p = pointAt(curve, t);
      if (Math.abs(p.x - s.visual.x) < b.w + 2 && Math.abs(p.y - s.visual.y) < b.h + 2) {
        out.push(k);
        break;
      }
    }
  }
  return out;
}

/**
 * Reset each flow's bends: forward flows take the default bow, or the least
 * bow either side that clears every symbol; feedback runs back over the top.
 */
function routeFlows(m: StudioModel, scope: Set<string> | undefined, back: Set<string>): void {
  const view = diagramView(m);
  const shapes = visibleShapes(m);
  // Feedback runs over what lies between its ends, not over the whole diagram:
  // a source set high to the left (issue #114) does not lift every loop.
  const topOver = (x1: number, x2: number) => {
    const lo = Math.min(x1, x2);
    const hi = Math.max(x1, x2);
    const tops = [...shapes.values()]
      .filter((s) => s.visual.x + boxOf(s).w >= lo && s.visual.x - boxOf(s).w <= hi)
      .map((s) => s.visual.y - boxOf(s).h);
    return Math.min(...tops) - FEEDBACK_RISE;
  };
  for (const e of view.edges) {
    if (e.visual?.process) continue;
    const ko = `node:${e.origin}`;
    const kt = `node:${e.target}`;
    if (scope && !scope.has(ko) && !scope.has(kt)) continue;
    const o = shapes.get(ko);
    const t = shapes.get(kt);
    if (!o || !t) continue;
    if (e.visual) {
      delete e.visual.ctrl1;
      delete e.visual.ctrl2;
      if (Object.keys(e.visual).length === 0) delete e.visual;
    }
    if (e.origin === e.target || isMoneySide(m, e)) continue;
    const lane = laneOf(m, e);
    const ends = new Set([ko, kt]);
    const a = o.visual;
    const b = t.visual;
    const runsBack = back.has(e.id) || b.x < a.x - 10;
    if (runsBack && t.type !== 'sink') {
      // Up, back along the top, and down: wider until it clears what is under the arc.
      const top = topOver(a.x, b.x);
      let best: { c1: Point; c2: Point; n: number } | undefined;
      for (let k = 0; k <= 6 && best?.n !== 0; k++) {
        const c1 = { x: k * DETOUR_STEP, y: top - a.y - k * 20 };
        const c2 = { x: -k * DETOUR_STEP, y: top - b.y - k * 20 };
        const n = hits(curveWith(e, o, t, lane, c1, c2), shapes, ends).length;
        if (!best || n < best.n) best = { c1, c2, n };
      }
      setBends(e, best!.c1, best!.c2);
      continue;
    }
    // A transaction's pair is drawn together (FR-TRX-001): keep its default bow when clear.
    const paired = !!transactionOf(m, e);
    const odum = odumBends(o, t, lane, labelHalfWidth(labelOf(m, ko)));
    const g1 = paired ? undefined : odum.c1;
    const g2 = paired ? undefined : odum.c2;
    const first = g1 && g2 ? curveWith(e, o, t, lane, g1, g2) : edgeCurve(e, o, t, lane);
    if (hits(first, shapes, ends).length === 0) {
      if (g1 && g2) setBends(e, g1, g2);
      continue;
    }
    // Bow further out, either side, until it clears.
    const base = edgeCurve(e, o, t, lane);
    const h1 = g1 ?? { x: base.c1.x - a.x, y: base.c1.y - a.y };
    const h2 = g2 ?? { x: base.c2.x - b.x, y: base.c2.y - b.y };
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    const nx = Math.sin(ang);
    const ny = -Math.cos(ang);
    let best: { c1: Point; c2: Point; n: number } | undefined;
    for (let k = 1; k <= 6; k++) {
      for (const side of [1, -1]) {
        const d = side * k * DETOUR_STEP;
        const c1 = { x: h1.x + nx * d, y: h1.y + ny * d };
        const c2 = { x: h2.x + nx * d, y: h2.y + ny * d };
        const n = hits(curveWith(e, o, t, lane, c1, c2), shapes, ends).length;
        if (!best || n < best.n) best = { c1, c2, n };
        if (n === 0) break;
      }
      if (best?.n === 0) break;
    }
    if (best) setBends(e, best.c1, best.c2);
  }
}

/** Least length of a flow's handle, so it leaves and arrives cleanly. */
const MIN_HANDLE = 30;

/**
 * A forward flow's bends as Odum draws them (issue #110): out of a symbol and
 * into the next along the way the flow runs, so flows between ranks leave and
 * arrive level and curve smoothly between rows; a flow into a heat sink comes
 * down into it from straight above, out of its symbol's bottom corner when
 * the sink is below and to one side (clear of the label under the symbol),
 * so flows meeting at a sink converge smoothly. Handles are
 * nearly half the clear run, for gentle curves rather than kinks. Offsets from
 * each end's centre, as `edgeCurve` reads them.
 */
export function odumBends(o: Shape, t: Shape, lane = 0, labelHalf = 0): { c1: Point; c2: Point } {
  const a = o.visual;
  const b = t.visual;
  const bo = boxOf(o);
  const bt = boxOf(t);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const sx = Math.sign(dx) || 1;
  const sy = Math.sign(dy) || 1;
  const clearX = Math.abs(dx) - bo.w - bt.w;
  const clearY = Math.abs(dy) - bo.h - bt.h;
  let c1: Point;
  let c2: Point;
  if (t.type === 'sink') {
    const drop = b.y - bt.h - (a.y + bo.h);
    // Never longer than the drop, or the curve would loop below the sink's top.
    const down = Math.min(drop * 0.9, Math.max(MIN_HANDLE, drop * 0.5, Math.abs(dx) * 0.35));
    // Down from its bottom corner, clear of its label, when the sink is off to one side.
    const corner = anchor(o, { x: a.x + sx * 100, y: a.y + 100 });
    // The label's capitals start about 9 below the box (baseline at 18, 12px text).
    const labelTop = a.y + bo.h + 9;
    const clears = Math.abs(corner.x - a.x) + (labelTop - corner.y) >= labelHalf;
    if (drop >= MIN_HANDLE && Math.abs(dx) < bo.w / 2) {
      c1 = { x: 0, y: down };
      c2 = { x: 0, y: -down };
    } else if (drop >= MIN_HANDLE && clears) {
      c1 = { x: sx * down * 0.75, y: down * 0.75 };
      c2 = { x: 0, y: -down };
    } else {
      // Beside its symbol, or its label in the way: out sideways, round and down into it.
      c1 = { x: sx * Math.max(MIN_HANDLE, (Math.abs(dx) - bo.w) * 0.55), y: 0 };
      c2 = { x: 0, y: -Math.max(MIN_HANDLE, Math.min(down, Math.abs(dy) * 0.55)) };
    }
  } else if (clearX >= clearY) {
    const run = Math.max(MIN_HANDLE, clearX * 0.45);
    c1 = { x: sx * run, y: 0 };
    c2 = { x: -sx * run, y: 0 };
  } else if (clearX > 0) {
    // Well above or below and a little to the side, as a source set above the
    // system (issue #114): down (or up) out of it, round, and level into the next.
    const chord = Math.hypot(dx, dy);
    c1 = { x: 0, y: sy * Math.max(MIN_HANDLE, clearY * 0.55) };
    c2 = { x: -sx * Math.max(MIN_HANDLE, clearX * 0.55, chord * 0.25), y: 0 };
  } else {
    const run = Math.max(MIN_HANDLE, clearY * 0.45);
    c1 = { x: 0, y: sy * run };
    c2 = { x: 0, y: -sy * run };
  }
  if (lane > 0) {
    // Parallel flows bow apart, LANE_GAP at their middles, as edgeCurve does.
    const out = (lane * LANE_GAP * 4) / 3;
    const ang = Math.atan2(dy, dx);
    const n = { x: Math.sin(ang) * out, y: -Math.cos(ang) * out };
    c1 = { x: c1.x + n.x, y: c1.y + n.y };
    c2 = { x: c2.x + n.x, y: c2.y + n.y };
  }
  return { c1, c2 };
}

function curveWith(e: ModelEdge, o: Shape, t: Shape, lane: number, c1: Point, c2: Point): Curve {
  return edgeCurve({ ...e, visual: { ...e.visual, ctrl1: c1, ctrl2: c2 } }, o, t, lane);
}

function setBends(e: ModelEdge, c1: Point, c2: Point): void {
  const r = (p: Point) => ({ x: Math.round(p.x), y: Math.round(p.y) });
  e.visual = { ...e.visual, ctrl1: r(c1), ctrl2: r(c2) };
}

/**
 * Place symbols added around fixed ones (issue #31): each just right of what
 * feeds it, left of what it feeds, a heat sink under its parent; then clear
 * of everything. Symbols with nothing placed to go by are tidied among
 * themselves; one with no flows stays put. Returns `m` itself when nothing moved.
 */
export function placeAdded(m: StudioModel, ids: readonly string[]): StudioModel {
  // Only a symbol with a flow has a rank; one on its own stays where it was put.
  const fresh = new Set(
    ids.filter(
      (id) =>
        m.nodes.some((n) => n.id === id) &&
        m.edges.some((e) => e.origin !== e.target && (e.origin === id || e.target === id))
    )
  );
  if (fresh.size === 0) return m;
  const shapes = visibleShapes(m);
  const fixedKeys = [...shapes.keys()].filter(
    (k) => !fresh.has(splitKey(k)[1]) || k.startsWith('group:')
  );
  if (fixedKeys.length === 0) {
    const tidied = tidyLayout(m);
    return same(m, tidied) ? m : tidied;
  }
  const next = cloneModel(m);
  const pos = (id: string) => next.nodes.find((n) => n.id === id)!.visual;
  const placed = new Set(next.nodes.filter((n) => !fresh.has(n.id)).map((n) => n.id));
  const forward = next.edges.filter((e) => e.origin !== e.target && !isMoneySide(next, e));
  let pending = [...fresh];
  for (let pass = 0; pass < fresh.size && pending.length; pass++) {
    const left: string[] = [];
    for (const id of pending) {
      const n = next.nodes.find((x) => x.id === id)!;
      const preds = forward
        .filter((e) => e.target === id && placed.has(e.origin))
        .map((e) => pos(e.origin));
      const succs = forward
        .filter((e) => e.origin === id && placed.has(e.target))
        .map((e) => pos(e.target));
      const mean = (ps: Point[], k: 'x' | 'y') => ps.reduce((s, p) => s + p[k], 0) / ps.length;
      let to: Point | undefined;
      if (n.type === 'sink' && preds.length)
        to = { x: mean(preds, 'x'), y: Math.max(...preds.map((p) => p.y)) + SINK_DROP };
      else if (preds.length && n.type !== 'source')
        to = { x: Math.max(...preds.map((p) => p.x)) + RANK_GAP, y: mean(preds, 'y') };
      else if (succs.length)
        to = { x: Math.min(...succs.map((p) => p.x)) - RANK_GAP, y: mean(succs, 'y') };
      if (!to) {
        left.push(id);
        continue;
      }
      n.visual = { ...n.visual, x: Math.round(to.x), y: Math.round(to.y) };
      placed.add(id);
    }
    if (left.length === pending.length) break;
    pending = left;
  }
  let out = next;
  if (pending.length > 1) out = tidyLayout(out, { ids: pending });
  // Clear of everything, moving only what was added.
  const s = visibleShapes(out);
  const keys = [...s.keys()];
  const cleared = removeOverlaps(
    keys.map((k) => ({
      ...itemOf(k, s.get(k)!),
      fixed: !fresh.has(splitKey(k)[1]) || k.startsWith('group:'),
    }))
  );
  keys.forEach((k, i) => {
    if (fresh.has(splitKey(k)[1]) && k.startsWith('node:')) moveItem(out, k, cleared[i]!);
  });
  const scope = new Set([...fresh].map((id) => `node:${id}`));
  placeChevrons(out, scope);
  routeFlows(out, scope, new Set());
  return same(m, out) ? m : out;
}

function same(a: StudioModel, b: StudioModel): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Put one symbol beside another: left of, right of, above or below it, clear of the rest. */
export function placeBeside(
  m: StudioModel,
  id: string,
  beside: string,
  side: 'left' | 'right' | 'above' | 'below'
): StudioModel {
  const next = cloneModel(m);
  const n = next.nodes.find((x) => x.id === id);
  const ref = shapeOfNode(next, beside);
  if (!n || !ref || id === beside) return m;
  const d = {
    left: [-RANK_GAP, 0],
    right: [RANK_GAP, 0],
    above: [0, -SINK_DROP],
    below: [0, SINK_DROP],
  }[side];
  n.visual = { ...n.visual, x: ref.visual.x + d[0]!, y: ref.visual.y + d[1]! };
  const s = visibleShapes(next);
  const keys = [...s.keys()];
  const k = `node:${id}`;
  if (!s.has(k)) return next;
  const cleared = removeOverlaps(keys.map((x) => ({ ...itemOf(x, s.get(x)!), fixed: x !== k })));
  moveItem(next, k, cleared[keys.indexOf(k)]!);
  routeFlows(next, new Set([k]), new Set());
  return next;
}

/**
 * Layout checks (issue #31), all info: symbols on top of each other, flows
 * through symbols, a heat sink above what drains into it, and money running
 * the same way as what it pays for.
 */
export function layoutIssues(m: StudioModel): Issue[] {
  const issues: Issue[] = [];
  const shapes = visibleShapes(m);
  const keys = [...shapes.keys()];
  const label = (k: string) => {
    const [kind, id] = splitKey(k);
    if (kind === 'group') return groupsOf(m).find((g) => g.id === id)?.label ?? id;
    return m.nodes.find((n) => n.id === id)?.visual.label ?? id;
  };
  const ref = (k: string): Pick<Issue, 'ref'> => {
    const [kind, id] = splitKey(k);
    return kind === 'node' ? { ref: { kind, id } } : {};
  };
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      const a = shapes.get(keys[i]!)!;
      const b = shapes.get(keys[j]!)!;
      const ba = boxOf(a);
      const bb = boxOf(b);
      if (
        Math.abs(a.visual.x - b.visual.x) < ba.w + bb.w &&
        Math.abs(a.visual.y - b.visual.y) < ba.h + bb.h
      )
        issues.push({
          severity: 'info',
          code: 'layout-overlap',
          message: `“${label(keys[i]!)}” and “${label(keys[j]!)}” overlap. Tidy the diagram to space them out.`,
          ...ref(keys[i]!),
        });
    }
  }
  const view = diagramView(m);
  for (const e of view.edges) {
    if (e.visual?.process || e.origin === e.target || isMoneySide(m, e)) continue;
    const o = shapes.get(`node:${e.origin}`);
    const t = shapes.get(`node:${e.target}`);
    if (!o || !t) continue;
    const through = hits(
      edgeCurve(e, o, t, laneOf(m, e)),
      shapes,
      new Set([`node:${e.origin}`, `node:${e.target}`])
    );
    if (through.length)
      issues.push({
        severity: 'info',
        code: 'layout-through',
        message: `Flow “${e.id}” passes through “${label(through[0]!)}”. Tidy the diagram, or bend the flow.`,
        ref: { kind: 'edge', id: e.id },
      });
    if (t.type === 'sink' && o.type !== 'sink' && t.visual.y < o.visual.y)
      issues.push({
        severity: 'info',
        code: 'layout-sink',
        message: `Heat sink “${label(`node:${e.target}`)}” is above “${label(`node:${e.origin}`)}”; Odum draws heat sinks below.`,
        ref: { kind: 'node', id: e.target },
      });
  }
  const seen = new Set<string>();
  for (const e of m.edges) {
    const t = transactionOf(m, e);
    if (!t?.money || !t.goods || seen.has(t.money.id)) continue;
    seen.add(t.money.id);
    const chord = (x: ModelEdge) => {
      const a = shapeOfNode(m, x.origin)?.visual;
      const b = shapeOfNode(m, x.target)?.visual;
      return a && b ? { x: b.x - a.x, y: b.y - a.y } : undefined;
    };
    const g = chord(t.goods);
    const p = chord(t.money);
    if (g && p && g.x * p.x + g.y * p.y > 0)
      issues.push({
        severity: 'info',
        code: 'layout-money',
        message: `Money flow “${t.money.id}” runs the same way as “${t.goods.id}”, which it pays for; money runs against the goods.`,
        ref: { kind: 'edge', id: t.money.id },
      });
  }
  return issues;
}

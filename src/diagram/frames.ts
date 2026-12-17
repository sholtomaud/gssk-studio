/**
 * Where an unpacked zoom group's frame is drawn (FR-GRP-001): round everything
 * it shows, labels and readings included, with an even margin, room for its
 * title, and nested frames inside it. The canvas draws this rectangle and tidy
 * lays frames out by it, so the two always agree.
 */
import { childGroups, diagramView, findGroup, groupCentre, nodesIn } from '../model/groups.ts';
import type { StudioModel } from '../model/types.ts';
import { labelledBox } from './geometry.ts';

/** Clear space between a frame and what it shows. */
export const FRAME_MARGIN = 14;
/** Room for a frame's title and pack button, above its margin. */
export const FRAME_TITLE = 22;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A frame's rectangle, or undefined when it shows nothing. */
export function frameRect(m: StudioModel, groupId: string): Rect | undefined {
  const view = diagramView(m);
  return rectOf(m, groupId, view.nodes, new Set(view.packed.map((g) => g.id)), new Set());
}

function rectOf(
  m: StudioModel,
  groupId: string,
  shown: Set<string>,
  packed: Set<string>,
  seen: Set<string>
): Rect | undefined {
  const g = findGroup(m, groupId);
  if (!g || seen.has(groupId)) return undefined;
  seen.add(groupId);
  const parts: { l: number; t: number; r: number; b: number }[] = [];
  for (const id of g.nodes) {
    if (!shown.has(id)) continue;
    const n = m.nodes.find((x) => x.id === id);
    if (!n) continue;
    const b = labelledBox({ type: n.type, visual: n.visual }, n.visual.label ?? n.id);
    const { x, y } = n.visual;
    parts.push({ l: x - b.w, t: y - b.up, r: x + b.w, b: y + b.down });
  }
  for (const c of childGroups(m, groupId)) {
    if (packed.has(c.id)) {
      if (nodesIn(m, c.id).length === 0) continue;
      const visual = groupCentre(m, c.id);
      const b = labelledBox({ type: 'group', visual }, c.label);
      parts.push({
        l: visual.x - b.w,
        t: visual.y - b.up,
        r: visual.x + b.w,
        b: visual.y + b.down,
      });
      continue;
    }
    const r = rectOf(m, c.id, shown, packed, seen);
    if (r) parts.push({ l: r.x, t: r.y, r: r.x + r.w, b: r.y + r.h });
  }
  if (parts.length === 0) return undefined;
  const l = Math.min(...parts.map((p) => p.l)) - FRAME_MARGIN;
  const t = Math.min(...parts.map((p) => p.t)) - FRAME_MARGIN - FRAME_TITLE;
  const r = Math.max(...parts.map((p) => p.r)) + FRAME_MARGIN;
  const b = Math.max(...parts.map((p) => p.b)) + FRAME_MARGIN;
  return { x: l, y: t, w: r - l, h: b - t };
}

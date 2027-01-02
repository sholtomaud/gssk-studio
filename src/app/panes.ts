/**
 * The studio's panel layout (FR-EDIT-016, issue #27): which of the four panels around the
 * canvas are open, which are pinned, and how big each is. DOM-free so it is
 * unit-testable; `studio-page` renders it and keeps it in this browser.
 *
 * - Closed: not shown at all; reopened from the toolbar's Panels menu.
 * - Open and pinned: takes its share of the window, as before.
 * - Open and unpinned: collapses to a thin edge tab; the panel opens over the
 *   canvas from the tab, and closes again when the canvas is used.
 */

export const PANE_IDS = ['palette', 'results', 'inspector', 'assistant'] as const;
export type PaneId = (typeof PANE_IDS)[number];

export interface PaneState {
  open: boolean;
  pinned: boolean;
  /** Width in CSS pixels; height for the results panel. */
  size: number;
}

export interface Layout {
  panes: Record<PaneId, PaneState>;
  /** The panels that were open before Focus canvas hid them, to bring back. */
  restore: PaneId[];
}

export interface PaneInfo {
  label: string;
  /** Which edge of the canvas the panel sits on. */
  side: 'left' | 'right' | 'bottom';
  min: number;
  max: number;
  initial: PaneState;
}

export const PANES: Record<PaneId, PaneInfo> = {
  palette: {
    label: 'Symbols',
    side: 'left',
    min: 96,
    max: 360,
    initial: { open: true, pinned: true, size: 148 },
  },
  results: {
    label: 'Results',
    side: 'bottom',
    min: 120,
    max: 1200,
    initial: { open: true, pinned: true, size: 300 },
  },
  inspector: {
    label: 'Inspector',
    side: 'right',
    min: 220,
    max: 640,
    initial: { open: true, pinned: true, size: 300 },
  },
  // Off until asked for: opening it sends nothing; the assistant has its own switch (ADR 0016).
  assistant: {
    label: 'Assistant',
    side: 'right',
    min: 260,
    max: 720,
    initial: { open: false, pinned: true, size: 340 },
  },
};

export function defaultLayout(): Layout {
  const panes = {} as Record<PaneId, PaneState>;
  for (const id of PANE_IDS) panes[id] = { ...PANES[id].initial };
  return { panes, restore: [] };
}

/** In Write, nothing takes the paper's room until it is asked for (issue #179). */
export function writeLayout(): Layout {
  const out = defaultLayout();
  for (const id of PANE_IDS) out.panes[id].open = false;
  return out;
}

export function clampSize(id: PaneId, size: number): number {
  const { min, max } = PANES[id];
  if (!Number.isFinite(size)) return PANES[id].initial.size;
  return Math.round(Math.max(min, Math.min(max, size)));
}

/**
 * A layout from what was stored, keeping only what makes sense: unknown
 * panels and fields are dropped, sizes are clamped, the rest is as `out`.
 * `legacyResultsH` is the results height kept before panels had a layout.
 */
export function parseLayout(
  text: string | null,
  legacyResultsH?: number,
  out: Layout = defaultLayout()
): Layout {
  if (legacyResultsH && legacyResultsH > 0)
    out.panes.results.size = clampSize('results', legacyResultsH);
  if (!text) return out;
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return out;
  }
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as { panes?: unknown; restore?: unknown };
  const panes = (r.panes && typeof r.panes === 'object' ? r.panes : {}) as Record<string, unknown>;
  for (const id of PANE_IDS) {
    const p = panes[id];
    if (!p || typeof p !== 'object') continue;
    const s = p as Partial<Record<keyof PaneState, unknown>>;
    const cur = out.panes[id];
    if (typeof s.open === 'boolean') cur.open = s.open;
    if (typeof s.pinned === 'boolean') cur.pinned = s.pinned;
    if (typeof s.size === 'number') cur.size = clampSize(id, s.size);
  }
  if (Array.isArray(r.restore))
    out.restore = PANE_IDS.filter((id) => (r.restore as unknown[]).includes(id));
  return out;
}

export function serialiseLayout(l: Layout): string {
  return JSON.stringify(l);
}

function withPane(l: Layout, id: PaneId, change: Partial<PaneState>): Layout {
  return { ...l, panes: { ...l.panes, [id]: { ...l.panes[id], ...change } } };
}

export function setOpen(l: Layout, id: PaneId, open: boolean): Layout {
  if (l.panes[id].open === open) return l;
  // Opening a panel by hand ends Focus canvas: nothing is waiting to come back.
  return { ...withPane(l, id, { open }), restore: open ? [] : l.restore };
}

export function setPinned(l: Layout, id: PaneId, pinned: boolean): Layout {
  return l.panes[id].pinned === pinned ? l : withPane(l, id, { pinned });
}

export function setSize(l: Layout, id: PaneId, size: number): Layout {
  const s = clampSize(id, size);
  return l.panes[id].size === s ? l : withPane(l, id, { size: s });
}

export function openPanes(l: Layout): PaneId[] {
  return PANE_IDS.filter((id) => l.panes[id].open);
}

/**
 * Focus canvas: with any panel open, hide them all and remember which; with
 * none open, bring back the ones it hid (or the default set).
 */
export function toggleFocus(l: Layout): Layout {
  const open = openPanes(l);
  let out: Layout = { ...l, panes: { ...l.panes } };
  if (open.length) {
    for (const id of open) out = withPane(out, id, { open: false });
    return { ...out, restore: open };
  }
  const back = l.restore.length ? l.restore : PANE_IDS.filter((id) => PANES[id].initial.open);
  for (const id of back) out = withPane(out, id, { open: true });
  return { ...out, restore: [] };
}

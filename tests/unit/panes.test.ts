import { describe, expect, it } from 'vitest';
import {
  PANES,
  defaultLayout,
  openPanes,
  parseLayout,
  writeLayout,
  serialiseLayout,
  setOpen,
  setPinned,
  setSize,
  toggleFocus,
} from '../../src/app/panes.ts';

describe('studio panel layout (FR-EDIT-016)', () => {
  it('starts with every panel pinned open except the assistant', () => {
    const l = defaultLayout();
    expect(openPanes(l)).toEqual(['palette', 'results', 'inspector']);
    expect(Object.values(l.panes).every((p) => p.pinned)).toBe(true);
  });

  it('round-trips through storage', () => {
    let l = setSize(
      setPinned(setOpen(defaultLayout(), 'palette', false), 'inspector', false),
      'results',
      420
    );
    l = parseLayout(serialiseLayout(l));
    expect(l.panes.palette.open).toBe(false);
    expect(l.panes.inspector.pinned).toBe(false);
    expect(l.panes.results.size).toBe(420);
  });

  it('keeps only what makes sense from storage', () => {
    expect(parseLayout('not json')).toEqual(defaultLayout());
    expect(parseLayout(null)).toEqual(defaultLayout());
    const l = parseLayout(
      JSON.stringify({
        panes: { palette: { open: 'yes', size: 99999 }, mystery: { open: true } },
        restore: ['results', 'nope'],
      })
    );
    expect(l.panes.palette.open).toBe(true);
    expect(l.panes.palette.size).toBe(PANES.palette.max);
    expect(l.panes).not.toHaveProperty('mystery');
    expect(l.restore).toEqual(['results']);
  });

  it('carries over the results height kept before panels had a layout', () => {
    expect(parseLayout(null, 360).panes.results.size).toBe(360);
    expect(
      parseLayout(serialiseLayout(setSize(defaultLayout(), 'results', 200)), 360).panes.results.size
    ).toBe(200);
  });

  it('clamps sizes to each panel’s limits', () => {
    expect(setSize(defaultLayout(), 'inspector', 10).panes.inspector.size).toBe(
      PANES.inspector.min
    );
    expect(setSize(defaultLayout(), 'inspector', NaN).panes.inspector.size).toBe(300);
  });

  it('Focus canvas hides every panel and brings the same ones back', () => {
    const start = setOpen(setOpen(defaultLayout(), 'assistant', true), 'palette', false);
    const hidden = toggleFocus(start);
    expect(openPanes(hidden)).toEqual([]);
    const back = toggleFocus(hidden);
    expect(openPanes(back)).toEqual(openPanes(start));
    expect(back.restore).toEqual([]);
  });

  it('with nothing to bring back, Focus canvas opens the default panels', () => {
    let l = defaultLayout();
    for (const id of openPanes(l)) l = setOpen(l, id, false);
    expect(openPanes(toggleFocus(l))).toEqual(openPanes(defaultLayout()));
  });

  it('opening a panel by hand ends Focus canvas', () => {
    const hidden = toggleFocus(defaultLayout());
    const l = setOpen(hidden, 'results', true);
    expect(l.restore).toEqual([]);
    expect(openPanes(toggleFocus(l))).toEqual([]);
  });

  it('never mutates its input', () => {
    const l = defaultLayout();
    const copy = JSON.parse(serialiseLayout(l));
    setOpen(l, 'palette', false);
    setPinned(l, 'results', false);
    setSize(l, 'inspector', 400);
    toggleFocus(l);
    expect(JSON.parse(serialiseLayout(l))).toEqual(copy);
  });

  it('starts closed in Write, and remembers what is opened there (issue #179)', () => {
    expect(openPanes(writeLayout())).toEqual([]);
    expect(parseLayout(null, undefined, writeLayout())).toEqual(writeLayout());
    const open = setOpen(writeLayout(), 'results', true);
    expect(openPanes(parseLayout(serialiseLayout(open), undefined, writeLayout()))).toEqual([
      'results',
    ]);
  });
});

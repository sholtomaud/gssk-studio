/**
 * The diagram as a standalone picture (FR-IO-004): an SVG file, or a PNG
 * rendered from it. Colours, strokes and fonts come from the app's theme
 * through CSS variables, which a file opened elsewhere does not have, so the
 * computed paint of every element is written onto it.
 */
import { bounds, SIZE } from '../diagram/geometry.ts';
import type { Point, StudioModel } from '../model/types.ts';

const PAINT = [
  'color',
  'fill',
  'fill-opacity',
  // A storage's level fill is a gradient whose stops are coloured by CSS (issue #114).
  'stop-color',
  'stop-opacity',
  'stroke',
  'stroke-width',
  'stroke-dasharray',
  'stroke-linejoin',
  'stroke-linecap',
  'opacity',
  'paint-order',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'letter-spacing',
  'text-transform',
  'text-anchor',
] as const;

/** Editing chrome that has no place in a picture of the model. */
const CHROME =
  '.port, .halo, .handle, .handle-line, .wire, .marquee, .hit, .grab, .resize, .badge, .glow, .group-toggle, title';

/** Level and background colours, and what reads them: left out of a picture with no colour fill. */
const FILLS = '.level-fill, .source-fill, .switch-fill, .gauge, .gauge-bg';

/** Paint servers and the like: never drawn themselves, so a browser may compute them as hidden. */
const DEFINITIONS = 'defs, symbol, linearGradient, marker, pattern';

const NO_FILL_KEY = 'gssk-studio-image-no-fill';

/** Whether pictures of the diagram are drawn with empty symbols; remembered in this browser. */
export function imagesWithoutFill(): boolean {
  try {
    return localStorage.getItem(NO_FILL_KEY) === '1';
  } catch {
    return false;
  }
}

export function setImagesWithoutFill(on: boolean): void {
  try {
    localStorage.setItem(NO_FILL_KEY, on ? '1' : '0');
  } catch {
    // Not remembered.
  }
}

/** Empty every symbol of a picture: outlines, labels, flows and any goal the person set stay. */
function removeFills(copy: SVGSVGElement): void {
  for (const el of copy.querySelectorAll('.level-fill'))
    el.parentElement?.querySelector('linearGradient')?.remove();
  for (const el of copy.querySelectorAll(FILLS)) el.remove();
  for (const el of copy.querySelectorAll('.node')) {
    const goal = el.querySelector('.goal-line');
    // It reached across the gauge: end it at the symbol's side.
    if (goal) goal.setAttribute('x2', String(-Number(goal.getAttribute('x1'))));
    // "max 120" says what the fill reads against, so it goes with the fill.
    else el.querySelector('.scale-label')?.remove();
  }
}

/** The corners of everything drawn, measured off screen: the canvas itself may be hidden. */
function drawnCorners(copy: SVGSVGElement, world: SVGGraphicsElement): Point[] {
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none';
  host.append(copy);
  document.body.append(host);
  const b = world.getBBox();
  host.remove();
  // A label's halo and a line's width reach a little past the measured shapes.
  return b.width > 0 || b.height > 0
    ? [
        { x: b.x - 6, y: b.y - 6 },
        { x: b.x + b.width + 6, y: b.y + b.height + 6 },
      ]
    : [];
}

export function diagramSvg(
  canvas: SVGSVGElement,
  model: StudioModel,
  background: string,
  noFill = imagesWithoutFill()
): string {
  const copy = canvas.cloneNode(true) as SVGSVGElement;
  // Inline computed paint, walking the original and the copy in step.
  const from = [canvas, ...canvas.querySelectorAll('*')];
  const to = [copy, ...copy.querySelectorAll('*')];
  const hidden: Element[] = [];
  from.forEach((src, i) => {
    const dst = to[i];
    if (!(dst instanceof SVGElement) || src.closest('symbol')) return;
    const cs = getComputedStyle(src);
    // The style written below replaces the one that hides it, so leave it out.
    if (src !== canvas && cs.display === 'none' && !src.closest(DEFINITIONS)) hidden.push(dst);
    const style = PAINT.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';');
    dst.setAttribute('style', style);
  });
  for (const el of hidden) el.remove();
  for (const el of copy.querySelectorAll(CHROME)) el.remove();
  if (noFill) removeFills(copy);
  for (const el of copy.querySelectorAll('[class]')) el.removeAttribute('class');
  for (const el of copy.querySelectorAll('*')) {
    for (const a of [...el.attributes])
      if (a.name.startsWith('data-') || a.name.startsWith('aria-')) el.removeAttribute(a.name);
    el.removeAttribute('tabindex');
  }
  copy.querySelector('.bg')?.remove();
  for (const el of copy.querySelectorAll('rect')) {
    if (el.getAttribute('fill') === 'url(#grid)') el.remove();
  }
  const world = copy.querySelector<SVGGElement>(':scope > g');
  world?.removeAttribute('transform');

  const pts = [
    ...model.nodes.map((n) => ({ x: n.visual.x, y: n.visual.y })),
    ...model._diagram.boundaries.flatMap((b) => [
      { x: b.x, y: b.y },
      { x: b.x + b.w, y: b.y + b.h },
    ]),
  ];
  const symbols = bounds(pts, SIZE);
  const box = bounds([
    { x: symbols.x, y: symbols.y },
    { x: symbols.x + symbols.w, y: symbols.y + symbols.h },
    ...(world ? drawnCorners(copy, world) : []),
  ]);
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`);
  copy.setAttribute('width', String(Math.round(box.w)));
  copy.setAttribute('height', String(Math.round(box.h)));
  copy.removeAttribute('tabindex');
  copy.removeAttribute('role');
  copy.setAttribute('role', 'img');
  copy.setAttribute('aria-label', model.metadata.name);
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('x', String(box.x));
  bg.setAttribute('y', String(box.y));
  bg.setAttribute('width', String(box.w));
  bg.setAttribute('height', String(box.h));
  bg.setAttribute('fill', background);
  copy.querySelector('defs')?.after(bg);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(copy)}\n`;
}

/** The SVG drawn at `scale` × its size, as a PNG blob. */
export async function svgToPng(svgText: string, scale = 2): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = Math.ceil(img.naturalWidth * scale);
    c.height = Math.ceil(img.naturalHeight * scale);
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('No 2D canvas');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise<Blob>((resolve, reject) =>
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encoding failed'))), 'image/png')
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * <photo-stage>: a photo to put marks on (FR-VAL-012, FR-VAL-013): corners to
 * straighten by, axis marks and points along a curve. Marks are buttons, moved
 * by dragging or, one pixel at a time, with the arrow keys (ten with Shift);
 * a magnifier shows what is under the mark being moved, which a finger hides.
 * Everything is in the photo's own pixels.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import type { Pt } from '../../../validate/straighten.ts';
import { el, svg } from '../../ui.ts';
import style from './photo-stage.css?raw';

export interface MarkOptions {
  at: Pt;
  /** Its accessible name. */
  label: string;
  /** A short tag shown beside it. */
  tag?: string;
  /** A CSS colour. */
  colour?: string;
  /** A larger mark: a corner or an axis mark. */
  big?: boolean;
  /** Called as it moves. */
  onMove: (at: Pt) => void;
  /** Called when a move ends. */
  onMoved?: () => void;
  onChoose?: () => void;
  /** Called on Delete or Backspace. */
  onDelete?: () => void;
}

const LOUPE = 132;
const MAGNIFY = 3;

export class PhotoStage extends BaseComponent {
  private url = '';
  private width = 1;
  private height = 1;
  private sheet!: HTMLElement;
  private img!: HTMLImageElement;
  private lines!: SVGSVGElement;
  private loupe!: HTMLCanvasElement;
  /** Set to take clicks on the photo itself, to place a new mark there. */
  onPlace: ((at: Pt) => void) | null = null;

  constructor() {
    super('', style);
  }

  override init(): void {
    if (this.sheet) return;
    this.img = el('img', { alt: '', draggable: 'false' });
    this.lines = svg('svg', { 'aria-hidden': 'true', preserveAspectRatio: 'none' });
    this.sheet = el('div', { class: 'sheet' }, this.img, this.lines);
    this.sheet.onclick = (e) => {
      if (this.onPlace && !(e.target as Element).closest('.mark')) this.onPlace(this.place(e));
    };
    this.loupe = el('canvas', {
      class: 'loupe',
      width: String(LOUPE * 2),
      height: String(LOUPE * 2),
      'aria-hidden': 'true',
    });
    this.loupe.hidden = true;
    this.append(el('div', { class: 'view' }, this.sheet), this.loupe);
  }

  override destroy(): void {
    this.clear();
  }

  async show(photo: Blob, width: number, height: number, alt: string): Promise<void> {
    this.clear();
    this.width = width;
    this.height = height;
    this.lines.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.img.alt = alt;
    this.url = URL.createObjectURL(photo);
    this.img.src = this.url;
    this.zoom(1);
    await this.img.decode();
  }

  /** Let go of the photo. */
  clear(): void {
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = '';
    this.img?.removeAttribute('src');
    this.setMarks([]);
    this.setLines([]);
  }

  /** 1 fits the photo in the view; more enlarges it, to scroll about in. */
  zoom(times: number): void {
    this.sheet.style.aspectRatio = `${this.width} / ${this.height}`;
    const fit = `min(100%, min(62vh, 720px) * ${this.width / this.height})`;
    this.sheet.style.width = `calc(${fit} * ${times})`;
  }

  setMarks(marks: readonly MarkOptions[]): HTMLButtonElement[] {
    if (!this.sheet) return [];
    this.loupe.hidden = true;
    const buttons = marks.map((m) => this.mark(m));
    for (const b of this.sheet.querySelectorAll('.mark')) b.remove();
    this.sheet.append(...buttons);
    this.sheet.classList.toggle('placing', !!this.onPlace);
    return buttons;
  }

  setLines(lines: readonly { points: readonly Pt[]; closed?: boolean; colour?: string }[]): void {
    this.lines?.replaceChildren(
      ...lines.map((l) => {
        const e = svg(l.closed ? 'polygon' : 'polyline', {
          class: 'line',
          points: l.points.map((p) => p.join(',')).join(' '),
        });
        if (l.colour) e.style.setProperty('--mark', l.colour);
        return e;
      })
    );
  }

  private place(e: MouseEvent): Pt {
    const r = this.sheet.getBoundingClientRect();
    return this.within([
      ((e.clientX - r.left) / r.width) * this.width,
      ((e.clientY - r.top) / r.height) * this.height,
    ]);
  }

  private within([x, y]: Pt): Pt {
    const to = (v: number, max: number) => Math.round(Math.min(max, Math.max(0, v)) * 10) / 10;
    return [to(x, this.width), to(y, this.height)];
  }

  private mark(m: MarkOptions): HTMLButtonElement {
    const b = el('button', {
      type: 'button',
      class: `mark${m.big ? ' big' : ''}`,
      'aria-label': m.label,
    });
    if (m.tag) b.append(el('span', { class: 'tag', text: m.tag }));
    if (m.colour) b.style.setProperty('--mark', m.colour);
    let at = m.at;
    const put = (p: Pt) => {
      at = this.within(p);
      b.style.left = `${(at[0] / this.width) * 100}%`;
      b.style.top = `${(at[1] / this.height) * 100}%`;
      // Near an edge its tag goes on the inner side, where it is not cut off.
      b.classList.toggle('tag-left', at[0] > this.width * 0.85);
      b.classList.toggle('tag-below', at[1] < this.height * 0.12);
    };
    const move = (p: Pt) => {
      put(p);
      m.onMove(at);
      this.magnify(at);
    };
    put(at);
    b.onfocus = () => m.onChoose?.();
    b.onblur = () => (this.loupe.hidden = true);
    b.onpointerdown = (e) => {
      if (e.button !== 0) return;
      b.focus();
      b.setPointerCapture(e.pointerId);
      // Keep the grip where it was taken, so the mark does not jump to the pointer.
      const from = this.place(e);
      const grip: Pt = [at[0] - from[0], at[1] - from[1]];
      let moved = false;
      this.magnify(at);
      b.onpointermove = (ev) => {
        const p = this.place(ev);
        moved = true;
        move([p[0] + grip[0], p[1] + grip[1]]);
      };
      b.onpointerup = b.onpointercancel = () => {
        b.onpointermove = b.onpointerup = b.onpointercancel = null;
        this.loupe.hidden = true;
        if (moved) m.onMoved?.();
      };
    };
    b.onkeydown = (e) => {
      const step = e.shiftKey ? 10 : 1;
      const by = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      }[e.key];
      if (by) {
        e.preventDefault();
        move([at[0] + by[0]!, at[1] + by[1]!]);
        m.onMoved?.();
      } else if (m.onDelete && (e.key === 'Delete' || e.key === 'Backspace')) {
        e.preventDefault();
        m.onDelete();
      }
    };
    return b;
  }

  /** Show the photo around a place, enlarged, in the corner away from it. */
  private magnify(at: Pt): void {
    const g = this.loupe.getContext('2d');
    if (!g) return;
    const px = this.loupe.width;
    const r = this.sheet.getBoundingClientRect();
    // Photo pixels across the magnifier: its size on screen, MAGNIFY times closer.
    const span = ((LOUPE / MAGNIFY) * this.width) / Math.max(1, r.width);
    g.fillStyle = '#fff';
    g.fillRect(0, 0, px, px);
    g.drawImage(this.img, at[0] - span / 2, at[1] - span / 2, span, span, 0, 0, px, px);
    g.strokeStyle = '#d03b3b';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(px / 2, px * 0.3);
    g.lineTo(px / 2, px * 0.7);
    g.moveTo(px * 0.3, px / 2);
    g.lineTo(px * 0.7, px / 2);
    g.stroke();
    const v = this.$('.view').getBoundingClientRect();
    const left = r.left + (at[0] / this.width) * r.width < v.left + v.width / 2;
    this.loupe.classList.toggle('left', !left);
    this.loupe.classList.toggle('right', left);
    this.loupe.hidden = false;
  }
}

define('photo-stage', PhotoStage);

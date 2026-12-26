/**
 * Straightening a photo by its corners (FR-VAL-012, ADR 0054): the person puts
 * four marks on the corners of the page or the plot's frame, and the picture
 * between them is redrawn as a rectangle, undoing the tilt and perspective of
 * a photo taken at an angle. DOM-free: the geometry and the resampling.
 */
import { fitWithin } from './photos.ts';

/** A place in an image, in its pixels, from the top left corner. */
export type Pt = [x: number, y: number];

/** Four corners: top left, top right, bottom right, bottom left. */
export type Quad = [Pt, Pt, Pt, Pt];

/** A projective map, row by row; the last entry is 1. */
export type Homography = readonly number[];

/** Corners to start from: a little inside the photo's own. */
export function startCorners(width: number, height: number): Quad {
  const x = Math.round(width * 0.08);
  const y = Math.round(height * 0.08);
  return [
    [x, y],
    [width - x, y],
    [width - x, height - y],
    [x, height - y],
  ];
}

/** Why these corners cannot be straightened, or null when they can. */
export function quadProblem(q: Quad): string | null {
  for (let i = 0; i < 4; i++) {
    const a = q[i]!;
    const b = q[(i + 1) % 4]!;
    const c = q[(i + 2) % 4]!;
    const ab = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const bc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    if (ab < 8 || bc < 8) return 'Two corners are on the same spot. Move them apart.';
    // Clockwise on screen (y down) turns right at every corner.
    const turn = ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) / (ab * bc);
    if (turn < 0.02)
      return 'The corners cross or fold over. Go round the figure: top left, top right, bottom right, bottom left.';
  }
  return null;
}

/** The straightened picture's size: the longer of each pair of opposite edges. */
export function straightSize([a, b, c, d]: Quad): { width: number; height: number } {
  const len = (p: Pt, q: Pt) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  return fitWithin(Math.max(len(a, b), len(d, c)), Math.max(len(a, d), len(b, c)));
}

/**
 * The projective map from a width × height rectangle onto a quadrilateral
 * (Heckbert 1989, "Fundamentals of Texture Mapping and Image Warping", §2.2.3).
 */
export function rectToQuad(width: number, height: number, [p0, p1, p2, p3]: Quad): Homography {
  const dx1 = p1[0] - p2[0];
  const dx2 = p3[0] - p2[0];
  const dy1 = p1[1] - p2[1];
  const dy2 = p3[1] - p2[1];
  const sx = p0[0] - p1[0] + p2[0] - p3[0];
  const sy = p0[1] - p1[1] + p2[1] - p3[1];
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const h = (dx1 * sy - sx * dy1) / det;
  return [
    (p1[0] - p0[0] + g * p1[0]) / width,
    (p3[0] - p0[0] + h * p3[0]) / height,
    p0[0],
    (p1[1] - p0[1] + g * p1[1]) / width,
    (p3[1] - p0[1] + h * p3[1]) / height,
    p0[1],
    g / width,
    h / height,
    1,
  ];
}

export function applyHomography(h: Homography, [x, y]: readonly [number, number]): Pt {
  const w = h[6]! * x + h[7]! * y + h[8]!;
  return [(h[0]! * x + h[1]! * y + h[2]!) / w, (h[3]! * x + h[4]! * y + h[5]!) / w];
}

export interface Pixels {
  /** RGBA, row by row, as in ImageData. */
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

/** Redraw the part of an image between four corners as a width × height rectangle (bilinear). */
export function warp(
  src: Pixels,
  corners: Quad,
  width: number,
  height: number
): Uint8ClampedArray<ArrayBuffer> {
  const h = rectToQuad(width, height, corners);
  const out = new Uint8ClampedArray(width * height * 4);
  const { data, width: sw, height: sh } = src;
  let o = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Pixel centres are at half coordinates.
      const u = x + 0.5;
      const v = y + 0.5;
      const w = h[6]! * u + h[7]! * v + h[8]!;
      const sx = Math.min(sw - 1, Math.max(0, (h[0]! * u + h[1]! * v + h[2]!) / w - 0.5));
      const sy = Math.min(sh - 1, Math.max(0, (h[3]! * u + h[4]! * v + h[5]!) / w - 0.5));
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const fx = sx - x0;
      const fy = sy - y0;
      const a = (y0 * sw + x0) * 4;
      const b = x0 + 1 < sw ? a + 4 : a;
      const down = y0 + 1 < sh ? sw * 4 : 0;
      for (let k = 0; k < 4; k++) {
        const top = data[a + k]! * (1 - fx) + data[b + k]! * fx;
        const low = data[a + down + k]! * (1 - fx) + data[b + down + k]! * fx;
        out[o++] = top * (1 - fy) + low * fy;
      }
    }
  }
  return out;
}
